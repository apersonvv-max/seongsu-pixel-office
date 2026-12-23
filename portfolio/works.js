const $=selector=>document.querySelector(selector)
const projects=[...document.querySelectorAll('.project')], dialog=$('dialog'), stage=$('#stage')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
function tick(){ $('time').textContent=clock.format(new Date()) }
tick();setInterval(tick,1000)
function view(list){
 document.body.classList.toggle('islist',list)
 $('#list').setAttribute('aria-pressed',String(list))
 $('#grid').setAttribute('aria-pressed',String(!list))
 if(!reduced.matches) projects.forEach((a,i)=>a.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,delay:i*38,fill:'backwards',easing:'ease-out'}))
}
$('#grid').onclick=()=>view(false)
$('#list').onclick=()=>view(true)
const cursor=$('.cursor')
let current=0
function compact(small){
 stage.classList.toggle('compact',small)
 $('#wide').setAttribute('aria-pressed',String(!small))
 $('#phone').setAttribute('aria-pressed',String(small))
}
function openSite(i){
 current=(i+projects.length)%projects.length
 const a=projects[current], name=a.querySelector('h2').textContent
 cursor.classList.remove('on')
 $('#external').href=a.href
 $('#title').textContent=name
 const frame=document.createElement('iframe')
 frame.title=name+' 사이트'
 stage.classList.add('loading')
 const done=()=>{if(stage.firstElementChild===frame) stage.classList.remove('loading')}
 frame.addEventListener('load',done,{once:true})
 setTimeout(done,4000)
 frame.src=a.href
 stage.replaceChildren(frame)
 if(!dialog.open) dialog.showModal()
 history.replaceState(null,'','#'+a.dataset.slug)
}
function clearPreview(){
 stage.replaceChildren()
 history.replaceState(null,'',location.pathname+location.search)
 compact(false)
}
dialog.onclose=clearPreview
$('.close').onclick=()=>dialog.close()
$('.next').onclick=()=>openSite(current+1)
$('#phone').onclick=()=>compact(true)
$('#wide').onclick=()=>compact(false)
const narrow=matchMedia('(max-width:840px)')
narrow.onchange=()=>{if(narrow.matches)compact(false)}
const fine=matchMedia('(hover:hover) and (pointer:fine)')
function setPointer(){document.body.classList.toggle('motion',fine.matches&&!reduced.matches)}
setPointer();fine.onchange=setPointer
projects.forEach((a,i)=>{
 a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!dialog.showModal)return
  e.preventDefault()
  openSite(i)
 }
 const pic=a.querySelector('.visual')
 pic.onpointermove=e=>{
  if(!document.body.classList.contains('motion')||e.pointerType==='touch')return
  cursor.style.setProperty('--cx',e.clientX-55+'px')
  cursor.style.setProperty('--cy',e.clientY-55+'px')
  cursor.classList.add('on')
 }
 pic.onpointerleave=()=>cursor.classList.remove('on')
})
const deep=projects.findIndex(a=>a.dataset.slug===location.hash.slice(1))
if(deep!==-1&&dialog.showModal)openSite(deep)
if(!reduced.matches&&'IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return
  reveal.unobserve(entry.target)
  if(entry.boundingClientRect.top>window.innerHeight*.7){
   const img=entry.target.querySelector('.visual')
   img.animate([{clipPath:'inset(12% 0 0 0)',transform:'translateY(28px)'},{clipPath:'inset(0 0 0 0)',transform:'none'}],{duration:860,easing:'cubic-bezier(.2,.7,.14,1)'})
  }
 }))
 projects.forEach(a=>reveal.observe(a))
}
// A ribbed blue loop drawn from a single continuous curve.
const canvas=$('canvas'),ctx=canvas.getContext('2d'),pi=Math.PI
let phase=0,stamp=0,visible=true,anim=0,w,h,turn=0,aim=0
function draw(){
 const r=Math.min(w/6.75,h/4.6)
 ctx.clearRect(0,0,w,h)
 const points=[]
 for(let k=0;k<156;k++){
  const t=2*pi*k/156+phase*.1
  const x=2.26*Math.cos(t),y=1.04*Math.sin(2*t+.55*Math.sin(phase)),z=1.1*Math.sin(t)
  const tilt=-.26+.08*Math.sin(phase)+turn
  points.push({x:w/2+r*(x*Math.cos(tilt)-y*Math.sin(tilt)),y:h/2+r*(x*Math.sin(tilt)+y*Math.cos(tilt)),z,k})
 }
 const sorted=points.slice().sort((a,b)=>a.z-b.z)
 for(const p of sorted){
  const next=points[(p.k+1)%points.length],prev=points[(p.k+points.length-1)%points.length]
  const dx=next.x-prev.x,dy=next.y-prev.y,dz=(next.z-prev.z)*r
  const theta=Math.atan2(dy,dx),s=r*(.74+.095*p.z)
  ctx.save()
  ctx.translate(p.x,p.y)
  ctx.rotate(theta)
  ctx.scale(.13+.87*Math.abs(dz)/Math.hypot(dx,dy,dz),1)
  const g=ctx.createLinearGradient(0,-s,0,s)
  const pos=.49+.31*Math.sin(theta+phase*.7)
  g.addColorStop(0,'#0818b1');g.addColorStop(pos*.66,'#143cff')
  g.addColorStop(pos,'#7099ff');g.addColorStop(pos+.13,'#123fff')
  g.addColorStop(1,'#02066f')
  ctx.fillStyle=g
  ctx.beginPath();ctx.arc(0,0,s,0,pi*2);ctx.fill()
  ctx.strokeStyle='rgba(0,0,95,.45)';ctx.lineWidth=.72;ctx.stroke()
  ctx.restore()
 }
}
function resize(){
 const d=Math.min(devicePixelRatio,2.5)
 w=canvas.clientWidth;h=canvas.clientHeight
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 ctx.setTransform(d,0,0,d,0,0);draw()
}
function spin(now){
 if(!visible||document.hidden||dialog.open||reduced.matches){anim=0;return}
 if(now-stamp>=40){
  phase+=Math.min(70,now-stamp)*.00039;stamp=now;turn+=(aim-turn)*.12;draw()
 }
 anim=requestAnimationFrame(spin)
}
function restart(){if(!anim)anim=requestAnimationFrame(spin)}
canvas.onpointermove=e=>{aim=(e.offsetX/w-.5)*.9}
canvas.onpointerleave=()=>{aim=0}
window.addEventListener('resize',resize)
document.addEventListener('visibilitychange',restart)
dialog.addEventListener('close',restart)
reduced.onchange=()=>{setPointer();restart()}
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;restart()}).observe(canvas)
resize();restart()
