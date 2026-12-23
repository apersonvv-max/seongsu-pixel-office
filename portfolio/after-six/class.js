if(['b2','d','e','f'].includes(view)){
 const scene=$('.scene');
 scene.classList.add('fresh');
 const head=$('.lead h1');
 head.innerHTML='퇴근 후 7시 30분,<br><span>직장인 영어회화</span>';
 $('.intro').innerHTML='오늘 있었던 일을 영어로 말해 보세요.<br>한 반 최대 6명, 둘씩 짝지어 대화해요.';
 $('.b-extra').textContent='입문반 월·수　 /　 실전반 화·목';
 const lesson=$('.lesson');
 lesson.insertAdjacentHTML('afterbegin','<div class="duration"><div class="dial" role="img" aria-label="70분 중 표현 익히기 10분, 짝 대화 40분, 피드백 20분"><div>짝 대화<b>40분</b></div></div></div>');
 if(view==='d'){
   scene.innerHTML='<section id="try" aria-label="영어회화 미리 체험하기"></section>';
   const sessions=[
    ['퇴근길','How was your day?','오늘 하루 어땠어요?',[
      ['I was so busy.','자연스러워요.','“I had three meetings in a row.”를 덧붙이면 왜 바빴는지까지 전할 수 있어요.'],
      ['I was so busy day.','I had a busy day.','내가 바빴다면 “I was busy.”로, 하루가 바빴다면 “I had a busy day.”로 말해요.']]],
    ['회의 중','What do you think?','어떻게 생각하세요?',[
      ['I agree to you.','I agree with you.','상대의 의견에 동의할 때는 “with”를 써요. “I agree with you on that.”도 좋아요.'],
      ['I agree with you.','자연스러워요.','“Especially about the timing.”을 붙여 보세요. 특히 시점에 동의한다는 뜻이에요.']]],
    ['점심 약속','Are you free for lunch?','점심 같이할 시간 있어요?',[
      ['How about 12:30?','자연스러워요.','“Sure. How about half past twelve?”라고 하면 좋다는 대답과 시간 제안을 함께 할 수 있어요.'],
      ['How about at 12:30?','How about 12:30?','시간을 제안할 때는 “How about” 뒤에 시간을 바로 붙이면 더 간결해요.']]]
   ];
   const board=$('#try');
   function render(index,answer,focus){
    const [situation,q,meaning,answers]=sessions[index],choice=answers[answer];
    board.innerHTML='<div class="trialtop"><span><svg viewBox="0 0 32 24" width="30" height="22" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none" aria-hidden="true"><path d="M2 10v4m7-8v12m7-16v20m7-15v10m7-7v4"/></svg>'+situation+' 영어 한마디</span><span>'+(index+1)+' / 3</span></div>'+
      '<div class="question"><h2 lang="en" tabindex="-1">'+q+'</h2><p>'+meaning+'</p></div>'+
      (choice?'<div class="answer" aria-live="polite"><div class="said" lang="en">'+choice[0]+'</div><h3 tabindex="-1">'+choice[1]+'</h3><p>'+choice[2]+'</p></div><div class="nextrow"><button data-retry>다시 고르기</button><button data-next>'+(index===2?'처음부터 연습하기':'다음 대화')+'</button></div>':
      '<div class="answers"><p>답을 고르면 선생님의 피드백을 볼 수 있어요.</p>'+answers.map((a,i)=>'<button data-reply="'+i+'" lang="en"><span>'+(i?'B':'A')+'</span>'+a[0]+'</button>').join('')+'</div>');
    board.querySelectorAll('[data-reply]').forEach(b=>b.onclick=()=>render(index,Number(b.dataset.reply),true));
    if(choice){
      board.querySelector('[data-retry]').onclick=()=>render(index,null,true);
      board.querySelector('[data-next]').onclick=()=>render((index+1)%sessions.length,null,true)
    }
    if(focus)board.querySelector(choice?'h3':'h2').focus({preventScroll:true});
   }
   render(0,null,false);
   $('#class').remove();lesson.id='class';
   $('.intro').innerHTML='첫마디가 막히면 짧은 대화부터 연습해 보세요.<br>한 반 최대 6명, 둘씩 짝지어 말해요.';
 }
}
