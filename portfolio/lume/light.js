import {OrthographicCamera, Vector3, Matrix4} from './three.module.js'
const $=s=>document.querySelector(s)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const c=$('#glass'),g=c.getContext('2d'),camera=new OrthographicCamera(-2.55,2.55,2.9,-2.9,.1,60)
const v=new Vector3(),matrix=new Matrix4(),hit=[]
let angle=0,tilt=0,drag=null,turn=0,spread=0,enter=0,visible=false,frame=0,time=0
let selected=3,weights=[0,0,0,1]
const plans=[
 [[-1.52,-.28,1.52,-.28],[-.55,-1.1,-.55,.82],[.55,-1.1,.55,.82],[-1.36,.56,-.92,.56],[.88,.56,1.36,.56]],
 [[-.9,-1.13,-.9,1.13],[.9,-1.13,.9,1.13],[-1.5,.15,-.9,.15],[.9,.15,1.5,.15],[-.32,-.5,.32,-.5],[.32,-.5,.32,.5],[.32,.5,-.32,.5],[-.32,.5,-.32,-.5]],
 [[-1.5,.38,1.5,.38],[-.42,-1.13,-.42,.38],[.53,-1.13,.53,.38],[1,-.3,1.52,-.3]],
 [[-1.51,-.52,.48,-.52],[.48,-.52,.48,-1.13],[-.78,-.12,-.78,.34],[-.78,.34,.5,.34],[.5,.34,.5,-.12],[1.06,-.24,1.06,.87]]
]
function point(x,y,z){
 v.set(x,y,z).applyMatrix4(matrix)
 return [(1+v.x)*250,(1-v.y)*285]
}
function shape(y,r=.24){
 const p=new Path2D()
 for(let q=0;q<4;q++){
  const x=(q===0||q===3?1:-1)*(1.55-r),z=(q<2?1:-1)*(1.18-r)
  for(let j=0;j<=12;j++){
   const a=Math.PI*.5*(q+j/12)
   p.lineTo(...point(x+r*Math.cos(a),y,z+r*Math.sin(a)))
  }
 }
 p.closePath();return p
}
function tint(stops){
 let gradient=g.createLinearGradient(52,30,452,42)
 stops.forEach((col,i)=>gradient.addColorStop(i/(stops.length-1),col))
 return gradient
}
function stroke(path,style,width=1){
 g.strokeStyle=style;g.lineWidth=width;g.stroke(path)
}
function draw(){
 g.setTransform(c.width/500,0,0,c.height/570,0,0)
 g.clearRect(0,0,500,570)
 camera.position.set(Math.sin(angle)*12,4.35+tilt,Math.cos(angle)*12)
 camera.lookAt(0,0,0);camera.updateMatrixWorld();matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 g.save();g.translate(250,494);g.scale(1,.27)
 const shadow=g.createRadialGradient(0,0,5,0,0,212)
 shadow.addColorStop(0,'#83466f30');shadow.addColorStop(1,'#83466f00');g.fillStyle=shadow;g.fillRect(-214,-214,428,428);g.restore()
 for(let k=3;k>=0;k--){
  const w=weights[k]
  let y=(1.5-k)*(.58+spread*.49)+.04
  for(let j=0;j<4;j++)y+=.27*weights[j]*Math.sign(j-k)
  y+=w*.065
  const top=shape(y),base=shape(y-.205)
  hit[k]=top
  const edge=tint(['#c9b7ce','#fefbff','#99899d','#ffffff','#cabcca','#f5edef','#938ba0','#fff','#ccbac5'])
  const rose=tint(['#8c425d','#ffbed3','#fff6fa','#bd657e','#963a5b','#ffa3be','#ffe6ed','#be5876','#752b55'])
  stroke(base,'#92758d99',2)
  for(let j=0;j<2;j++){
   g.globalAlpha=j?w:.78
   g.fillStyle=j?rose:edge
   for(let i=0;i<15;i++){
    g.save();g.translate(0,-i*1.25);g.fill(base);g.restore()
   }
  }
  g.globalAlpha=1
  stroke(shape(y-.17),'#ffffffbe',1.5)
  g.fillStyle=tint(['#f6e9ef','#fff','#e6e2ed','#fff7fc','#ead9e5'])
  g.fill(top)
  g.globalAlpha=w
  g.fillStyle=tint(['#f59db3','#fff2f7','#f8b4c7','#ffe8ee','#ed98b1'])
  g.fill(top);g.globalAlpha=1
  stroke(top,'#c8afbf',2.4);stroke(top,'white',1.5)
  // Interior partitions and frosted glass curtain walls.
  const walls=[[-1.53,-.96,-1.53,.96],[-1.32,-1.16,1.32,-1.16],[1.53,-.96,1.53,.96],[-1.32,1.16,-.48,1.16],[.48,1.16,1.32,1.16],...plans[k]]
  walls.forEach(([x,z,X,Z],i)=>{
   const h=i<5?.27:.14
   const p=new Path2D();p.moveTo(...point(x,y,z));p.lineTo(...point(X,y,Z));p.lineTo(...point(X,y+h,Z));p.lineTo(...point(x,y+h,z));p.closePath()
   g.fillStyle=w>.5?'#bc4d7836':'#9d8fa72b';g.fill(p);stroke(p,w>.5?'#a541648a':'#87788d82',1.15)
   const rim=new Path2D();rim.moveTo(...point(x,y+h,z));rim.lineTo(...point(X,y+h,Z));stroke(rim,'white',1.7)
   if(i<5){
    const ribs=new Path2D(),m=Math.floor(Math.hypot(X-x,Z-z)*12)
    for(let a=0;a<m;a++){
     const xx=x+(X-x)*a/m,zz=z+(Z-z)*a/m
     ribs.moveTo(...point(xx,y,zz));ribs.lineTo(...point(xx,y+h,zz))
    }
    stroke(ribs,'#ffffffb3',1.25)
   }
  })
 }
}
function tick(t){
 frame=0
 const f=reduce.matches?1:1-Math.exp(-Math.min(66,t-time)/105);time=t
 const goal=.68+turn+(enter-1)*.93+(3-selected)*.12
 angle+=(goal-angle)*f;spread+=(enter-spread)*f
 weights=weights.map((w,k)=>w+((k===selected?1:0)-w)*f)
 draw()
 if(Math.abs(goal-angle)+Math.abs(enter-spread)+1-weights[selected]>.001)start()
}
function start(){if(!frame&&visible){time=performance.now()-16;frame=requestAnimationFrame(tick)}}
function scroll(){
 const box=c.getBoundingClientRect()
 visible=box.bottom>0&&box.top<innerHeight
 if(visible){enter=reduce.matches?1:clamp((innerHeight-box.top)/(box.height*.82));start()}
 for(const el of [$('.pool'),$('.windows')]){
  const rect=el.getBoundingClientRect()
  if(rect.top<innerHeight&&rect.bottom>0)el.style.setProperty('--inset',(reduce.matches?0:13*clamp(1-(innerHeight-rect.top)/(rect.height*.7)))+'%')
 }
}
addEventListener('scroll',scroll,{passive:true})
new ResizeObserver(()=>{
 c.width=Math.round(c.clientWidth*Math.min(2.5,devicePixelRatio));c.height=Math.round(c.width*1.14);scroll()
}).observe(c)
document.addEventListener('lume-floor',e=>{selected=e.detail;start()})
c.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,turn];c.setPointerCapture(e.pointerId)})
c.onpointermove=e=>{if(drag){turn=drag[2]+(e.clientX-drag[0])*4/c.clientWidth;start()}}
c.onpointercancel=()=>drag=null
c.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7){
  const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height
  const k=hit.findIndex(p=>g.isPointInPath(p,x,y)||g.isPointInPath(p,x,y-13*c.height/570))
  if(k>=0)document.querySelectorAll('.floor')[k].click()
 }
 drag=null
}
scroll()
// Resolve a damped radial wave on the flower photograph, only while visible.
const water=$('.pool canvas'),petals=$('.pool img'),ctx=water.getContext('2d')
const buffer=document.createElement('canvas'),size=560
water.width=water.height=buffer.width=buffer.height=size
const buf=buffer.getContext('2d')
let timer,at=0
function ripple(x=.5,y=.5){
 if(reduce.matches||!petals.naturalWidth)return
 cancelAnimationFrame(timer)
 const began=performance.now()
 x*=size;y*=size
 const max=Math.hypot(Math.max(x,size-x),Math.max(y,size-y))
 buf.drawImage(petals,0,0,size,size)
 function wave(now){
  const t=(now-began)/1500,front=t*(max+155)
  ctx.clearRect(0,0,size,size)
  if(t>=1||document.hidden)return
  const strength=Math.min(1,t*12)*(1-t)**1.2
  for(let r=Math.min(max+2,front+60);r>Math.max(1,front-155);r-=3){
   const d=front-r
   const shift=8*strength*Math.sin(d/14)*Math.exp(-(d*d)/3400)
   const scale=1+shift/Math.max(24,r)
   ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip()
   ctx.drawImage(buffer,x*(1-scale),y*(1-scale),size*scale,size*scale)
   if(d>125){ctx.clearRect(0,0,size,size);ctx.restore();break}
   ctx.restore()
  }
  timer=requestAnimationFrame(wave)
 }
 timer=requestAnimationFrame(wave)
}
function disturb(e){
 const box=water.getBoundingClientRect();at=performance.now();ripple((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
}
water.onpointerdown=disturb
water.onpointermove=e=>{if(e.pointerType==='mouse'&&performance.now()-at>950)disturb(e)}
document.querySelectorAll('.steps details').forEach((el,k)=>el.addEventListener('toggle',()=>{
 if(!el.open)return
 document.querySelectorAll('.steps details').forEach(other=>{if(other!==el)other.open=false})
 ripple([.25,.69,.54][k],[.36,.51,.68][k])
}))
const once=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){
 if(petals.naturalWidth)ripple(.47,.44)
 else petals.addEventListener('load',()=>ripple(.47,.44),{once:true})
 once.disconnect()
}},{threshold:.32})
once.observe($('.pool'))
