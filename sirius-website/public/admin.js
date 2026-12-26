{
const $=s=>document.querySelector(s);let pw='',rows=[];
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const call=async(p,body)=>{const r=await fetch('/api/admin/'+p,{method:body?'POST':'GET',headers:{authorization:'Bearer '+pw,'content-type':'application/json'},body:body&&JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(d.error);return d};
const say=t=>{$('#msg').textContent=t||''};
const load=async()=>{rows=await call('list');draw()};
const names={reply_by:'Reply by',new:'New',done:'Done',approved:'Showing on site',hidden:'Hidden'};
const draw=()=>{const t=$('#tabs :checked').value,list=rows.filter(r=>r.type===t);$('#list').replaceChildren(...list.map(r=>{
  const c=el('article','rev');c.append(el('h3','',r.data.name),el('span','draft',names[r.status]||r.status),el('p','',r.data.message));
  const f=el('footer');for(const[k,v]of Object.entries(r.data))if(v&&!['name','message','consent'].includes(k))f.append(el('div','',(names[k]||k[0].toUpperCase()+k.slice(1))+': '+v));f.append(el('div','',new Date(r.created).toLocaleString()));c.append(f);
  const a=el('div','opts'),btn=(l,act)=>{const b=el('button','btn',l);b.type='button';b.onclick=async()=>{if(act==='delete'&&b.textContent!=='Delete for good?'){b.textContent='Delete for good?';return}b.disabled=true;try{await call('update',{id:r.id,action:act});await load();say()}catch(e){say(e.message);b.disabled=false}};a.append(b)};
  if(t==='reviews')r.status==='approved'?btn('Hide','hidden'):btn('Approve','approved');else r.status==='done'?btn('Mark as new','new'):btn('Mark as done','done');btn('Delete','delete');c.append(a);return c}));
  if(!list.length)$('#list').append(el('p','','Nothing here yet.'))};
$('#login').onsubmit=async e=>{e.preventDefault();pw=$('#pw').value;try{await load();$('#login').hidden=true;$('#box').hidden=false;say()}catch(x){say(x.message)}};
$('#tabs').onchange=draw;
}
