// Handles the forms, testimonials and private inbox. Pages themselves are served from /public.
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const FIELDS={
  reviews:['kind','rating','name','email','service','message','consent'],
  contact:['name','email','subject','message'],
  request:['name','email','phone','company','service','budget','timeline','reply_by','message','consent'],
};
const NEED={reviews:['name','email','service','message','consent'],contact:['name','email','subject','message'],request:['name','email','service','message','consent']};
let ready;
const setup=db=>ready??=db.batch([
  db.prepare(`CREATE TABLE IF NOT EXISTS entries(id INTEGER PRIMARY KEY AUTOINCREMENT,type TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'new',data TEXT NOT NULL,created INTEGER NOT NULL)`),
  db.prepare(`CREATE INDEX IF NOT EXISTS entries_type ON entries(type,status,created)`),
  db.prepare(`CREATE TABLE IF NOT EXISTS hits(who TEXT NOT NULL,at INTEGER NOT NULL)`),
  db.prepare(`CREATE INDEX IF NOT EXISTS hits_who ON hits(who,at)`),
]).catch(e=>{ready=null;throw e});
const hash=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
const same=async(a,b)=>{const[x,y]=await Promise.all([hash(a),hash(b)]);let d=0;for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0};
// true when this visitor has gone over the limit for the past hour
const limited=async(req,env,area,max)=>{
  const who=hex(await hash(`${env.ADMIN_PASSWORD||''}|${area}|${req.headers.get('cf-connecting-ip')||'local'}`)),now=Date.now();
  await env.DB.prepare('DELETE FROM hits WHERE at<?').bind(now-864e5).run();
  const{n}=await env.DB.prepare('SELECT COUNT(*) n FROM hits WHERE who=? AND at>?').bind(who,now-36e5).first();
  return{over:n>=max,add:()=>env.DB.prepare('INSERT INTO hits VALUES(?,?)').bind(who,now).run()};
};

async function api(req,env){
  const url=new URL(req.url),path=url.pathname.slice(5),post=req.method==='POST';
  if(post){
    const o=req.headers.get('origin');
    if(o&&o!==url.origin)return json({error:'Not allowed.'},403);
    if(!(req.headers.get('content-type')||'').startsWith('application/json'))return json({error:'Not allowed.'},415);
  }
  await setup(env.DB);
  if(path==='reviews'&&req.method==='GET'){
    const{results}=await env.DB.prepare(`SELECT data FROM entries WHERE type='reviews' AND status='approved' ORDER BY created DESC LIMIT 100`).all();
    return json(results.map(r=>{const{kind,rating,name,service,message}=JSON.parse(r.data);return{kind,rating,name,service,message}}));
  }
  if(path.startsWith('admin/')){
    if(!env.ADMIN_PASSWORD)return json({error:'Set ADMIN_PASSWORD first. The README shows how.'},503);
    const lim=await limited(req,env,'admin',10);
    if(lim.over)return json({error:'Too many wrong passwords. Try again in an hour.'},429);
    if(!await same((req.headers.get('authorization')||'').replace(/^Bearer /,''),env.ADMIN_PASSWORD)){await lim.add();return json({error:'Wrong password.'},401)}
    if(path==='admin/list'&&req.method==='GET'){
      const{results}=await env.DB.prepare('SELECT * FROM entries ORDER BY created DESC LIMIT 500').all();
      return json(results.map(r=>({...r,data:JSON.parse(r.data)})));
    }
    if(path==='admin/update'&&post){
      const{id,action}=await req.json().catch(()=>({}));
      if(!Number.isInteger(id))return json({error:'Unknown item.'},400);
      if(action==='delete')await env.DB.prepare('DELETE FROM entries WHERE id=?').bind(id).run();
      else if(['new','done','approved','hidden'].includes(action))await env.DB.prepare('UPDATE entries SET status=? WHERE id=?').bind(action,id).run();
      else return json({error:'Unknown action.'},400);
      return json({ok:true});
    }
  }
  if(post&&Object.hasOwn(FIELDS,path)){
    const raw=await req.text();
    if(raw.length>20000)return json({error:'That’s too long. Please shorten it.'},413);
    let b;try{b=JSON.parse(raw)}catch{}
    if(!b||typeof b!=='object')return json({error:'That didn’t send. Please try again.'},400);
    if(b.website)return json({ok:true}); // hidden field: only bots fill it in
    const d={};for(const k of FIELDS[path])d[k]=String(b[k]??'').trim().slice(0,k==='message'?4000:200);
    if(NEED[path].some(k=>!d[k]))return json({error:'Please fill in every required field.'},400);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return json({error:'Please check your email address.'},400);
    if(path==='request'&&d.reply_by!=='email'&&!d.phone)return json({error:'Please add a phone number, or choose email as the best way to reach you.'},400);
    if(path==='reviews'){d.rating=Math.round(+d.rating);if(!(d.rating>=1&&d.rating<=5))return json({error:'Please choose a rating.'},400);if(d.kind!=='comment')d.kind='testimonial'}
    const lim=await limited(req,env,'form',6);
    if(lim.over)return json({error:'You’ve sent several already. Please try again in an hour.'},429);
    await lim.add();
    await env.DB.prepare('INSERT INTO entries(type,data,created) VALUES(?,?,?)').bind(path,JSON.stringify(d),Date.now()).run();
    return json({ok:true},201);
  }
  return json({error:'Not found.'},404);
}
export default{async fetch(req,env){
  if(!new URL(req.url).pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
  try{return await api(req,env)}catch(e){console.error(e);return json({error:'Something went wrong. Please try again.'},500)}
}};
