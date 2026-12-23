const $=selector=>document.querySelector(selector)
const projects=[...document.querySelectorAll('.project')], dialog=$('dialog'), stage=$('#stage')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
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
 if(!document.body.classList.contains("index")) select(current)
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
dialog.onclose=()=>{clearPreview();window.restartArt?.()}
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

const reel=[...document.querySelectorAll('.reel button')],walls=[...document.querySelectorAll('#walls img')]
let active=0, touch=null, lastWheel=-1000
function select(index){
 const next=(index+projects.length)%projects.length
 if(next===active)return
 active=next
 document.body.dataset.work=String(active)
 reel.forEach((el,i)=>{el.setAttribute('aria-pressed',String(i===active));walls[i].classList.toggle('live',active===i)})
 const d=reel[active].dataset
 $('h1').textContent=d.label
 $('.copy b').textContent=d.cat
 $('.copy span').textContent=d.desc
 $('#open').href=projects[active].href
 $('#count').textContent='0'+(active+1)
 window.changeArt?.(active)
 if(!reduced.matches){
  const ease={duration:760,easing:'cubic-bezier(.18,.78,.15,1)'}
  $('.copy h1').animate([{transform:'translateY(32px)',clipPath:'inset(0 0 100% 0)',opacity:0},{transform:'none',clipPath:'inset(-20%)',opacity:1}],ease)
  $('.copy p').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],ease)
  $('#art').animate([{opacity:0,transform:'scale(.66) rotate(-16deg)'},{opacity:1,transform:'scale(1) rotate(0)'}],ease)
 }
}
function archive(on){
 document.body.classList.toggle('index',on)
 $('#all').setAttribute('aria-expanded',String(on))
 $('#all span').textContent=on?'돌아가기':'전체 작업'
 $('#show').hidden=on;$('#archive').hidden=!on
 if(!on)window.restartArt?.()
 window.scrollTo(0,0)
}
$('#all').onclick=()=>archive($('#archive').hidden)
$('#prev').onclick=()=>select(active-1)
$('#forward').onclick=()=>select(active+1)
reel.forEach((b,i)=>b.onclick=()=>select(i))
$('#open').onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!dialog.showModal)return
 e.preventDefault();openSite(active)
}
$('#show').addEventListener('wheel',e=>{
 if(e.ctrlKey||dialog.open)return
 const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
 if(Math.abs(delta)<18||performance.now()-lastWheel<780)return
 lastWheel=performance.now()
 select(active+Math.sign(delta))
},{passive:true})
$('#show').addEventListener('touchstart',e=>{touch=e.target.closest('canvas')?null:e.touches[0]},{passive:true})
$('#show').addEventListener('touchend',e=>{
 if(!touch)return
 const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))select(active+Math.sign(dx))
 touch=null
},{passive:true})
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(!$('#archive').hidden){if(e.key==='Escape')archive(false);return}
 if(e.target.id==='art')return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')select(active+(e.key==='ArrowRight'?1:-1))
})
const deep=projects.findIndex(a=>a.dataset.slug===location.hash.slice(1))
if(deep!==-1&&dialog.showModal)openSite(deep)
