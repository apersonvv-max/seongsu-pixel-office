const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const nav=$('#nav'),hamb=$('.hamb');
function menu(open){
  nav.classList.toggle('show',open);
  hamb.setAttribute('aria-expanded',open);
  hamb.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
}
hamb.onclick=()=>menu(!nav.classList.contains('show'));
document.addEventListener('click',e=>{if(!hamb.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){menu(false);hamb.focus()}});
$('.versions a[href="?v='+ (view==='h'?'h':document.documentElement.dataset.variant) +'"]').setAttribute('aria-current','page');
const examples=[
 ['How was your day?','오늘 하루 어땠어요?','Busy. I had three meetings in a row.','바빴어요. 회의가 세 개나 연달아 있었거든요.','‘Busy.’에 구체적인 이유를 한 문장 붙여 보세요. 연달아 일어난 일에는 ‘in a row’를 쓸 수 있어요.'],
 ['What do you think?','어떻게 생각하세요?','Could we try it for a week first?','일단 일주일만 해 보면 어떨까요?','‘Could we’로 시작하면 함께 해 볼 일을 부드럽게 제안할 수 있어요. 기간을 바꿔서 다시 말해 보세요.'],
 ['Are you free for lunch?','점심 같이할 시간 있어요?','Sure. How about half past twelve?','좋아요. 열두 시 반은 어때요?','‘How about’ 뒤에 시간이나 장소를 넣으면 구체적인 약속을 잡을 수 있어요.']
];
function pressed(group,index){all(group).forEach((el,i)=>el.setAttribute('aria-pressed',i===index))}
function showTip(flag){$('.tip').setAttribute('aria-expanded',flag);$('#lessonTip').hidden=!flag;$('.tip').textContent='선생님 피드백 '+(flag?'닫기':'보기')}
$('.tip').onclick=()=>showTip($('#lessonTip').hidden);
all('.choices button').forEach((btn,i)=>btn.onclick=()=>{
  pressed('.choices button',i);
  all('#exchange > *').forEach((el,n)=>el.textContent=examples[i][n]);
  $('#lessonTip').textContent=examples[i][4];showTip(false)
});
let level=null,mode=null,stage='choose',opener;
const levels=['입문반 · 월·수','실전반 · 화·목','반을 모르겠어요'],modes=['온라인 테스트','학원 방문 테스트'];
const advice=['입문반에서 일상에 쓰는 짧은 문장부터 연습해 보세요.','실전반에서 의견을 말하고 그 이유를 설명하는 연습을 해 보세요.','무료 레벨테스트로 어느 반이 맞을지 알아보세요.'];
function choose(n){
  level=n;pressed('.pick',n);
  all('.pick').forEach((btn,i)=>{btn.textContent=i===n?'선택됨':'선택';btn.closest('tr').classList.toggle('chosen',i===n)});
  $('#scheduleBtn').textContent=(n===0?'입문반 ':n===1?'실전반 ':'')+'무료 레벨테스트 신청';
}
function suggest(n){
  choose(n);pressed('.levelBtns button',n);
  $('#advice').hidden=n===null;
  $('#advice').innerHTML=n===null?'':advice[n]+'<a href="#schedule">시간표와 수강료 보기</a>';
}
all('.levelBtns button').forEach((btn,i)=>btn.onclick=()=>suggest(i));
all('[data-level]').forEach(btn=>btn.addEventListener('click',()=>choose(+btn.dataset.level)));
const dialog=$('dialog'),steps=$('#steps'),title=$('#modalTitle');
const notice='<p class="notice">가상 브랜드로 제작한 포트폴리오입니다. 실제 신청은 접수되지 않습니다.</p>';
function options(list,name,value,label){
 return '<fieldset><legend>'+label+'</legend>'+list.map((t,i)=>'<label class="option"><input type="radio" name="'+name+'" value="'+i+'" '+(i===value?'checked':'')+'>'+t+'</label>').join('')+'<p hidden role="alert" id="err-'+name+'" class="error">'+label+'을 선택해 주세요.</p></fieldset>'
}
function display(next){
 stage=next;
 if(next==='choose'){
   title.textContent='무료 레벨테스트 신청';
   steps.innerHTML='<p>연락처 입력 없이 신청 과정을 체험해 보세요.</p>'+options(levels,'level',level,'희망 반')+options(modes,'mode',mode,'테스트 방식')+'<div class="mrow"><button class="btn" data-action="review">선택 내용 확인</button></div>'+notice;
 }else if(next==='review'){
   title.textContent='선택한 내용을 확인해 주세요';
   steps.innerHTML='<div class="review"><b>'+levels[level]+'</b>'+(level!==2?'<br>저녁 7시 30분 – 8시 40분<br>4주 8회 · 24만원':'')+'<br>'+modes[mode]+' · 무료</div><p>신청을 시연하는 화면입니다. 실제로 접수되거나 결제되지 않아요.</p><div class="mrow"><button class="back" data-action="choose">다시 선택</button><button class="btn" data-action="done">신청 체험 완료</button></div>';
 }else{
   title.textContent='신청 체험을 마쳤어요';
   steps.innerHTML='<p>실제 레벨테스트는 신청되지 않았어요. 입력한 정보는 전송하거나 저장하지 않습니다.</p><div class="mrow"><button class="btn" data-action="close">닫기</button></div>';
 }
 dialog.scrollTop=0;title.focus({preventScroll:true});
}
all('[data-open]').forEach(btn=>btn.addEventListener('click',()=>{
 if(dialog.open)return;
 opener=btn;dialog.showModal();display('choose')
}));
function closeModal(){
 if(stage==='done'){mode=null;choose(null)}
 dialog.close();opener?.focus({preventScroll:true})
}
$('.close').onclick=closeModal;
dialog.oncancel=e=>{e.preventDefault();closeModal()};
dialog.onclick=e=>{if(e.target===dialog)closeModal()};
steps.onchange=e=>{
 if(e.target.name==='level')choose(+e.target.value);
 else mode=+e.target.value;
 $('#err-'+e.target.name).hidden=true;
};
let changedAt=-1000;
steps.onclick=e=>{
 const action=e.target.dataset.action;
 if(!action)return;
 if(action==='review'){
  $('#err-level').hidden=level!==null;$('#err-mode').hidden=mode!==null;
  if(level===null||mode===null){$('input[name="'+(level===null?'level':'mode')+'"]').focus();return}
  changedAt=performance.now();
 }
 if(action==='done'&&performance.now()-changedAt<350)return;
 if(action==='close')closeModal();else display(action);
};
const floating=$('#floating');
function updateBar(){
 let vh=window.innerHeight;
 floating.hidden=$('#heroBtn').getBoundingClientRect().bottom>0 ||
 ['.schedule-actions','.end'].some(sel=>{const box=$(sel).getBoundingClientRect();return box.top<vh && box.bottom>0})||$('footer').getBoundingClientRect().top<vh
}
window.addEventListener('scroll',updateBar,{passive:true});window.addEventListener('resize',updateBar);updateBar();
