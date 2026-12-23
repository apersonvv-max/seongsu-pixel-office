// Parametric surfaces and a small software rasterizer for embedded browsers.
(()=>{
const canvas=document.querySelector('#art'),ctx=canvas.getContext('2d',{alpha:true})
const {sin,cos,PI,sqrt,abs,pow,exp,min,max}=Math,TAU=2*PI
const clamp=x=>min(1,max(0,x))
let kind=0,points,tris,proj,depth,frame,pixels,N,material,scene
const source=document.createElement('canvas');source.width=source.height=256
const photo=source.getContext('2d',{willReadFrequently:true})
const cache=new Map()
function mesh(type){
 if(cache.has(type))return cache.get(type)
 const verts=[],indices=[]
 function patch(n,m,position,mat=0){
  let base=verts.length/7
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const u=i/n*TAU,v=j/m*TAU
   const p=position(u,v),a=position(u+.0002,v),b=position(u-.0002,v),c=position(u,v+.0002),d=position(u,v-.0002)
   let x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2],h=c[0]-d[0],k=c[1]-d[1],l=c[2]-d[2]
   let nx=y*l-z*k,ny=z*h-x*l,nz=x*k-y*h
   let w=1/(sqrt(nx*nx+ny*ny+nz*nz)||1)
   verts.push(...p,nx*w,ny*w,nz*w,mat)
   if(i<n&&j<m){const t=base+i*(m+1)+j;indices.push(t,t+1,t+m+1,t+1,t+m+2,t+m+1)}
  }
 }
 function ball(x,y,z,w,h,d,mat=0){
  patch(40,24,(u,t)=>{let v=(t-PI)*.49999;return [x+w*cos(u)*cos(v),y+h*sin(u)*cos(v),z+d*sin(v)]},mat)
 }
 if(type===0){
  patch(144,86,(u,v)=>{
   const angle=v+u*.5,r=.278+.067*cos(2*angle+.8)+.016*sin(5*angle+u*.5)+.018*cos(3*u)
   const q=.644+r*cos(v)
   return [q*cos(u),q*sin(u),r*sin(v)+.118*sin(2*u+.5)]
  })
 }else if(type===1){
  patch(148,46,(u,v)=>{
   const r=.181+.043*cos(4*u),q=.51+.139*cos(4*u)+r*cos(v)
   return [q*cos(u),q*sin(u),.22*sin(4*u)+r*sin(v)]
  })
  ball(0,0,0,.212,.212,.212,1)
 }else if(type===2){
  patch(110,64,(u,t)=>{
   const v=(t-PI)*.49995,x=.94*sin(u)**3+.06*sin(u),y=(13*cos(u)-5*cos(2*u)-2*cos(3*u)-cos(4*u))/16
   return [.83*x*cos(v),(-y-.18)*.82*cos(v),.39*sin(v)*(1-.08*cos(u*2)*cos(v)**2)]
  })
  ball(-.77,.33,.2,.11,.11,.11,1);ball(.72,-.56,-.06,.148,.148,.148,1)
 }else if(type===3){
  const q=x=>Math.sign(x)*pow(abs(x),.29)
  for(let j=-2;j<=2;j++)patch(60,26,(u,t)=>{
   let v=(t-PI)*.5,x=.605*q(cos(u))*q(cos(v)),z=.605*q(sin(u))*q(cos(v)),a=.63+j*.17
   return [cos(a)*x-sin(a)*z,j*.236+.074*q(sin(v)),sin(a)*x+cos(a)*z]
  })
 }else if(type===4){
  patch(192,48,(u,t)=>{
   const v=(t-PI)*.5,w=.35+.515*pow(.5+.5*cos(6*u),.65)
   return [cos(u)*w*cos(v),sin(u)*w*cos(v),.215*sin(v)*(1+.18*cos(6*u)*cos(v))]
  })
 }else{
  for(let j=0;j<5;j++){
   let a=j*TAU/5-.25
   patch(40,28,(u,t)=>{
    let v=(t-PI)*.5,x=.44+.43*cos(u)*cos(v),y=.316*sin(u)*cos(v)
    return [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),.15*sin(v)+.35*y+.18*x*x]
   })
  }
  ball(0,0,.18,.22,.22,.22,1)
 }
 const model=[new Float32Array(verts),new Uint32Array(indices)]
 cache.set(type,model);return model
}
const lookup=new Map()
function studio(type){
 if(lookup.has(type))return lookup.get(type)
 const map=new Uint32Array(512*512)
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const a=(x-255.5)/255.6,b=(y-255.5)/255.6,r=a*a+b*b,c=sqrt(max(0,1-r))
  const X=2*a*c,Y=2*b*c,Z=2*c*c-1
  const line=(n,w)=>exp(-n*n/(w*w))
  const edge=pow(1-c,3),fade=.5-.5*Y
  const l1=line(Y+.45*X+.63,.075)*clamp(.62-Z*.8)
  const l2=line(X-.38*Y-.75,.038)*clamp(-Y+.42)
  const l3=line(Y-.28*X-.84,.074)
  const l4=line(X+.13*Y+.81,.018)*clamp(.54+Y)
  const s=1.48*l1+1.8*l2+.79*l3+1.6*l4+
    1.4*line(X+.28,.14)*line(Y+.46,.11)*clamp(Z*3)+.76*line(c-.145,.06)
  let R,G,B
  if(type===2){
   const f=clamp(.46-.72*b+.55*a+.22*Z),glow=line(c-.53,.22)
   R=97+98*f+65*glow;G=1+19*f+8*glow;B=16+29*f+15*glow
  }else if(type===4){
   const f=clamp(.69-.46*b+.38*a+.3*Z)
   R=172+93*f;G=86+148*f;B=1+16*f
  }else if(type===5||type===6){
   const f=clamp(.48-.32*b-.32*a+.32*Z+.3*fade)
   R=138+111*f+31*edge;G=107+124*f+20*edge;B=132+108*f+34*edge
   if(type===6){R+=12;G+=20;B+=11}
  }else{
   const shine=line(Y+.04*X+.15,.18)*clamp(.68-Z*.5)
   const f=clamp(.03+fade*.33+.43*shine+.3*edge+.17*X)
   R=11+168*f;G=27+183*f;B=69+181*f
   if(type===1){R=45+195*f;G=56+185*f;B=20+130*f}
   if(type===3){R=1+116*f;G=28+192*f;B=48+195*f}
  }
  const rim=line(c-.38,.16)
  R+=s*261+rim*(23+18*X);G+=s*251+rim*14;B+=s*250+rim*35
  map[x+512*y]=0xff000000|(min(255,B)<<16)|(min(255,G)<<8)|min(255,R)
 }
 lookup.set(type,map);return map
}
function resize(){
 N=Math.min(850,Math.max(368,Math.round(canvas.clientWidth*Math.min(1.65,Math.max(1.25,devicePixelRatio)))))
 canvas.width=canvas.height=N
 frame=ctx.createImageData(N,N);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(N*N)
}
function render(ax,ay,az){
 const ca=cos(ax),sa=sin(ax),cb=cos(ay),sb=sin(ay),cc=cos(az),sc=sin(az)
 const A=cb*cc,B=sa*sb*cc-ca*sc,C=ca*sb*cc+sa*sc,D=cb*sc,E=sa*sb*sc+ca*cc,F=ca*sb*sc-sa*cc,G=-sb,H=sa*cb,I=ca*cb
 const q=proj,scale=N*(kind===0?.427:.437)
 for(let p=0;p<points.length;p+=7){
  const x=points[p],y=points[p+1],z=points[p+2],nx=points[p+3],ny=points[p+4],nz=points[p+5]
  const zz=G*x+H*y+I*z,k=scale/(1-zz*.075)
  q[p]=N*.5+(A*x+B*y+C*z)*k;q[p+1]=N*.5+(D*x+E*y+F*z)*k;q[p+2]=zz
  q[p+3]=A*nx+B*ny+C*nz;q[p+4]=D*nx+E*ny+F*nz;q[p+5]=G*nx+H*ny+I*nz
 }
 depth.fill(-2);pixels.fill(0)
 const glass=kind===0||kind===1||kind===3,other=lookup.get(6),w=255/N
 for(let t=0;t<tris.length;t+=3){
  let i=tris[t]*7,j=tris[t+1]*7,k=tris[t+2]*7
  const x=q[i],y=q[i+1],dx=q[j]-x,dy=q[j+1]-y,ex=q[k]-x,ey=q[k+1]-y
  const area=dx*ey-dy*ex
  if(abs(area)<.00001)continue
  const x0=max(0,Math.ceil(min(x,q[j],q[k]))),x1=min(N-1,max(x,q[j],q[k])|0),y0=max(0,Math.ceil(min(y,q[j+1],q[k+1]))),y1=min(N-1,max(y,q[j+1],q[k+1])|0)
  const l=ey/area,m=-ex/area,n=-dy/area,o=dx/area
  const z0=q[i+2],z1=q[j+2]-z0,z2=q[k+2]-z0
  const nx=q[i+3],nx1=q[j+3]-nx,nx2=q[k+3]-nx,ny=q[i+4],ny1=q[j+4]-ny,ny2=q[k+4]-ny
  const sign=q[i+5]+q[j+5]+q[k+5]>0?1:-1
  const extra=points[i+6],lut=extra?other:material,clear=glass&&!extra&&scene
  for(let v=y0;v<=y1;v++){
   let u1=(x0-x)*l+(v-y)*m,u2=(x0-x)*n+(v-y)*o
   for(let u=x0;u<=x1;u++,u1+=l,u2+=n){
    if(u1<-.00001||u2<-.00001||u1+u2>1.00001)continue
    let ix=u+v*N,z=z0+z1*u1+z2*u2
    if(z<=depth[ix])continue
    depth[ix]=z
    const a=(nx+nx1*u1+nx2*u2)*sign,b=(ny+ny1*u1+ny2*u2)*sign
    const col=lut[((256+a*255.4)|0)+(((256+b*255.4)|0)<<9)]
    if(!clear){pixels[ix]=col;continue}
    const r=a*a+b*b,rr=r*r,sh=1.08-rr*.65
    const tx=min(251,max(4,((u*w-128)*.68+154-a*119*sh)|0))
    const ty=min(250,max(5,((v*w-128)*.66+145-b*135*sh)|0))
    const id=tx+ty*256,shift=((r*5)|0)*256
    const mix=(.73-.53*rr)*(kind===3?.66:.97)
    const f=1.22-mix
    const R=(scene[id+shift]&255)*mix+(col&255)*f
    const L=((scene[id]>>8)&255)*mix+((col>>8)&255)*f
    const V=((scene[id-shift]>>16)&255)*mix+((col>>16)&255)*f
    pixels[ix]=0xff000000|(min(255,V)<<16)|(min(255,L)<<8)|min(255,R)
   }
  }
 }
 ctx.putImageData(frame,0,0)
}
let drag=null,dx=0,dy=0,hx=0,hy=0,ax=0,ay=0,t=0,last=0,idle=0,raf=0
const angles=[[.32,.53,.42],[.3,-.35,.14],[-.1,-.32,-.27],[.32,-.1,-.05],[.4,.3,.12],[.24,.2,0]]
function loop(now){
 raf=0
 if(document.hidden||dialog.open||$('#show').hidden)return
 if(now-last<(drag?23:34)){restart();return}
 const dt=min(now-last,60)
 last=now
 if(!reduced.matches)t+=dt*.00067
 const speed=drag||reduced.matches?1:.115
 ax+=(dx+hy-ax)*speed;ay+=(dy+hx-ay)*speed
 const [a,b,c]=angles[kind]
 render(a+ax+.12*sin(t),b+ay+.24*sin(t*.81),c+.1*sin(.9*t)+(kind===1||kind===4||kind===5?t*.16:0))
 if(!reduced.matches)restart()
}
function restart(){if(!raf)raf=requestAnimationFrame(loop)}
function setKind(k){
 kind=k;dx=dy=ax=ay=hx=hy=t=0;drag=null
 ;[points,tris]=mesh(k);proj=new Float32Array(points.length)
 material=studio(k)
 if(k===1||k===2||k===5)studio(6)
 scene=null
 const img=walls[k]
 const fill=()=>{
  if(kind!==k||!img.naturalWidth)return
  photo.drawImage(img,0,0,256,256)
  scene=new Uint32Array(photo.getImageData(0,0,256,256).data.buffer)
  restart()
 }
 if(img.complete)fill();else img.addEventListener('load',fill,{once:true})
 restart()
}
canvas.onpointerdown=e=>{
 if(e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,p:dx,q:dy}
 document.body.classList.add('touched')
}
canvas.onpointermove=e=>{
 if(drag){
  dx=drag.p-(e.clientY-drag.y)*5/canvas.clientWidth
  dy=drag.q+(e.clientX-drag.x)*5/canvas.clientWidth
  restart()
 }else if(!reduced.matches&&e.pointerType==='mouse'){
  hx=(e.offsetX/canvas.clientWidth-.5)*.55;hy=(e.offsetY/canvas.clientHeight-.5)*.45
 }
}
canvas.onpointerleave=()=>{hx=hy=0}
canvas.onlostpointercapture=()=>{drag=null}
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 dx+=e.key==='ArrowUp'?.22:e.key==='ArrowDown'?-.22:0
 dy+=e.key==='ArrowRight'?.22:e.key==='ArrowLeft'?-.22:0
 restart()
}
window.changeArt=setKind
window.restartArt=()=>{if(canvas.clientWidth>0)resize();restart()}
window.addEventListener('resize',()=>{clearTimeout(idle);idle=setTimeout(()=>{if(!$('#show').hidden)resize();restart()},110)})
document.addEventListener('visibilitychange',restart);reduced.addEventListener('change',restart)
resize();setKind(active)
})()
