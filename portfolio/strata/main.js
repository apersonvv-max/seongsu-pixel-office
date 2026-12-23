const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const menu=$('#menu'),header=$('header');
function openNav(on){
 header.classList.toggle('expanded',on);menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?'메뉴 닫기':'메뉴 열기');
}
menu.onclick=()=>openNav(!header.classList.contains('expanded'));
header.querySelectorAll('a').forEach(a=>a.onclick=()=>openNav(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){openNav(false);menu.focus()}});
document.addEventListener('click',e=>{if(header.classList.contains('expanded')&&!header.contains(e.target))openNav(false)});
function stick(){header.classList.toggle('solid',scrollY>50)}
stick();window.addEventListener('scroll',stick,{passive:true});
if($('#catalog')){
const data=JSON.parse($('#catalog').textContent),scenes=all('.scene'),tabs=all('.tab'),play=$('#play'),pref=matchMedia('(prefers-reduced-motion:reduce)'),panels=all('#services details');
const pauseIcon=play.innerHTML,startIcon='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4L20 12 7 20Z"/></svg>';
let idx=0,running=!pref.matches,visible=true,timer,firstX,firstY;
function loop(){
 clearTimeout(timer);
 const active=running&&!document.hidden&&visible;
 $('.hero').classList.toggle('running',active);
 play.setAttribute('aria-label',running?'자동 전환 멈추기':'자동 전환 시작');

 play.innerHTML=running?pauseIcon:startIcon;
 if(active)timer=setTimeout(()=>show(idx+1,false),9500)
}
function show(n,manual=true){
 if(manual)running=false;
 idx=(n+tabs.length)%tabs.length;
 scenes.forEach((s,i)=>{s.classList.toggle('on',i===idx);tabs[i].setAttribute('aria-pressed',String(i===idx))});
 $('#explore').setAttribute('aria-label','컨설팅 분야 보기, '+data[idx].label);
 loop()
}
play.onclick=()=>{running=!running;loop()};
$('#next').onclick=()=>show(idx+1);$('#prev').onclick=()=>show(idx-1);
tabs.forEach((t,i)=>t.onclick=()=>show(i));
$('#explore').onclick=()=>{panels[idx].open=true;running=false;loop()};
$('.hero').addEventListener('touchstart',e=>{firstX=e.touches[0].clientX;firstY=e.touches[0].clientY},{passive:true});
$('.hero').addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-firstX,dy=e.changedTouches[0].clientY-firstY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)show(idx-Math.sign(dx))},{passive:true});
document.addEventListener('visibilitychange',loop);
pref.addEventListener('change',e=>{if(e.matches){running=false;loop()}});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;loop()}).observe($('.hero'));show(0,false);
const photo=$('#detail-photo');
panels.forEach((p,i)=>p.ontoggle=()=>{if(!p.open)return;photo.src='./'+data[i].img+'.webp';photo.alt=['산등성이의 풍력 발전기','컨테이너선과 항만 크레인','나무가 자라는 건물 테라스'][i];if(!pref.matches)photo.animate([{opacity:.35,transform:'scale(1.05)'},{opacity:1,transform:'none'}],{duration:500})});
const form=$('#brief'),dialog=$('dialog'),stored=data.map(()=>new Set()),result=$('#result');
function select(i){
 if(i<0)i=0;form.elements.field.value=i;
 $('#docs div').replaceChildren(...data[i].docs.map((str,j)=>{
 let l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=stored[i].has(str);c.onchange=()=>c.checked?stored[i].add(str):stored[i].delete(str);l.append(c,str);return l
 }));
}
select(data.findIndex(x=>x.path===new URLSearchParams(location.search).get('field')));
form.addEventListener('change',e=>{if(e.target.name==='field')select(+e.target.value)});
all('[data-choice]').forEach(a=>a.onclick=()=>select(+a.dataset.choice));
form.onsubmit=e=>{
 e.preventDefault();let i=+form.elements.field.value,x=data[i],has=[...stored[i]],missing=x.docs.filter(s=>!stored[i].has(s));
 result.textContent=[x.label+' 관련 상담을 요청합니다.','제출 기한　'+form.elements.due.value,'','보유한 자료',has.join(', ')||'아직 확인한 자료가 없습니다.','','추가로 확인할 자료',missing.join(', ')||'선택한 기초 자료의 기간과 범위를 확인해 주세요.','','필요한 결과물',x.output,'','작업 범위와 소요 기간, 견적을 안내해 주세요.'].join('\n');
 if($('#save').href)URL.revokeObjectURL($('#save').href);$('#save').href=URL.createObjectURL(new Blob([result.textContent],{type:'text/plain;charset=utf-8'}));$('dialog [role=status]').textContent='';dialog.showModal()
};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()};
$('#copy').onclick=async()=>{let status=$('dialog [role=status]');try{await navigator.clipboard.writeText(result.textContent);status.textContent='요청서를 복사했습니다.'}catch{let range=document.createRange();range.selectNodeContents(result);getSelection().removeAllRanges();getSelection().addRange(range);status.textContent='선택한 내용을 복사하거나 파일로 저장하세요.'}};
}
