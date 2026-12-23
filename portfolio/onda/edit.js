(()=>{
const $=s=>document.querySelector(s);
const title=$('.title'), focus=$('#focus'), field=$('.focus'),lens=$('.glass');
const ticks=Array.from({length:120},(_,i)=>'<path transform="rotate('+i*3+')" stroke-width="'+(i%10?1:2)+'" d="M0 -193v'+(i%10?4:11)+'"/>').join('');
lens.insertAdjacentHTML('beforeend','<svg viewBox="-200 -200 400 400" class="irisScale" aria-hidden="true"><g fill="none" stroke="currentColor">'+ticks+'<circle r="174" stroke-width=".55" opacity=".48"/><g class="pointer"><path d="M-4 -198H4L0 -190Z" fill="currentColor"/></g></g></svg>');
field.insertAdjacentHTML('beforeend','<output for="focus" aria-live="off"></output>');
const scale=$('.pointer'),out=$('output');
function update(){
 const val=Number(focus.value);
 out.textContent=val+'%';
 scale.setAttribute('transform','rotate('+(val*2.8-140)+')');
 field.style.setProperty('--fill',val+'%');
 lens.style.setProperty('--tilt',(val-88)*.62+'deg');
 focus.setAttribute('aria-valuetext','배경 선명도 '+val+'%');
}
focus.addEventListener('input',update);update();
$('.title .en').textContent='성수동  ·  온다안과';
$('.title .white').textContent='진료 분야 보기';
$('.focus label').textContent='배경 초점';
const first=$('#first ol'),cards=Array.from(first.querySelectorAll('.optics'));
for(let [i,el] of cards.entries()){
 const paths=i===0?'<ellipse rx="82" ry="72"/><ellipse rx="71" ry="63"/><path d="M-114 0H-48M114 0H48M0 -92V-52M0 92V52"/>':i===1?'<path d="M-150 -51L-21 -18L150 -51M-150 0H150M-150 51L-21 18L150 51"/><ellipse rx="21" ry="86"/><ellipse cx="64" rx="21" ry="86"/>':'<path d="M-102 0q102 -125 204 0q-102 125 -204 0Z"/><circle r="53"/><circle r="26"/>';
 el.insertAdjacentHTML('beforeend','<svg viewBox="-160 -100 320 200" stroke="currentColor" stroke-width=".8" fill="none" aria-hidden="true">'+paths+'</svg>');
 el.onpointermove=e=>{if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const b=el.getBoundingClientRect();el.style.setProperty('--v',Math.max(0,Math.min(1,(e.clientX-b.x)/b.width)))};
}
})();
