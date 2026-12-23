(()=>{
const node=s=>document.querySelector(s),fees=node('.fees'),choose=node('.choose');
fees.innerHTML='<button data-kind="private" aria-pressed="true">개인 1:1<b>50,000원</b></button><button data-kind="group" aria-pressed="false">소그룹 · 1인<b>25,000원</b></button>';
fees.setAttribute('role','group');fees.setAttribute('aria-label','첫 수업 유형');
function display(kind){
 [...fees.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
 choose.textContent=(kind==='group'?'소그룹':'개인')+' 체험 예약';
}
fees.querySelectorAll('button').forEach(b=>b.onclick=()=>node('[data-class-id='+b.dataset.kind+']').click());
document.querySelectorAll('.class-option').forEach(b=>b.addEventListener('click',()=>display(b.dataset.classId)));
display('private');
const button=node('#breathe'),guide=node('#guide');
const petals=Array.from({length:12},(_,i)=>'<ellipse cx="0" cy="-24" rx="44" ry="67" transform="rotate('+30*i+')"/>').join('');
button.insertAdjacentHTML('beforeend','<svg viewBox="-100 -100 200 200" fill="none" stroke="white" stroke-width=".55" opacity=".73" aria-hidden="true">'+petals+'</svg>');
button.insertAdjacentHTML('afterend','<p class="count"></p>');
const count=node('.count');let id;
function update(){
 clearInterval(id);
 let seconds=guide.textContent.includes('들이쉬')?4:guide.textContent.includes('내쉬')?5:0;
 if(!seconds){count.textContent='4초 들숨  ·  5초 날숨';return}
 count.textContent=seconds+'초';
 id=setInterval(()=>{if(--seconds>0)count.textContent=seconds+'초';else clearInterval(id)},1000)
}
new MutationObserver(update).observe(guide,{childList:true});update();
})();
