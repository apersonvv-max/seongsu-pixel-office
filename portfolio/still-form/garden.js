(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],menu=$('#menu'),nav=$('#sections');
function toggle(active){menu.setAttribute('aria-expanded',active);nav.classList.toggle('open',active)}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
const reduce=matchMedia('(prefers-reduced-motion:reduce)'),box=$('#light');
let last=-1e3;
function wave(x,y,repeat){
 const marker=$('.gleam');
 marker.style.left=(100*(x-4)/box.clientWidth)+"%";marker.style.top=(100*(y-4)/box.clientHeight)+"%";
 if(reduce.matches)return;
 const ring=document.createElement('i');
 ring.className='lens';ring.style.setProperty('--pos',x+'px '+y+'px');
 const r=Math.min(470,box.clientWidth*.78),t=performance.now();
 box.append(ring);
 function step(now){
  const f=Math.max(0,(now-t)/1450);
  if(f>=1){ring.remove();return}
  ring.style.setProperty('--rad',18+r*(1-(1-f)**2)+'px');
  ring.style.opacity=1-f*f;
  requestAnimationFrame(step);
 }
 requestAnimationFrame(step);
 if(repeat)setTimeout(()=>wave(x,y,false),188)
}
function drop(e){
 const b=box.getBoundingClientRect();
 wave(e.clientX-b.left,e.clientY-b.top,e.type==='pointerdown');last=performance.now()
}
box.onpointerdown=drop;
box.onpointermove=e=>{if(e.pointerType==="mouse" && performance.now()-last>270)drop(e)};
const tabs=all('.index a'),photos=all('.plate'),steps=all('.stops article'),folio=$('.folio'),index=$('.index'),art=$('.reformer'),hero=$('.name'),pool=$('.pool'),foot=$('.imprint'),rows=all('#first-class li');
const clamp=n=>Math.min(1,Math.max(0,n)),smooth=n=>n*n*(3-2*n);
let active=-1,pending=false;
function show(i){
 if(i===active)return;
 tabs.forEach((a,k)=>{
   const current=i===k;
   if(current)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
   photos[k].setAttribute('aria-hidden',String(!current));
   photos[k].classList.toggle('active',current);
   steps[k].classList.toggle('active',current);
 });
 index.style.setProperty('--at',i*100+'%');active=i
}
function refresh(){
 pending=false;
 const h=innerHeight,wide=matchMedia('(min-width:880px)').matches;
 const f=folio.getBoundingClientRect(),areas=steps.map(a=>a.getBoundingClientRect());
 const pos=wide?h*.5:Math.max(0,Math.min(f.height,f.bottom))+(h-f.height)*.38;
 const r=box.getBoundingClientRect(),p=pool.getBoundingClientRect(),a=art.getBoundingClientRect(),b=foot.getBoundingClientRect(),lines=rows.map(row=>row.getBoundingClientRect());
 const nearest=areas.findIndex(z=>z.bottom>pos);
 show(nearest<0?2:nearest);
 if(reduce.matches)return;
 if(r.bottom>-100){
  const n=smooth(clamp(scrollY/(r.top+scrollY+r.height*.26)));
  hero.style.setProperty('--turn',(n*41)+'deg');
  hero.style.setProperty('--rise',-48*n+'px');
  box.parentElement.style.setProperty('--edge','calc(var(--gutter) * '+(1-n)+')');
  box.style.setProperty('--lens',1+.075*n)
 }
 if(p.top<h+120 && p.bottom>-120){
  const fraction=smooth(clamp((h-p.top)/(h+p.height)));
  const inset=1-smooth(clamp((h-p.top)/Math.min(.62*h,p.height)));
  pool.style.setProperty('--clip',(inset*24)+'%');
  pool.style.setProperty('--cut',(inset*10)+'%');
  pool.style.setProperty('--drift',(fraction*15-7.5)+'%');
 }
 if(a.top<h+60 && a.bottom>-60){
  const n=clamp((h*.94-a.top)/(h*.82+a.height));
  const travel=90*Math.pow(Math.sin(Math.PI*n),2);
  $('.slider').setAttribute('transform','translate('+travel+' 0)');
  $('.rope').setAttribute('d','M'+(303+travel)+' 78 445 32M'+(313+travel)+' 86 464 51');
  $('.spring').setAttribute('d','M35 106h'+(50+travel));
 }
 lines.forEach((z,i)=>{if(z.top<h+80&&z.bottom>-40)rows[i].style.setProperty('--fill',smooth(clamp((h-z.top)/(.32*h))))});
 if(b.top<h+100)foot.style.setProperty('--lift',32*(1-clamp((h-b.top)/(b.height+60)))+'px')
}
function schedule(){if(!pending){requestAnimationFrame(refresh);pending=true}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);document.fonts.ready.then(schedule);addEventListener('pageshow',schedule);
reduce.addEventListener('change',()=>{
 [hero,box,box.parentElement,pool,foot,...rows].forEach(el=>el.removeAttribute('style'));
 $('.slider').removeAttribute('transform');$('.rope').setAttribute('d','M303 78 445 32M313 86 464 51');$('.spring').setAttribute('d','M35 106h50');schedule()
});
function seek(i){
 const wide=matchMedia('(min-width:880px)').matches;
 const z=steps[i].getBoundingClientRect();
 const dest=wide ? (innerHeight-z.height)*.5 : folio.offsetHeight+8;
 scrollBy({top:z.top-dest,behavior:reduce.matches?'instant':'smooth'});
}
tabs.forEach((link,i)=>link.addEventListener('click',e=>{e.preventDefault();seek(i)}));
let origin;
const scenes=$('.scenes');
scenes.addEventListener('touchstart',e=>origin=e.touches[0],{passive:true});
scenes.addEventListener('touchend',e=>{
 if(!origin)return;
 let x=e.changedTouches[0].clientX-origin.clientX,y=e.changedTouches[0].clientY-origin.clientY;
 if(Math.abs(x)>Math.max(30,Math.abs(y)))seek(Math.min(2,Math.max(0,active+(x<0?1:-1))));
 origin=null;
},{passive:true});
schedule();
let timer;
const breathe=$('#breathe'),title=$('#guide'),label=breathe.firstElementChild;
function reset(){
 clearTimeout(timer);timer=null;
 breathe.classList.remove('in');
 title.textContent='잠시, 숨을 고르고';label.textContent='다시 시작';
}
breathe.onclick=()=>{
 if(timer){reset();return}
 label.textContent='멈추기';title.textContent='천천히 들이쉬고';breathe.classList.add('in');
 timer=setTimeout(()=>{
 breathe.classList.remove('in');title.textContent='길게 내쉬어요';
 timer=setTimeout(reset,5000)
 },4000)
};
})();
