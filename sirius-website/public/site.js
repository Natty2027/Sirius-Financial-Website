{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const P=window.PREVIEW,store={get(k){try{return sessionStorage.getItem(k)}catch{return this[k]}},set(k,v){this[k]=v;try{sessionStorage.setItem(k,v)}catch{}}};

// menu
const nav=$('#nav'),burger=$('#burger');
const menu=o=>{nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)};
burger.onclick=()=>menu(!nav.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

// carry the home page question into the request form
const fillNeed=()=>{const t=$('#rq-text'),v=store.get('need');if(t&&v&&!t.value){t.value=v;store.set('need','');const o=[...$('#rq-service').options].find(o=>o.text===v);if(o){$('#rq-service').value=v;t.value=''}}};
const goAsk=v=>{store.set('need',v.trim());if(P)location.hash='request';else location.href='/request'};
if($('#ask')){$('#ask').onsubmit=e=>{e.preventDefault();goAsk($('#ask-need').value)};$$('.chips button').forEach(b=>b.onclick=()=>goAsk(b.textContent))}

// project slides
const rail=$('#rail');
if(rail){
  const slides=[...rail.children],dots=$$('#dots button'),btn=$('#play'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,PL=btn.innerHTML,PA='<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><rect x="4" y="3" width="4" height="14" rx="1.2"/><rect x="12" y="3" width="4" height="14" rx="1.2"/></svg>';
  let cur=0,timer=0;
  const to=i=>{const s=slides[(i+slides.length)%slides.length];rail.scrollTo({left:s.offsetLeft-(rail.clientWidth-s.offsetWidth)/2,behavior:calm?'auto':'smooth'})};
  const play=on=>{clearInterval(timer);timer=on?setInterval(()=>rail.clientWidth&&to(cur+1),5000):0;btn.innerHTML=on?PA:PL;btn.setAttribute('aria-label',on?'Pause slides':'Play slides')};
  rail.onscroll=()=>{const m=rail.scrollLeft+rail.clientWidth/2;cur=slides.reduce((b,s,i)=>Math.abs(s.offsetLeft+s.offsetWidth/2-m)<Math.abs(slides[b].offsetLeft+slides[b].offsetWidth/2-m)?i:b,0);dots.forEach((d,i)=>d.setAttribute('aria-current',i===cur))};
  dots.forEach((d,i)=>d.onclick=()=>{play(false);to(i)});btn.onclick=()=>{const on=!timer;play(on);if(on)to(cur+1)};
  rail.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();play(false);to(cur+d)}};rail.onpointerdown=()=>play(false);rail.addEventListener('wheel',e=>Math.abs(e.deltaX)>Math.abs(e.deltaY)&&play(false),{passive:true});
}

// cash forecast on the home page
const plan=$('#plan');
if(plan){
  const N=24,box=$('#p-cols'),usd=n=>(n<0?'-$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
  const now=new Date(),month=(i,o)=>new Date(now.getFullYear(),now.getMonth()+i,1).toLocaleDateString('en-US',o||{month:'long',year:'numeric'});
  const one=Array(N+1).fill(0);one[9]=6000;let sel=9,bal=[],top=1,drag=false;
  const val=id=>Math.min(1e9,+$(id).value.replace(/[^0-9.]/g,'')||0);
  for(let i=1;i<=N;i++){const c=document.createElement('i');c.dataset.m=i;box.append(c);const s=document.createElement('span');if(i%3===1){s.textContent=month(i,{month:'short'})+(i===1||new Date(now.getFullYear(),now.getMonth()+i,1).getMonth()<3?' '+month(i,{year:'numeric'}):'');if(i%6!==1)s.className='thin'}$('#p-months').append(s)}
  const show=()=>{
    const have=val('#p-have'),net=val('#p-in')-val('#p-out');let b=have;bal=[have];
    for(let i=1;i<=N;i++){b+=net+one[i];bal[i]=b}
    const out=bal.findIndex((x,i)=>i&&x<0),live=out<0?bal:bal.slice(0,out);
    if(!drag)top=Math.max(...live,1)*1.08;
    [...box.children].forEach((c,k)=>{const i=k+1,gone=out>0&&i>=out;c.className=(i===out?'out ':gone?'none ':'')+(i===sel?'sel':'');c.style.setProperty('--h',gone?'0%':Math.min(100,Math.max(0,bal[i]/top*100))+'%')});
    $('#p-verdict').textContent=out>0?`Cash runs out in ${month(out)}`:`Cash lasts past ${month(N)}`;
    const o=one[sel],t=`${month(sel)}: ${bal[sel]<0?'short by '+usd(-bal[sel]):usd(bal[sel])+' left'}${o?`, with a one-time ${o>0?'income':'cost'} of ${usd(Math.abs(o))}`:''}`;
    $('#p-month').textContent=t;box.setAttribute('aria-valuenow',sel);box.setAttribute('aria-valuetext',t)};
  for(const id of['p-have','p-in','p-out']){const x=$('#'+id),r=$('#'+id+'-r'),fill=()=>r.style.setProperty('--v',r.value/r.max*100+'%');fill();
    r.oninput=()=>{x.value=(+r.value).toLocaleString('en-US');fill();show()};x.oninput=()=>{r.value=val('#'+id);fill();show()};x.onblur=()=>x.value=val('#'+id).toLocaleString('en-US')}
  const at=e=>{const r=box.getBoundingClientRect();return[Math.min(N,Math.max(1,Math.ceil((e.clientX-r.left)/r.width*N))),1-(e.clientY-r.top)/r.height]};
  const pull=e=>{const y=Math.max(0,Math.min(1,at(e)[1]))*top,base=bal[sel]-one[sel];one[sel]=Math.round((y-base)/100)*100;show()};
  let y0=0;
  box.onpointerdown=e=>{sel=at(e)[0];y0=e.clientY;show();if(e.pointerType!=='touch'){box.setPointerCapture(e.pointerId);box.onpointermove=m=>{if(!drag&&Math.abs(m.clientY-y0)<4)return;drag=true;box.classList.add('drag');pull(m)}}};
  box.onpointerup=box.onpointercancel=()=>{box.onpointermove=null;drag=false;box.classList.remove('drag');show()};
  box.onkeydown=e=>{const m={ArrowLeft:-1,ArrowRight:1}[e.key],v={ArrowUp:500,ArrowDown:-500}[e.key];if(!m&&!v)return;e.preventDefault();if(m)sel=Math.min(N,Math.max(1,sel+m));else one[sel]+=v;show()};
  $$('[data-one]').forEach(b=>b.onclick=()=>{one[sel]+=+b.dataset.one;show()});
  $('#p-clear').onclick=()=>{one.fill(0);show()};
  show();
}

// testimonials
let reviews=null;
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const draw=()=>$$('[data-reviews]').forEach(box=>{
  const max=+box.dataset.reviews,home=max<9,kind=!home?$('#filter :checked')?.value:'';
  box.replaceChildren();
  if(home){$('#home-reviews').hidden=!reviews?.length;if(!reviews?.length)return}
  if(!reviews){const d=el('div','empty');d.append(el('p','','Testimonials couldn’t load. Please refresh the page to try again.'));box.append(d);return}
  const list=reviews.filter(r=>!kind||r.kind===kind).slice(0,max);
  if(!list.length){const d=el('div','empty');d.append(el('h3','','No feedback yet'),el('p','','If you’ve received a service from me, you can leave the first one with the form on this page.'));box.append(d);return}
  const g=el('div','revs');
  for(const r of list){const c=el('article','rev'),s=el('div','stars','★'.repeat(r.rating)+'☆'.repeat(5-r.rating));s.setAttribute('role','img');s.setAttribute('aria-label',r.rating+' out of 5 stars');c.append(s,el('p','',r.message));const f=el('footer');f.append(el('strong','',r.name),el('div','',r.service));c.append(f);g.append(c)}
  box.append(g)});
if($('[data-reviews]')){if(P){reviews=[];draw()}else fetch('/api/reviews').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{reviews=d;draw()}).catch(draw)}
$('#filter')?.addEventListener('change',draw);

// forms
const thanks={reviews:['Thank you','I’ll review it before it appears on the site.'],contact:['Message sent','Thanks for writing. I’ll reply by email.'],request:['Request sent','Thanks. I’ll read it and get back to you.']};
$$('form[data-api]').forEach(f=>f.onsubmit=async e=>{
  e.preventDefault();const b=$('.btn',f),m=$('.msg',f),api=f.dataset.api,label=b.textContent;
  b.disabled=true;b.textContent='Sending…';m.hidden=true;
  try{
    if(!P){const r=await fetch('/api/'+api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});
      if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'That didn’t send. Please try again.')}
    const d=el('div','done'),h=el('h3','',P?'This form works':thanks[api][0]);h.tabIndex=-1;
    d.append(h,el('p','',P?'This is a preview, so nothing was sent. On the live site, it goes to your private inbox.':thanks[api][1]));f.replaceWith(d);h.focus();
  }catch(x){m.textContent=x instanceof TypeError?'No connection. Your answers are still here, so you can try again.':x.message;m.className='msg full bad';m.hidden=false;b.disabled=false;b.textContent=label}
});

// preview only: show one page at a time
if(P){const go=()=>{const k=location.hash.slice(1),v=$(`[data-page="${CSS.escape(k||'home')}"]`)?k||'home':'home';$$('[data-page]').forEach(x=>x.hidden=x.dataset.page!==v);$$('#nav a').forEach(a=>a.getAttribute('href')==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));menu(false);scrollTo(0,0);fillNeed()};addEventListener('hashchange',go);go()}else fillNeed();

}
