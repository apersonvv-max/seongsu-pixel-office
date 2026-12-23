const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q)),body=document.body
const page=+body.dataset.page,reduced=matchMedia('(prefers-reduced-motion:reduce)')
let current=Math.max(0,page)
function menu(open){
 body.classList.toggle('menu',open);$('.hamb').setAttribute('aria-expanded',open);$('#drawer').hidden=!open
 $('main').inert=open;$('footer').inert=open
}
function toggle(el,on){const tab=$(el);tab.setAttribute('aria-expanded',on);$(el==='#locale'?'#languages':'#sub').hidden=!on}
$('.hamb').onclick=()=>menu($('#drawer').hidden)
$('#locale').onclick=()=>toggle('#locale',$('#languages').hidden)
$('nav button').onclick=e=>toggle('nav button',e.detail!==0&&matchMedia('(hover:hover)').matches||$('#sub').hidden)
$('nav button').onpointerenter=e=>{if(e.pointerType==='mouse')toggle('nav button',true)}
$('header').onmouseleave=()=>toggle('nav button',false)
all('nav a').forEach(a=>a.onmouseenter=()=>toggle('nav button',false))
document.addEventListener('click',e=>{
 if(!e.target.closest('#locale'))toggle('#locale',false)
 if(!e.target.closest('nav button'))toggle('nav button',false)
 if(e.target.closest('a,[data-open]'))menu(false)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);toggle('#locale',false);toggle('nav button',false)}})
addEventListener('resize',()=>{if(innerWidth>1080)menu(false)})
all('[data-type]').forEach(b=>b.onclick=()=>{
 all('[data-type]').forEach(x=>x.setAttribute('aria-pressed',x===b))
 all('.doctor').forEach(x=>{x.hidden=b.dataset.type!=='-1'&&!x.dataset.types.includes(b.dataset.type);x.querySelector('button').dataset.open=b.dataset.type==='-1'?x.dataset.types[0]:b.dataset.type})
})
function floor(k){
 all('.windows img').forEach((x,i)=>x.setAttribute('aria-hidden',i!==k))
 document.dispatchEvent(new CustomEvent('lume-floor',{detail:k}))
 all('.floor').forEach((x,i)=>x.setAttribute('aria-pressed',k===i))
 all('.floorpanel').forEach((x,i)=>x.hidden=k!==i)
}
floor(3);all('.floor,.slab').forEach((x,i)=>x.onclick=()=>floor(i%4))
const selected=()=>all('#notes input:checked').map(x=>x.nextElementSibling.textContent).join('\n')
all('#notes input').forEach(x=>x.onchange=()=>{$('#copy').disabled=!selected();$('#feedback').textContent=''})
if($('#copy'))$('#copy').onclick=async()=>{const out=$('#feedback');try{await navigator.clipboard.writeText(selected());out.textContent=out.dataset.copied}catch{out.textContent=selected();out.style.whiteSpace='pre-line';out.style.userSelect='all'}}
let md=-1
function doc(n){md=n;all('[data-doc]').forEach(b=>{b.hidden=!!b.dataset.types&&!b.dataset.types.includes(String(choice));b.setAttribute('aria-pressed',+b.dataset.doc===md)})}
all('[data-doc]').forEach(b=>b.onclick=()=>doc(+b.dataset.doc))

const dlg=$('#reserve'),cal=$('#calendar'),times=$('#times'),locale=document.documentElement.lang
const dow={ko:'일월화수목금토'.split(''),en:'Su Mo Tu We Th Fr Sa'.split(' '),ja:'日月火水木金土'.split('')}[locale]
const initial=times.innerHTML,fmt=(date,options)=>new Intl.DateTimeFormat(locale,{...options,timeZone:'UTC'}).format(date)
const now=new Date(Date.now()+9*36e5),tomorrow=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1)
let month=0,choice=0,day=null,slot=null
function choose(n){
 choice=n
 doc(-1);$(".chosen").textContent=n===page?selected():""
 all('[data-choice]').forEach((x,k)=>x.setAttribute('aria-pressed',k===n))
}
all('[data-choice]').forEach((x,k)=>x.onclick=()=>choose(k))
function goMonth(n){
 month=n
 const year=now.getUTCFullYear(),m=now.getUTCMonth()+n,first=new Date(Date.UTC(year,m,1))
 $('.calnav strong').textContent=fmt(first,{month:'long',year:'numeric'})
 $('.calnav .back').disabled=n===0;$('.calnav .next').disabled=n===2
 cal.replaceChildren(...dow.map(x=>Object.assign(document.createElement('span'),{textContent:x})))
 for(let k=0;k<first.getUTCDay();k++)cal.append(document.createElement('span'))
 for(let k=1;k<=new Date(Date.UTC(year,m+1,0)).getUTCDate();k++){
 const d=new Date(Date.UTC(year,m,k)),b=document.createElement('button')
 b.textContent=k;b.disabled=d.getUTCDay()===0||+d<tomorrow
 b.setAttribute('aria-label',fmt(d,{dateStyle:'full'}));b.setAttribute('aria-pressed',String(+d===day))
 b.onclick=()=>{
 day=+d;slot=null;$('#choose .submit').disabled=true
 all('#calendar button').forEach(x=>x.setAttribute('aria-pressed',x===b))
 const hours=['10:30','11:30','14:00','15:00']
 if(d.getUTCDay()!==6)hours.push('16:30','17:30')
 if(d.getUTCDay()===5)hours.push('19:00')
 times.replaceChildren(...hours.map(h=>{
 const x=document.createElement('button');x.textContent=h;x.setAttribute('aria-pressed','false')
 x.onclick=()=>{slot=h;all('#times button').forEach(y=>y.setAttribute('aria-pressed',y===x));$('#choose .submit').disabled=false};return x
 }))
 if(dlg.scrollHeight>dlg.clientHeight)dlg.scrollTo({top:dlg.scrollHeight,behavior:reduced.matches?'instant':'smooth'})
 }
 cal.append(b)
 }
}
function reset(n){
 day=slot=null;times.innerHTML=initial;$('#choose .submit').disabled=true;goMonth(n)
}
$('.calnav .back').onclick=()=>reset(month-1)
$('.calnav .next').onclick=()=>reset(month+1)
function review(on){$('#choose').hidden=on;$('#review').hidden=!on;dlg.scrollTop=0}
all('[data-open]').forEach(b=>b.onclick=()=>{
 menu(false);choose(b.dataset.open===''?current:+b.dataset.open);reset(now.getUTCDate()>=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+1,0)).getUTCDate()?1:0);review(false);doc(+(b.dataset.md??-1));dlg.showModal()
})
$('#choose .submit').onclick=()=>{
 if(!day||!slot)return
 $('.summary').textContent=$('[data-doc][aria-pressed=true]').textContent+' · '+all('[data-choice]')[choice].textContent+' · '+fmt(day,{dateStyle:'long'})+' '+slot+' KST'
 review(true);$('#review .submit').focus()
}
$('.edit').onclick=()=>review(false)
$('.close').onclick=$('#review .submit').onclick=()=>dlg.close()
dlg.onclose=()=>{day=slot=null;$('.summary').textContent=''}
dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dlg.close()}}


const home=$('#home')
function headerTint(){
 $('header').classList.toggle('clear',!!home&&scrollY<home.offsetHeight-$('header').offsetHeight&&!body.classList.contains('menu')&&$('#sub').hidden)
}
addEventListener('scroll',headerTint,{passive:true});headerTint()
new MutationObserver(headerTint).observe(body,{attributes:true,attributeFilter:['class']})
new MutationObserver(headerTint).observe($('#sub'),{attributes:true,attributeFilter:['hidden']})
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target)}}),{threshold:.06})
all('.still,.roster,.part,#faq,#hours,.buildingGrid,.detailArt,#safety').forEach(el=>{el.classList.add('rise');io.observe(el)})
if(home){
 const pause=$('#pause'),duration=15000
 let index=0,progress=0,paused=reduced.matches,seen=true,frame,last=performance.now()
 function tick(t){
 const lapse=Math.min(200,t-last);last=t
 progress+=lapse/duration
 if(progress>=1){show(index+1);return}
 $('.progress b').style.transform='scaleX('+progress+')'
 frame=requestAnimationFrame(tick)
 }
 function run(){
 cancelAnimationFrame(frame);last=performance.now()
 pause.setAttribute('aria-label',paused?pause.dataset.play:pause.dataset.pause)
 home.classList.toggle('paused',paused)
 if(!paused&&seen&&!document.hidden&&!dlg.open&&!body.classList.contains('menu'))frame=requestAnimationFrame(tick)
 }
 function show(k){
 index=(k+3)%3;progress=0;home.dataset.active=index
 all('.copy').forEach((x,i)=>x.setAttribute('aria-hidden',i!==index))
 $('.progress span').textContent='0'+(index+1);$('.progress b').style.transform='scaleX(0)';run()
 }
 $('.turn .next').onclick=()=>show(index+1);$('.turn .back').onclick=()=>show(index-1)
 pause.onclick=()=>{paused=!paused;run()}
 document.addEventListener('visibilitychange',run)
 new MutationObserver(run).observe(dlg,{attributes:true,attributeFilter:['open']})
 new MutationObserver(run).observe(body,{attributes:true,attributeFilter:['class']})
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;run()}).observe(home)
 let first
 home.addEventListener('touchstart',e=>first=e.touches[0],{passive:true})
 home.addEventListener('touchend',e=>{if(!first)return;const p=e.changedTouches[0],dx=p.clientX-first.clientX;if(Math.abs(dx)>Math.max(50,Math.abs(p.clientY-first.clientY)*1.6))show(index-Math.sign(dx))},{passive:true})
 const pics=['still-0','still-1','portrait','face-3']
 let aim=0,settle
 const rail=$('#centers'),windowEl=$('.runway'),wrap=$('.gallery')
 function pick(n){
 current=n;all('.tabs button').forEach((b,k)=>b.setAttribute('aria-pressed',k===n))
 all('.piece').forEach((b,k)=>b.hidden=k!==n)
 $('.index span').textContent='0'+(n+1)
 $('.backup').src='./'+pics[n]+'.webp'
 $('.backup').dataset.n=n
 }
 function motion(v){
 aim=Math.min(3,Math.max(0,v))
 let n=Math.round(aim)
 if(n!==current)pick(n)
 $('.filmline b').style.transform='scaleX('+((aim+1)/4)+')'
 rail.style.setProperty('--mood', Math.min(1,Math.abs(1.5-aim)/1.5))
 windowEl.dataset.position=aim
 document.dispatchEvent(new CustomEvent('change-frame',{detail:aim}))
 }
 function scrollFrame(){
 const span=rail.offsetHeight-windowEl.offsetHeight
 if(span<10)return
 const t=($('header').offsetHeight-rail.getBoundingClientRect().top)/span
 if(!reduced.matches){
 const clamp=x=>Math.min(1,Math.max(0,x)), v=clamp(scrollY/home.offsetHeight)
 $('.scenes').style.transform='translateY('+v*22+'%) scale('+(1+v*.09)+')'
 $('.caption').style.translate='0 '+(-v*100)+'px'
 $('.caption').style.opacity=1-clamp(v*1.9)
 home.style.clipPath='inset(0 '+v*7+'% 0)'
 const pan=q=>{
 const im=$(q),r=im.parentElement.getBoundingClientRect()
 if(r.top>innerHeight||r.bottom<0)return
 let y=clamp((innerHeight-r.top)/(innerHeight+r.height))
 im.style.transform='translateY('+((y-.5)*12)+'%)'
 }
 pan('.still img');
 }
 const v=Math.min(3,Math.max(0,t*3.23))
 if (t < 0 && !reduced.matches) document.dispatchEvent(new CustomEvent('change-frame',{detail:Math.max(-1.25, t*3.7)}))
 if(t>=0 || aim!==0){
   clearTimeout(settle)
   motion(reduced.matches?Math.round(v):v)
   if(!reduced.matches && Math.abs(v-Math.round(v))>.003){
    settle=setTimeout(()=>motion(Math.round(v)),175)
   }
 }
 }
 function seek(n){
 clearTimeout(settle)
 n=Math.max(0,Math.min(3,n))
 const span=rail.offsetHeight-windowEl.offsetHeight
 if(span<10){motion(n);return}
 const y=scrollY+rail.getBoundingClientRect().top-$('header').offsetHeight+span*n/3.23
 scrollTo({top:y,behavior:'instant'});motion(n)
 }
 const counter=$('.index'), count=document.createElement('div')
 while(counter.firstChild)count.appendChild(counter.firstChild)
 counter.append(count)
 for(const dir of [-1,1]){
 const b=$('.turn '+(dir<0?'.back':'.next')).cloneNode(true)
 b.onclick=()=>seek((current+dir+4)%4)
 if(dir<0)counter.prepend(b);else counter.append(b)
 }
 all('[data-pos]').forEach((el,k)=>el.onclick=()=>seek(k))
 let mouse,dragged=false
 wrap.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse')return
  mouse={x:e.clientX,n:aim};dragged=false;wrap.setPointerCapture(e.pointerId)
 })
 wrap.addEventListener('pointermove',e=>{
  if(!mouse)return
  const dx=mouse.x-e.clientX
  if(Math.abs(dx)>5)dragged=true
  if(dragged){clearTimeout(settle);motion(mouse.n+dx/(wrap.clientWidth*.38))}
 })
 wrap.addEventListener('pointerup',()=>{
  if(mouse&&dragged)seek(Math.round(aim))
  mouse=null
 })
 wrap.onpointercancel=()=>{mouse=null;dragged=false}
 let gesture
 wrap.addEventListener('touchstart',e=>gesture=e.touches[0],{passive:true})
 wrap.addEventListener('touchend',e=>{if(!gesture)return;let p=e.changedTouches[0],dx=gesture.clientX-p.clientX;if(Math.abs(dx)>Math.max(32,Math.abs(gesture.clientY-p.clientY)*1.4))seek(current+Math.sign(dx))},{passive:true})
 wrap.onclick=e=>{if(dragged){dragged=false;return}const r=wrap.getBoundingClientRect(),u=(e.clientX-r.left)/r.width;if(u<.26)seek(current-1);else if(u>.74)seek(current+1);else location.href=$('.piece:not([hidden]) a').href}
 addEventListener('scroll',scrollFrame,{passive:true});addEventListener('resize',scrollFrame)
 show(0);pick(0);scrollFrame()
}

