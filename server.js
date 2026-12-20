const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);

const root = __dirname;
const dataDir = process.env.ROOMIQ_DATA_DIR || path.join(root, 'data');
const port = Number(process.env.PORT || 3000);
fs.mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, 'roomiq.sqlite'));
db.exec(`PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  room_id TEXT NOT NULL,
  start_time TEXT NOT NULL,
  duration INTEGER NOT NULL,
  people INTEGER NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('upcoming','checkedin','cancelled','released')),
  label TEXT NOT NULL,
  code TEXT NOT NULL,
  checked_at TEXT
);
CREATE INDEX IF NOT EXISTS bookings_room_status ON bookings(room_id,status);
CREATE INDEX IF NOT EXISTS bookings_user ON bookings(user_id);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
`);
db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());

// Demo room inventory only. Replace these records with an authorized AUI room feed before claiming live campus availability.
const rooms = [
  {id:'t6-1',name:'ALS 1',building:'Library',floor:'Second floor',capacity:6,type:'table',quiet:2,features:['Table for 6','Wall screen','Whiteboard','6 outlets']},
  {id:'nook-1',name:'ALS 2',building:'Library',floor:'Second floor',capacity:2,type:'sofa',quiet:3,features:['Cushioned two-seat sofa','Reading lamp','Silent zone']},
  {id:'arm-1',name:'ALS 3',building:'Library',floor:'Third floor',capacity:1,type:'armchair',quiet:3,features:['Deep armchair','Side table','Silent zone']},
  {id:'desk-1',name:'ALS 4',building:'Library',floor:'First floor',capacity:1,type:'desk',quiet:3,features:['Single desk','Power outlet','Silent zone']},
  {id:'pod-1',name:'ALS 5',building:'Library',floor:'First floor',capacity:1,type:'booth',quiet:2,features:['Closed booth','Power outlet','Soundproof']},
  {id:'t4-1',name:'Room 100',building:'Building B',floor:'Second floor',capacity:4,type:'table',quiet:2,features:['Table for 4','4 outlets','Whiteboard','Daylight']},
  {id:'h10-1',name:'Room 101',building:'Building B',floor:'Ground floor',capacity:10,type:'table',quiet:1,features:['Long table for 10','Projector','Whiteboard']},
  {id:'nook-2',name:'Room 102',building:'Building B',floor:'First floor',capacity:2,type:'sofa',quiet:2,features:['Cushioned two-seat sofa','Side table','Quiet zone']},
  {id:'duo-1',name:'Room 103',building:'Building B8',floor:'First floor',capacity:2,type:'table',quiet:1,features:['Table for 2','2 outlets','Whiteboard']}
];
const roomIds = new Set(rooms.map(r => r.id));
const json = (res, status, value) => { res.writeHead(status, {'content-type':'application/json; charset=utf-8','cache-control':'no-store'}); res.end(JSON.stringify(value)); };
function body(req){return new Promise((resolve,reject)=>{let raw='';req.on('data',c=>{raw+=c;if(raw.length>1e6){reject(new Error('Request too large'));req.destroy();}});req.on('end',()=>{try{resolve(JSON.parse(raw||'{}'));}catch{reject(new Error('Invalid JSON'));}});});}
function bearer(req){const m=/^Bearer ([A-Za-z0-9_-]+)$/.exec(req.headers.authorization||'');if(!m)return null;const hash=crypto.createHash('sha256').update(m[1]).digest('hex');return db.prepare('SELECT u.id,u.email,u.name FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').get(hash,Date.now())||null;}
function overlaps(a,ad,b,bd){const m=x=>{const [h,n]=x.split(':').map(Number);return h*60+n;};return m(a)<m(b)+bd&&m(b)<m(a)+ad;}
function bookingRow(row){return {id:row.id,rid:row.room_id,start:row.start_time,dur:row.duration,people:row.people,status:row.status,label:row.label,code:row.code,owner:row.email,...(row.checked_at?{checkedAt:row.checked_at}:{})};}
function issueSession(user){const token=crypto.randomBytes(32).toString('base64url');db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').run(crypto.createHash('sha256').update(token).digest('hex'),user.id,Date.now()+1000*60*60*24*14);return token;}
function overlapsOtherUsers(userId, booking){return db.prepare("SELECT 1 FROM bookings WHERE user_id<>? AND room_id=? AND status IN ('upcoming','checkedin')").all(userId,booking.rid).some(r=>{const b=db.prepare("SELECT start_time,duration FROM bookings WHERE user_id<>? AND room_id=? AND status IN ('upcoming','checkedin')").all(userId,booking.rid);return b.some(x=>overlaps(booking.start,booking.dur,x.start_time,x.duration));});}

const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  try {
    if(req.method==='GET'&&url.pathname==='/api/health')return json(res,200,{ok:true,service:'RoomIQ API',database:'SQLite'});
    if(req.method==='GET'&&url.pathname==='/api/rooms')return json(res,200,rooms);
    if(req.method==='POST'&&url.pathname==='/api/auth/register'){
      const x=await body(req),email=String(x.email||'').trim().toLowerCase(),password=String(x.password||'');
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json(res,400,{error:'Enter a valid email address.'});
      if(password.length<10||password.length>200)return json(res,400,{error:'Choose a password with at least 10 characters.'});
      const salt=crypto.randomBytes(16).toString('hex'),hash=await scrypt(password,salt,64);
      const name=email.split('@')[0].replace(/[._-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
      let user;try{const result=db.prepare('INSERT INTO users(email,name,salt,password_hash) VALUES(?,?,?,?)').run(email,name,salt,hash.toString('hex'));user={id:Number(result.lastInsertRowid),email,name};}catch(e){if(String(e.message).includes('UNIQUE'))return json(res,409,{error:'An account with that email already exists. Sign in instead.'});throw e;}
      return json(res,201,{token:issueSession(user),user:{email:user.email,name:user.name}});
    }
    if(req.method==='POST'&&url.pathname==='/api/auth/login'){
      const x=await body(req),email=String(x.email||'').trim().toLowerCase(),password=String(x.password||'');
      const user=db.prepare('SELECT id,email,name,salt,password_hash FROM users WHERE email=?').get(email);
      if(!user||!crypto.timingSafeEqual(Buffer.from(user.password_hash,'hex'),Buffer.from(await scrypt(password,user.salt,64))))return json(res,401,{error:'Email or password is incorrect.'});
      return json(res,200,{token:issueSession(user),user:{email:user.email,name:user.name}});
    }
    if(req.method==='POST'&&url.pathname==='/api/auth/logout'){
      const user=bearer(req);if(user)db.prepare('DELETE FROM sessions WHERE token_hash=?').run(crypto.createHash('sha256').update(req.headers.authorization.slice(7)).digest('hex'));return json(res,200,{ok:true});
    }
    if(url.pathname.startsWith('/api/bookings')){
      const user=bearer(req);if(!user)return json(res,401,{error:'Sign in to access bookings.'});
      if(req.method==='GET'&&url.pathname==='/api/bookings')return json(res,200,db.prepare('SELECT b.*,u.email FROM bookings b JOIN users u ON u.id=b.user_id WHERE b.user_id=? ORDER BY b.start_time').all(user.id).map(bookingRow));
      if(req.method==='PUT'&&url.pathname==='/api/bookings'){
        const incoming=await body(req);if(!Array.isArray(incoming)||incoming.length>500)return json(res,400,{error:'Expected a booking array (maximum 500).'});
        const valid=incoming.every(b=>b&&Number.isSafeInteger(Number(b.id))&&Number(b.id)>0&&roomIds.has(b.rid)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(b.start)&&Number.isInteger(b.dur)&&b.dur>=30&&b.dur<=240&&Number.isInteger(b.people)&&b.people>0&&['upcoming','checkedin','cancelled','released'].includes(b.status)&&typeof b.label==='string'&&typeof b.code==='string');
        if(!valid)return json(res,400,{error:'One or more booking records are invalid.'});
        const ids=new Set();for(const b of incoming){if(ids.has(Number(b.id)))return json(res,400,{error:'Duplicate booking id.'});ids.add(Number(b.id));}
        const active=incoming.filter(b=>b.status==='upcoming'||b.status==='checkedin');
        for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++)if(active[i].rid===active[j].rid&&overlaps(active[i].start,active[i].dur,active[j].start,active[j].dur))return json(res,409,{error:'That room is already booked for an overlapping time.'});
        const other=db.prepare("SELECT start_time,duration,room_id FROM bookings WHERE user_id<>? AND status IN ('upcoming','checkedin')").all(user.id);
        for(const a of active)if(other.some(b=>b.room_id===a.rid&&overlaps(a.start,a.dur,b.start_time,b.duration)))return json(res,409,{error:'That room has already been reserved by another account.'});
        const existingIds=new Set(db.prepare('SELECT id FROM bookings WHERE user_id=?').all(user.id).map(r=>r.id));
        if(incoming.some(b=>db.prepare('SELECT 1 FROM bookings WHERE id=? AND user_id<>?').get(Number(b.id),user.id)))return json(res,403,{error:'A booking belongs to another account.'});
        db.exec('BEGIN IMMEDIATE');try{const del=db.prepare('DELETE FROM bookings WHERE user_id=? AND id=?');for(const id of existingIds)if(!ids.has(id))del.run(user.id,id);const up=db.prepare(`INSERT INTO bookings(id,user_id,room_id,start_time,duration,people,status,label,code,checked_at) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET room_id=excluded.room_id,start_time=excluded.start_time,duration=excluded.duration,people=excluded.people,status=excluded.status,label=excluded.label,code=excluded.code,checked_at=excluded.checked_at WHERE bookings.user_id=excluded.user_id`);for(const b of incoming)up.run(Number(b.id),user.id,b.rid,b.start,b.dur,b.people,b.status,b.label,b.code,b.checkedAt||null);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}
        return json(res,200,{ok:true,count:incoming.length});
      }
      return json(res,404,{error:'Booking route not found.'});
    }
    if(url.pathname.startsWith('/api/'))return json(res,404,{error:'API route not found.'});
    const pathname=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname),full=path.resolve(root,'.'+pathname);
    if(!full.startsWith(root+path.sep))return json(res,403,{error:'Forbidden'});
    fs.readFile(full,(err,content)=>{if(err)return json(res,404,{error:'Not found'});const ext=path.extname(full),types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mmd':'text/plain; charset=utf-8','.pdf':'application/pdf'};res.writeHead(200,{'content-type':types[ext]||'application/octet-stream'});res.end(content);});
  }catch(e){console.error(e);return json(res,500,{error:'Server error.'});}
});
server.listen(port,'0.0.0.0',()=>console.log(`RoomIQ listening on ${port}`));
