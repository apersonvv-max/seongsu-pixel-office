(()=>{
if(!document.querySelector('.poster')) return;
const find=s=>document.querySelector(s);
find('.intro').innerHTML='오늘 있었던 일부터 영어로 말해 봐요.<br>한 반에 최대 6명, 둘씩 짝을 지어요.';
find('.scene').insertAdjacentHTML('beforeend','<div class="sampler"><button id="listen"><span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span>대화 듣기</span></button><button id="practice">이어서 말하기<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 5Q3 3 5 3H19Q21 3 21 5V15Q21 17 19 17H11L5 21V17Q3 17 3 15Z"/><path d="M7 8H17M7 12H13"/></svg></button></div>');
const play=find('#listen'),caption=play.lastElementChild, poster=find('.poster');
const audio=new Audio();
audio.preload='none';
function stop(){audio.pause();caption.textContent='대화 듣기';play.classList.remove('talking')}
audio.addEventListener('ended',stop);
play.onclick=()=>{
 if(!audio.paused){stop();return}
 const index=[...document.querySelectorAll('.progressG i')].findIndex(el=>el.classList.contains('now'));
 audio.src='talk-'+Math.max(0,index)+'.mp3';caption.textContent='멈추기';play.classList.add('talking');
 audio.play().catch(e=>{if(e.name!=='AbortError'){stop();caption.textContent='다시 듣기'}});
};
poster.addEventListener('click',stop);
document.querySelector('.choices').addEventListener('click',stop);
window.addEventListener('pagehide',stop);
find('#practice').onclick=()=>{find('#class').scrollIntoView();find('.optionsG button').focus({preventScroll:true})};
const rows=[...document.querySelectorAll('.lesson dl>div')],circles=[...document.querySelectorAll('.clockG circle')],labels=document.querySelectorAll('.clockG text');
rows.forEach((r,i)=>{
 r.tabIndex=0;r.setAttribute('role','button');r.setAttribute('aria-pressed',i===1);
 r.onclick=()=>{
  rows.forEach((z,j)=>z.setAttribute('aria-pressed',i===j));
  circles.forEach((c,j)=>c.style.opacity=i===j?1:.34);
  labels[0].textContent=[10,40,20][i]+' min';labels[1].textContent=['표현 익히기','짝 대화','다시 말하기'][i];
 };
 r.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();r.click()}};
});
find('#sixMore-h1').innerHTML='회사에서 자주 쓰는<br>영어 표현 네 가지';
find('.sixMore-sub').textContent='회의 중에 의견을 보태거나 퇴근 전에 약속을 바꿀 때, 어떻게 말하면 좋을까요?';
})();
