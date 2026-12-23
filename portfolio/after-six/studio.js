if(view==='g'||view==='h'){
  const conversations=[
    {title:'퇴근 후',q:['How was','your day?'],a:['Pretty','good!'],kr:'오늘 하루 어땠어요?',brief:'꽤 좋았어요!', lines:[
      ['오늘은 칼퇴했어요.','I left work <mark>on time</mark> today.','on time은 정해진 시간에 딱 맞췄다는 뜻이에요. 오늘 일찍 퇴근했다면 “I left work early today.”라고 해요.'],
      ['발표를 잘 마쳤어요.','My presentation <mark>went well</mark>.','발표나 회의가 잘 끝났을 때는 went well을 써요. 주어만 바꿔서 “The meeting went well.”이라고 해 보세요.']
    ]},
    {title:'회의 중',q:['Any new','ideas?'],a:['Just','one!'],kr:'새로운 아이디어 있어요?',brief:'하나 있어요!',lines:[
      ['일주일만 먼저 해 볼까요?','<mark>Could we</mark> try it for a week first?','Could we로 시작하면 함께 해 볼 일을 부드럽게 제안할 수 있어요. 기간을 이틀로 바꾸면 for two days예요.'],
      ['고객에게 직접 물어보죠.','<mark>Let’s ask</mark> our customers directly.','Let’s 뒤에는 동사원형을 붙여요. 직접 전화해 보자고 하려면 “Let’s call them.”도 좋아요.']
    ]},
    {title:'점심 약속',q:['Lunch','today?'],a:['Sounds','great!'],kr:'오늘 같이 점심 먹을까요?',brief:'좋아요!',lines:[
      ['열두 시 반은 어때요?','<mark>How about</mark> twelve thirty?','시간을 제안할 때는 How about 뒤에 시간만 넣어도 돼요. 한 시로 바꿔 “How about one?”이라고 해 보세요.'],
      ['로비에서 만나요.','Let’s meet <mark>in the lobby</mark>.','로비 안에서 만나면 in the lobby, 건물 입구에서 만나면 at the entrance라고 해요.']
    ]}
  ];
  const scene=$('.scene');
  $('.lead h1').innerHTML='퇴근 후 <span>7시 30분<svg viewBox="0 0 300 22" aria-hidden="true"><path fill="#ffed38" d="M1 15Q112 -4 288 6L300 12Q117 10 6 22ZM39 12Q112 1 200 2L206 5Q131 5 28 18Z"/></svg></span><br>직장인 영어회화';
  $('.intro').innerHTML='오늘 있었던 일을 영어로 말해 보세요.<br>한 반 최대 6명, 둘씩 짝지어 대화해요.';
  $('.timetable').textContent='시간표 보기';
  $('.topbar nav a').textContent='수업 체험';
  scene.innerHTML=`<button type="button" class="poster" aria-label="다음 대화 보기" aria-describedby="spoken">
    <svg class="print" viewBox="0 0 650 535" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <g class="askG"><g transform="rotate(-10 242 164)">
        <path fill="#fffdf3" d="M35 240Q2 214 12 134Q21 36 183 30L335 33Q473 27 475 148Q481 257 318 262L133 259L-3 312L41 244Z"/>
        <g class="sayG" text-anchor="middle" fill="#103acc">
          <path class="typeLine"/>
          <path class="typeLine"/>
        </g>
      </g></g>
      <g class="answerG"><g transform="rotate(-8 384 354)">
        <path fill="#ffec29" d="M126 343C133 244 254 214 395 214C549 214 635 260 633 346C631 408 581 443 533 461L576 536L449 478C302 495 115 450 126 343Z"/>
        <g class="handG" text-anchor="middle" fill="#103acc">
          <path class="typeLine"/>
          <path class="typeLine"/>
        </g>
      </g></g>
      <g class="sunG" fill="#ffec29" transform="translate(557 109) rotate(12)">
        <path d="M-13 -78L15 -76L10 -22L60 -51L74 -22L23 0L75 25L60 50L10 23L14 77L-16 77L-12 22L-59 52L-75 25L-26 1L-73 -21L-58 -50L-10 -20Z"/>
      </g>
      <path stroke="#fffdf3" stroke-width="12" d="M38 395L88 389M49 350L92 367M86 320L109 347"/>
      <path fill="none" stroke="#fffdf3" stroke-width="7" stroke-linecap="round" d="M12 469C60 525 163 424 122 419C82 415 54 554 214 481"/>
    </svg>
    <span class="paging"><span class="progressG" aria-hidden="true"><i></i><i></i><i></i></span>다음 대화 보기<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" aria-hidden="true"><path d="M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6"/></svg></span>
  </button><span class="narration" id="spoken" aria-live="polite"></span>`;
  const example=$('.example'), demo=$('.demo');
  example.firstElementChild.innerHTML='<h2>짧은 대답에<br><span>한 문장 더.</span></h2><p>어떤 말을 덧붙이고 싶으세요?<br>우리말을 고르면 영어로 이어져요.</p>';
  demo.innerHTML=`<div class="choices" role="group" aria-label="대화 상황">${conversations.map(c=>'<button>'+c.title+'</button>').join('')}</div>
    <div class="scriptG"><div><b lang="en"></b><small></small></div><div><b lang="en"></b><small></small></div></div>
    <div class="optionsG" role="group" aria-label="이어서 말할 문장"><button></button><button></button></div>
    <div class="solutionG" aria-live="polite"></div>`;
  let current=0,answer=-1;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function reveal(n){
    answer=n;
    pressed('.optionsG button',n);
    const line=conversations[current].lines[n];
    $('.solutionG').innerHTML=line?'<p lang="en">'+line[1]+'</p><p>'+line[2]+'</p>':'';
  }
  function paint(which,animate){
    current=which;
    const c=conversations[which],q=c.q.join(' '),a=c.a.join(' ');
    all('.print .typeLine').forEach((path,i)=>{
      const line=[...c.q,...c.a][i];
      path.setAttribute('d',posterOutlines[line]);
    });
    all('.progressG i').forEach((e,i)=>e.classList.toggle('now',i===which));
    $('#spoken').textContent=c.title+' '+q+' '+c.kr+' '+a+' '+c.brief;
    pressed('.choices button',which);
    all('.scriptG b, .scriptG small').forEach((t,i)=>t.textContent=[q,c.kr,a,c.brief][i]);
    all('.optionsG button').forEach((el,i)=>el.textContent=c.lines[i][0]);
    reveal(-1);
    if(!motion.matches&&animate) all('.askG,.answerG').forEach((el,i)=>{
      el.getAnimations().forEach(a=>a.cancel());
      el.animate([{opacity:0},{opacity:1}],{duration:205,delay:i*65,easing:'ease-out',fill:'backwards'});
    });
  }
  $('.poster').onclick=()=>paint((current+1)%conversations.length,true);
  $('.poster').onpointermove=e=>{
    if(e.pointerType!=='mouse'||motion.matches)return;
    const r=e.currentTarget.getBoundingClientRect();
    all('.askG,.answerG').forEach((el,i)=>{
      const d=i?-13:13;
      el.style.translate=Math.round(d*((e.clientX-r.x)/r.width-.5))+'px '+Math.round(d*((e.clientY-r.y)/r.height-.5))+'px';
    });
  };
  $('.poster').onpointerleave=()=>all('.askG,.answerG').forEach(el=>el.style.translate='');
  all('.choices button').forEach((el,i)=>el.onclick=()=>{if(i!==current)paint(i,false)});
  all('.optionsG button').forEach((el,i)=>el.onclick=()=>reveal(i===answer?-1:i));
  paint(0,false);
  const lesson=$('.lesson');
  lesson.querySelector('h2').innerHTML='70분 수업 중<br>40분은 짝과 대화해요.';
  const pieces=[[0,10,'#fffdf3'],[10,50,'#ffec29'],[50,70,'#87acff']];
  lesson.insertAdjacentHTML('afterbegin',`<div class="clockG"><svg aria-hidden="true" viewBox="0 0 490 430">
    <g transform="translate(245 215) rotate(-90)">
      ${pieces.map(([s,e,color])=>'<circle r="160" pathLength="70" fill="none" stroke="'+color+'" stroke-width="59" stroke-dasharray="'+(e-s-.28)+' 70" stroke-dashoffset="'+(-s)+'"/>').join('')}
      ${Array.from({length:70},(_,i)=>'<path d="M'+(i%5?179:166)+' 0H190" stroke="#103acc" stroke-width="'+(i%5?1.7:3.2)+'" transform="rotate('+i*360/70+')"/>').join('')}
    </g>
    <g fill="#fffdf3" text-anchor="middle"><text x="245" y="199" style="font:normal 78px StudioPen">40 min</text>
    <text x="245" y="252" style="font:700 30px A1, Six">짝 대화</text></g>
    <path d="M96 30L119 54M63 57L95 74M48 94L79 100" stroke="#ffec29" stroke-width="9"/>
    </svg></div>`);
  $('.levels h2').textContent='어느 반이 맞을까요?';
  $('#schedule caption').textContent='반을 선택하면 신청 화면에 반영돼요.';
  $('.end h2').textContent='오늘 하루, 영어로 말해 볼까요?';
  $('.versions span').textContent='시안 비교';
  updateBar();
}
