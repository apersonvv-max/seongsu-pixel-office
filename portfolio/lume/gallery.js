import * as THREE from './three.module.js'
const cvs=document.querySelector('#film'),stage=cvs.parentElement
const files=['still-0','still-1','portrait','face-3']
const camera=new THREE.PerspectiveCamera(37,1,.1,30)
camera.position.z=6.15
camera.updateMatrixWorld()
const scene=new THREE.Scene(), wheel=new THREE.Group()
scene.add(wheel)
const radius=2.18,step=Math.PI/4,height=2.25,arc=step-.053,slides=[]
let renderer,ctx
const gl=cvs.getContext('webgl2',{alpha:true,antialias:true})
if(gl){
 renderer=new THREE.WebGLRenderer({canvas:cvs,context:gl,antialias:true,alpha:true})
 renderer.setClearColor(0,0)
}else{ctx=cvs.getContext('2d')}
let pos=0,goal=Number(document.querySelector('.runway').dataset.position||0),active=false,handle,ready=false,last
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const vector=new THREE.Vector3()
function project(a){
 vector.set(radius*Math.sin(a),height/2,radius*Math.cos(a)).project(camera)
 return [(vector.x+1)*.5*cvs.width,(1-vector.y)*.5*cvs.height]
}
// The same cylindrical geometry is projected into vertical strips on devices without WebGL.
function paint2d(){
 const w=cvs.width,h=cvs.height
 ctx.clearRect(0,0,w,h)
 for(let i=-2;i<=5;i++){
 const angle=(i-pos)*step
 if(Math.abs(angle)>1.75)continue
 const {image,sx,sw}=slides[(i+8)%8]
 let p=project(angle-arc/2)
 const n=Math.ceil(h*.48)
 for(let j=0;j<n;j++){
 const a=angle+arc*((j+1)/n-.5),q=project(a)
 if(q[0]>0&&p[0]<w&&q[0]>p[0]&&Math.cos(a)>radius/camera.position.z){
 ctx.drawImage(image,sx+j*sw/n,0,sw/n+0.4,image.height,p[0],p[1],q[0]-p[0]+1.1,h-2*p[1])
 ctx.fillStyle='rgba(57,38,61,'+(1-Math.cos(a))*.12+')'
 ctx.fillRect(p[0],p[1],q[0]-p[0]+.5,h-2*p[1])
 }
 p=q
 }
 }
}
function render(){
 if(!ready||!active)return
 const speed=reduced.matches?0:Math.min(.95,Math.abs(goal-pos))
 cvs.style.transform='scale('+(1-speed*.085)+') rotate('+(Math.sign(goal-pos)*speed*2.6)+'deg)'
 if(renderer){wheel.rotation.y=-pos*step;renderer.render(scene,camera)}
 else paint2d()
 stage.classList.add('loaded')
}
function tick(t){
 const delta=goal-pos
 pos+=delta*(1-Math.exp(-Math.min(60,t-last)/82));last=t
 if(Math.abs(delta)<.001||reduced.matches)pos=goal
 render()
 handle=active&&pos!==goal?requestAnimationFrame(tick):0
}
function start(){
 if(ready&&active&&!handle){last=performance.now()-16;handle=requestAnimationFrame(tick)}
}
document.addEventListener('change-frame',e=>{goal=e.detail;start()})
function resize(){
 let w=stage.clientWidth,h=stage.clientHeight,d=Math.min(devicePixelRatio,2,1900/w)
 if(!w||!h)return
 camera.aspect=w/h;camera.fov=camera.aspect<1.12?41:37;camera.updateProjectionMatrix()
 if(renderer)renderer.setSize(Math.round(w*d),Math.round(h*d),false)
 else {cvs.width=Math.round(w*d);cvs.height=Math.round(h*d)}
 render()
}
new ResizeObserver(resize).observe(stage)
const init=async()=>{
 const images=await Promise.all(files.map(src=>new Promise((ok,bad)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=bad;img.src='./'+src+'.webp'})))
 for(let i=0;i<8;i++){
 const k=i%4,image=images[k],sw=image.height*arc*radius/height,sx=(image.width-sw)*[.5,.17,.72,.5][k]
 slides.push({image,sx,sw})
 if(!renderer)continue
 const texture=new THREE.Texture(image)
 texture.colorSpace=THREE.SRGBColorSpace;texture.offset.x=sx/image.width;texture.repeat.x=sw/image.width;texture.needsUpdate=true
 const geometry=new THREE.CylinderGeometry(radius,radius,height,84,1,true,-arc/2,arc)
 const mat=new THREE.MeshStandardMaterial({map:texture,roughness:1})
 const photo=new THREE.Mesh(geometry,mat)
 photo.rotation.y=i*step
 wheel.add(photo)
 }
 const sun=new THREE.DirectionalLight(0xffffff,1.09)
 sun.position.set(-1,2,5);scene.add(sun,new THREE.AmbientLight(0xffffff,2.25))
 ready=true;pos=goal;resize();start()
}
let loading=false
new IntersectionObserver(([e])=>{
 active=e.isIntersecting
 if(active&&!loading){loading=true;init().catch(()=>stage.classList.remove('loaded'))}
 if(active)start()
},{rootMargin:'480px'}).observe(stage)

