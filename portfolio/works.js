const $=s=>document.querySelector(s)
const rack=$('#rack'),deck=$('#deck'),mode=$('#mode'),list=$('#list'),gallery=$('#gallery')
const slides=[...deck.children],N=slides.length
const titles=['루메 성형외과','AFTER SIX English','STILL FORM','POMME','온다안과','스트라타']
const captions=['진료 화보를 돌려 보고, 층별 공간을 둘러보세요.','퇴근 후 영어회화 수업을 듣고 시간표를 골라 보세요.','정원을 보며 필라테스 호흡을 따라 해 보세요.','네일 컬러를 넘겨 보고 마음에 드는 디자인을 저장하세요.','렌즈의 초점을 맞추고 진료 예약을 체험해 보세요.','ESG 준비 상태를 점검하고 상담 요청서를 만들어 보세요.']
const idx=n=>'0'+(n+1),mod=n=>(n+N)%N
let active=0,drag=null,block=false
const buttons=slides.map((el,i)=>{
 const b=document.createElement('button')
 b.ariaLabel=el.ariaLabel+' 보기'
 b.onclick=()=>go(i)
 $('#dots').append(b)
 const row=document.createElement('a')
 row.href=el.href
 row.innerHTML='<span>'+idx(i)+'</span><img alt="" src="'+el.querySelector('img').src+'"><h2>'+titles[i]+'</h2><p>'+captions[i]+'</p>' + $('#open svg').outerHTML
 list.append(row)
 el.ondragstart=e=>e.preventDefault()
 el.onclick=e=>{if(block||i!==active)e.preventDefault();if(!block&&i!==active)go(i);block=false}
 return b
})
function go(i){
 active=mod(i)
 slides.forEach((el,k)=>{
  el.dataset.pos=mod(k-active+2)-2
  el.tabIndex=k===active?0:-1
  buttons[k].setAttribute('aria-current',k===active)
 })
 $('#intro h2').textContent=titles[active];$('#intro p').textContent=captions[active]
 $('#open').href=slides[active].href;$('#num').textContent=idx(active)
 history.replaceState(null,'','#'+slides[active].getAttribute('href').split('/')[0])
}
$('#next').onclick=()=>go(active+1)
$('#prev').onclick=()=>go(active-1)
document.addEventListener('keydown',e=>{
 if(!list.hidden&&e.key==='Escape')mode.click()
 if(gallery.hidden||e.altKey||e.metaKey)return
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();go(active+(e.key==='ArrowRight'?1:-1))}
})
mode.onclick=()=>{
 gallery.hidden=!gallery.hidden;list.hidden=!gallery.hidden
 mode.setAttribute('aria-expanded',gallery.hidden)
 mode.querySelector('span').textContent=gallery.hidden?'표지 보기':'전체 보기'
 mode.querySelector('path').setAttribute('d',gallery.hidden?'M2 3h18v14H2zM7 3v14M15 3v14':'M0 4h3m3 0h16M0 10h3m3 0h16M0 16h3m3 0h16')
}
rack.onpointerdown=e=>{if(e.button===0){drag={x:e.clientX,y:e.clientY};block=false}}
rack.onpointermove=e=>{
 if(!drag)return
 const dx=e.clientX-drag.x
 if(Math.abs(dx)<7||Math.abs(e.clientY-drag.y)>Math.abs(dx))return
 block=true;rack.setPointerCapture(e.pointerId)
 slides[active].style.transition='none'
 deck.style.setProperty('--pull',Math.max(-90,Math.min(90,dx*.53))+'px')
 deck.style.setProperty('--tilt',Math.max(-16,Math.min(16,-dx*.1))+'deg')
}
rack.onpointerup=rack.onpointercancel=e=>{
 if(!drag)return
 const dx=e.clientX-drag.x
 slides[active].style.removeProperty('transition');deck.removeAttribute('style')
 if(block&&Math.abs(dx)>30&&e.type==='pointerup')go(active-Math.sign(dx))
 drag=null;setTimeout(()=>block=false,90)
}
let end=0
rack.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<Math.max(6,Math.abs(e.deltaY)))return;e.preventDefault()
if(Date.now()-end>220)go(active+Math.sign(e.deltaX));end=Date.now()},{passive:false})
go(Math.max(0,slides.findIndex(a=>a.getAttribute('href')===location.hash.slice(1)+'/')))
