(()=>{
const ga=(event,props={})=>(window.dataLayer??=[]).push({event,...props})
window.dataLayer??=[]
const q=new URLSearchParams(location.search)
if($('.track')){
 const rail=$('.track'),move=n=>rail.scrollBy({left:n*($('.tile').offsetWidth+16),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 all('.sectors button').forEach((b,i)=>b.onclick=()=>move(i?1:-1))
}
const watch=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('seen',e.isIntersecting)),{threshold:.2})
all('.step,.bars').forEach(a=>watch.observe(a))
const leaves=all('.leaf')
if(leaves.length){
 let page=0
 const [prev,next]=all('.book .switches button')
 function flip(n){page+=n;leaves.forEach((s,i)=>s.hidden=i!==page);prev.disabled=!page;next.disabled=page===2;$('.book .switches span').textContent=(page+1)+' / 3';ga('report_view',{page_number:page+1})}
 prev.onclick=()=>flip(-1);next.onclick=()=>flip(1)
 all('.bars button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(!i));b.onclick=()=>{
 const {s1,s2}=b.dataset
 all('.bars button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
 $('#readout').textContent=(i+1)+'분기　직접 '+s1+'　간접 '+s2+'　합계 '+(+s1+ +s2)
 }})
}
const quiz=$('#checkup')
if(quiz){
 const result=$('#outcome'),r=$('#request'),steps=quiz.dataset.steps.split('|')
 const idx=['factory','mobility','chip','retail','build'].indexOf(q.get('industry'))
 if(idx>=0)quiz.elements.q0.value=idx
 result.querySelector('button').onclick=()=>{result.hidden=true;quiz.hidden=false;quiz.scrollIntoView({block:'start'})}
 quiz.onsubmit=e=>{
 e.preventDefault()
 const choices=[...quiz.querySelectorAll(':checked')], [a,b,c,d]=choices.map(x=>+x.value), count=choices.length-4
 const service=['scope-1-2','supplier-esg','gri-report','strategy','training'][d],name=['온실가스 산정','공급망 ESG 평가 대응','지속가능경영보고서','ESG 전략','ESG 교육'][d]
 const tasks=['업무별 담당자와 제출일을 한 표에 기록하세요.','사업장별로 원본 자료의 위치와 기간을 확인하세요.','수치마다 근거 파일과 해당 행을 연결하세요.','제출 담당자 외에 한 명이 원본과 대조하도록 정하세요.'].filter((_,i)=>!quiz.elements.q4[i].checked)
 if(!tasks.length)tasks.push('지난 제출본에서 수치 하나를 골라 원본까지 추적해 보세요.')
 tasks.push(steps[a]+'부터 시작하세요. '+['청구서의 단위와 검침 기간을 통일하세요.','질문지에 증빙 유효기간을 표시하세요.','발간 범위와 검토자를 정하세요.','마감일과 영향도를 기준으로 순서를 정하세요.','직무별 실습 문서를 고르세요.'][d],['한 부서에서 양식을 먼저 시험하세요.','부서별 양식을 공통 표로 통합하세요.','법인별 집계 기준을 대조하세요.'][b]+' '+['해외 거래처별 제출 언어와 기한을 확인하세요.','목표 거래처의 자료 요청 양식을 확보하세요.','주요 국내 거래처의 최신 질문지를 확인하세요.'][c])
 const info=choices.slice(0,4).map(x=>x.parentElement.textContent).join(' · '),headline=['기초 정리','기초 정리','자료 연결','검토 준비','정기 점검'][count]+' 단계 ('+count+'/4)'
 result.querySelector('h2').textContent=headline;result.querySelector('p').textContent=info
 result.querySelector('ol').replaceChildren(...tasks.map(t=>Object.assign(document.createElement('li'),{textContent:t})))
 Object.assign(result.querySelector('a'),{href:window.strataBase+'services/'+service+'/',textContent:name+' 자세히 보기'})
 r.href=window.strataBase+'contact/?brief=yes&field='+service
 r.onclick=()=>{try{sessionStorage.setItem('strata-note',[info,headline,'우선 과제',...tasks,name+' 상담을 요청합니다.'].join('\n'))}catch{}}
 quiz.hidden=true;result.hidden=false;result.focus({preventScroll:true});result.scrollIntoView({block:'start'});ga('assessment_complete',{service})
 }
}
const tabs=all('#topics button')
tabs.forEach(b=>b.onclick=()=>{tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));all('#newsfeed .entry').forEach(a=>a.hidden=b!==tabs[0]&&!a.firstElementChild.textContent.includes(b.textContent))})
tabs[+q.get('tab')]?.click()
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a?.pathname.endsWith('.csv')||a?.pathname.startsWith('/files/'))ga('file_download');if(a?.pathname===window.strataBase+'contact/')ga('contact_open')})
})()