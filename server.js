const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = __dirname;
const dataDir = process.env.ROOMIQ_DATA_DIR || path.join(root, 'data');
const dbFile = path.join(dataDir, 'bookings.json');
const port = Number(process.env.PORT || 3000);
fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(dbFile)) fs.writeFileSync(dbFile, '[]\n');
const rooms = [
  {id:'arm-1',name:'ALS 3',capacity:1}, {id:'arm-2',name:'ALS 2',capacity:1},
  {id:'table-1',name:'Library Table 1',capacity:4}, {id:'booth-1',name:'Study Booth 1',capacity:2}
];
let queue = Promise.resolve();
const json = (res, status, value) => { res.writeHead(status, {'content-type':'application/json; charset=utf-8','cache-control':'no-store'}); res.end(JSON.stringify(value)); };
function readBookings(){ try { return JSON.parse(fs.readFileSync(dbFile,'utf8')); } catch { return []; } }
function writeBookings(rows){ fs.writeFileSync(dbFile, JSON.stringify(rows,null,2)+'\n'); }
function body(req){ return new Promise((resolve,reject)=>{let raw='';req.on('data',c=>{raw+=c;if(raw.length>1e6)reject(new Error('Body too large'));});req.on('end',()=>{try{resolve(JSON.parse(raw||'{}'));}catch{reject(new Error('Invalid JSON'));}});}); }
function overlaps(a,ad,b,bd){ const m=x=>{const [h,n]=x.split(':').map(Number);return h*60+n;};return m(a)<m(b)+bd&&m(b)<m(a)+ad; }
const server=http.createServer(async (req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='GET'&&url.pathname==='/api/health') return json(res,200,{ok:true,service:'RoomIQ API'});
  if(req.method==='GET'&&url.pathname==='/api/rooms') return json(res,200,rooms);
  if(url.pathname==='/api/bookings'&&req.method==='GET') return json(res,200,readBookings());
  if(url.pathname==='/api/bookings'&&req.method==='PUT'){
    let incoming; try{incoming=await body(req);}catch(e){return json(res,400,{error:e.message});}
    if(!Array.isArray(incoming)||incoming.length>500) return json(res,400,{error:'Expected a booking array (maximum 500).'});
    const valid=incoming.every(b=>b&&Number.isFinite(Number(b.id))&&rooms.some(r=>r.id===b.rid)&&/^\d{2}:\d{2}$/.test(b.start)&&Number.isInteger(b.dur)&&b.dur>=30&&b.dur<=240&&Number.isInteger(b.people)&&b.people>0&&['upcoming','checkedin','cancelled','released'].includes(b.status)&&typeof b.owner==='string');
    if(!valid)return json(res,400,{error:'One or more booking records are invalid.'});
    const ids=new Set();for(const b of incoming){if(ids.has(String(b.id)))return json(res,400,{error:'Duplicate booking id.'});ids.add(String(b.id));}
    const active=incoming.filter(b=>b.status==='upcoming'||b.status==='checkedin');
    for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++)if(active[i].rid===active[j].rid&&overlaps(active[i].start,active[i].dur,active[j].start,active[j].dur))return json(res,409,{error:'Room is already booked for an overlapping time.'});
    queue=queue.then(()=>writeBookings(incoming));await queue;return json(res,200,{ok:true,count:incoming.length});
  }
  if(url.pathname.startsWith('/api/')) return json(res,404,{error:'API route not found.'});
  const pathname=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
  const full=path.resolve(root,'.'+pathname);
  if(!full.startsWith(root+path.sep))return json(res,403,{error:'Forbidden'});
  fs.readFile(full,(err,content)=>{if(err)return json(res,404,{error:'Not found'});const ext=path.extname(full);const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mmd':'text/plain; charset=utf-8','.pdf':'application/pdf'};res.writeHead(200,{'content-type':types[ext]||'application/octet-stream'});res.end(content);});
});
server.listen(port,'0.0.0.0',()=>console.log(`RoomIQ listening on ${port}`));
