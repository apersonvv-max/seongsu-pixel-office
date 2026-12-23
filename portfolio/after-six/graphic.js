if(view==='e'){
  $('.scene').innerHTML='<img src="talk-print.webp" fetchpriority="high" width="1254" height="1254" alt="파란 바탕에 겹친 두 말풍선. How was your day? 오늘 하루 어땠어요? Pretty good! 꽤 좋았어요!">';
}
if(view==='f'){
  const stage=$('.scene'),blue='#163ed1',yellow='#ffea42';
  const lines=[
    ['How was','your day?','Pretty good!','오늘 하루 어땠어요? 꽤 좋았어요!'],
    ['Long day','at work?','You bet!','오늘 일하느라 힘들었죠? 말도 마세요!'],
    ['Coffee','tomorrow?','Count me in!','내일 커피 한잔할까요? 저도 갈게요!']
  ];
  const relief=(path,fill,dx)=>Array.from({length:13},(_,i)=>{
    const offset=12-i;
    return '<use href="#'+path+'" transform="translate('+(offset*dx)+' '+(offset*2.55)+')" stroke="'+blue+'" stroke-width="'+(i===12?4:1.33)+'" fill="'+(offset?'white':fill)+'"/>';
  }).join('');
  stage.innerHTML=`<button class="speech" type="button" aria-label="다음 대화 보기" aria-describedby="spoken">
  <svg viewBox="0 0 680 550" aria-hidden="true" stroke-linejoin="round" text-anchor="middle">
    <defs>
      <path id="ask" d="M115 0H338Q453 0 453 115T338 230H156L63 276L80 226Q0 210 0 115Q0 0 115 0Z"/>
      <path id="reply" d="M88 0H368Q456 0 456 87Q456 163 382 171L405 220L311 174H88Q0 174 0 87T88 0Z"/>
      <path id="glint" d="M0 -50C4 -11 10 -5 44 0C10 4 4 11 0 50C-4 11 -10 4 -44 0C-10 -5 -4 -11 0 -50Z"/>
    </defs>
    <g stroke="${blue}" fill="none" stroke-width="2">
      <path d="M91 243C-27 280 1 463 179 418M484 141C610 89 704 231 589 327" stroke-dasharray="6 7"/>
      <use href="#glint" transform="translate(575 96) rotate(10)" fill="${yellow}" stroke-width="3"/>
      <use href="#glint" transform="translate(624 149) scale(.35)" fill="${blue}"/>
      <use href="#glint" transform="translate(95 461) rotate(-10) scale(.65)" fill="${blue}"/>
    </g>
    <g class="turn"><g transform="translate(32 78) rotate(-8)">
      ${relief('ask', '#fff',1.15)}
      <text x="225" y="99" fill="${blue}"></text><text x="225" y="172" fill="${blue}"></text>
    </g></g>
    <g class="turn"><g transform="translate(197 264) rotate(6)">
      ${relief('reply',blue,-1.2)}
      <text x="225" y="109" fill="white" style="font-size:64px"></text>
    </g></g>
  </svg>
  <span class="cycle"><i></i>다음 대화 보기<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6"/></svg></span></button><span class="narration" id="spoken" aria-live="polite"></span>`;
  const art=$('.speech'), groups=all('.turn'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0;
  function displayLine(){
    all('.speech text').forEach((t,i)=>t.textContent=lines[index][i]);
    $('.cycle i').textContent='0'+(index+1)+' / 03';
    $('#spoken').textContent=lines[index].join(' ');
  }
  displayLine();
  art.onclick=()=>{
    index=(index+1)%lines.length;
    displayLine();
    if(!reduced.matches) groups.forEach((el,i)=>el.firstChild.animate([{opacity:.35},{opacity:1}],{duration:240,delay:i*80,fill:'backwards'}));
  };
  art.onpointermove=e=>{
    if(reduced.matches||e.pointerType!=='mouse')return;
    const r=art.getBoundingClientRect();
    groups.forEach((el,i)=>{
      const d=i?-19:19;
      el.style.transform='translate('+d*((e.clientX-r.x)/r.width-.5)+'px,'+d*((e.clientY-r.y)/r.height-.5)+'px)';
    });
  };
  art.onpointerleave=()=>groups.forEach(el=>el.style.transform='');
}
