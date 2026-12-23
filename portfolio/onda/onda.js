'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const clamp=n=>Math.max(0,Math.min(1,n));
const root=document.documentElement, stage=$('.stage'), lens=$('.glass'), canvas=$('canvas'), knob=$('#focus'), header=$('header');
const mobile=matchMedia('(max-width:850px)'), quiet=matchMedia('(prefers-reduced-motion:reduce)');
const illustrations=all('.optics');
for(const group of illustrations)for(let j=-3;j<=3;j++){
  const el=document.createElement('i');el.style.setProperty('--j',j);group.append(el);
}
let px=0,py=0,x=0,y=0,progress=0,fade=0,visible=true,dirty=true,draw=null,frame=0;
function layout(){
  const phone=mobile.matches, height=$('.hero').offsetHeight, ratio=scrollY/height;
  const first=$('#first').getBoundingClientRect().top,visit=$('#visit').getBoundingClientRect().top;
  visible=first>0;
  progress=clamp(ratio); const q=clamp((progress-.12)/.72);
  fade=q*q*(3-2*q);
  header.classList.toggle('light',first<=48&&visit>48);
  header.classList.toggle('dark',(ratio>.25&&first>48)||visit<=48);
  root.style.setProperty('--s',progress);
  root.style.setProperty('--fade',fade);
  root.style.setProperty('--blur',((100-knob.value)*.12+(quiet.matches?0:8*Math.sin(fade*Math.PI)))+'px');
  lens.style.left=(phone?50:61-35*fade)+'%';
  lens.style.top=phone?(Math.min(height*.315,Math.max(170,(height-276)*.47))-height*.073*fade)+'px':(46+3*fade)+'%';
  lens.style.opacity=phone?clamp(1-(ratio-1.01)*3.7):1;
  for(const group of illustrations){
    const box=group.getBoundingClientRect();
    group.style.setProperty('--v',quiet.matches?.6:clamp((innerHeight-box.top)/(innerHeight+box.height)));
  }
  dirty=true;
}
function render(now){
  requestAnimationFrame(render);
  if(!visible||document.hidden||(!dirty&&(quiet.matches||now-frame<33)))return;
  frame=now;dirty=false;
  const t=quiet.matches?0:now/1000;
  x+=(px-x)*.09;y+=(py-y)*.09;
  const size=1+(knob.value-88)*.0016+(quiet.matches?0:Math.sin(fade*Math.PI)*.22)-(mobile.matches?.18:.04)*fade;
  lens.style.transform='translate(-50%,-50%) translate3d('+x*11+'px,'+(y*10+Math.sin(t*1.23)*5)+'px,0) scale('+size+')';
  if(draw)draw(t,fade,quiet.matches?0:x,quiet.matches?0:y);
}
async function init(){
  lens.classList.add('fallback');
  if(root.classList.contains('previewMode'))return;const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});
  if(!gl)return;
  let img=new Image();img.src='dawn.webp';
  const [src]=await Promise.all([fetch('./optics.frag').then(r=>r.text()),img.decode()]);
  const program=gl.createProgram();
  function attach(type,source){
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
  }
  attach(gl.VERTEX_SHADER,'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}');
  attach(gl.FRAGMENT_SHADER,src);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc=name=>gl.getUniformLocation(program,name);
  const pos=gl.getAttribLocation(program,'pos'), res=loc('res'), axis=loc('axis'), clock=loc('t'), night=loc('night');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const tex=gl.TEXTURE_2D;
  gl.bindTexture(tex,gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,a,gl.CLAMP_TO_EDGE);
  for(const a of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(tex,a,gl.LINEAR);
  gl.uniform1i(loc('sky'),0);
  draw=(t,f,u,v)=>{
    const d=Math.min(mobile.matches?720:1024,Math.ceil(lens.offsetWidth*devicePixelRatio));
    if(canvas.width!==d||canvas.height!==d){canvas.width=canvas.height=d;gl.viewport(0,0,d,d);gl.uniform2f(res,d,d)}
    gl.uniform1f(night,f);gl.uniform1f(clock,t);
    gl.uniform3f(axis,.11+.13*Math.sin(t*.67)-v*.55,.53+(88-knob.value)*.006+.16*Math.sin(t*.49)+u*.62+(quiet.matches?-.44:2.68)*f,-.48+.18*Math.sin(t*.37)+.5*f);
    gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
  };
  lens.classList.remove('fallback');dirty=true;
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;lens.classList.add('fallback')});
canvas.addEventListener('webglcontextrestored',()=>init().catch(console.warn));
addEventListener('pointermove',e=>{if(!quiet.matches){px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5}});
for(const name of ['scroll','resize','pageshow'])addEventListener(name,layout,{passive:true});
knob.oninput=layout;quiet.onchange=layout;
layout();requestAnimationFrame(render);init().catch(console.warn);
const menu=$('.menu'),nav=$('nav');
function openNav(on){
  menu.setAttribute('aria-expanded',on);menu.setAttribute('aria-label',on?'메뉴 닫기':'메뉴 열기');
  nav.classList.toggle('show',on);
}
menu.onclick=()=>openNav(!nav.classList.contains('show'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))openNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')openNav(false)});
const choices=all('[data-choice]'),types=choices.map(b=>b.textContent);
let type=0,dateIndex=0,slot='',finished=false,dates=[];
choices.forEach((b,i)=>b.onclick=()=>{
  type=i;choices.forEach(item=>item.setAttribute('aria-expanded',item===b));layout();
});
const modal=$('dialog'),summary=$('#summary'),confirmBtn=$('#confirm');
function list(id,labels,current,select){
  const box=$(id);box.replaceChildren();
  labels.forEach((label,i)=>{
    const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',i===current);
    b.onclick=()=>{for(const el of box.children)el.setAttribute('aria-pressed',el===b);select(i);update()};
    box.append(b);
  });
}
function update(){
  confirmBtn.disabled=!slot;
  summary.textContent=slot?[types[type],dates[dateIndex].text,slot].join(' · '):'방문할 시간을 선택해 주세요.';
}
function times(){
  slot='';const day=dates[dateIndex].day;
  const labels=day===6?['09:30','10:30','11:30','12:30']:['09:30','11:00','14:30','16:00','17:30'];
  if(day===3)labels.push('19:00');
  list('#slots',labels,-1,i=>slot=labels[i]);
}
all('[data-book]').forEach(b=>b.onclick=()=>{
  if(b.dataset.book!=='')type=+b.dataset.book;
  dates=[];dateIndex=0;finished=false;
  const d=new Date(Date.now()+9*3600000);
  while(dates.length<4){
    d.setUTCDate(d.getUTCDate()+1);
    const day=d.getUTCDay(),md=(d.getUTCMonth()+1)+'/'+d.getUTCDate();
    if(day&&!['12/25','1/1','3/1','5/5','6/6','8/15','10/3','10/9'].includes(md))dates.push({text:md+' ('+'일월화수목금토'[day]+')',day});
  }
  list('#types',types,type,i=>type=i);
  list('#dates',dates.map(d=>d.text),0,i=>{dateIndex=i;times()});
  times();update();$('.steps').hidden=false;$('#booking').textContent='진료 예약';
  confirmBtn.textContent='선택한 일정 확인';modal.showModal();modal.scrollTop=0;
});
confirmBtn.onclick=()=>{
  if(finished)return modal.close();
  finished=true;$('.steps').hidden=true;$('#booking').textContent='예약 미리보기';
  confirmBtn.textContent='확인하고 닫기';confirmBtn.focus();
};
modal.addEventListener('click',e=>{if(e.target===modal&&!modal.matches(':hover'))modal.close()});

