(()=>{
const toggles=all('.unit button');
function clear(except){for(const t of toggles)if(t!==except)t.setAttribute('aria-expanded','false')}
for(const b of toggles){
 let hover=false;
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&innerWidth>960){clear(b);hover=true;b.setAttribute('aria-expanded','true')}};
 b.onclick=()=>{clear(b);b.setAttribute('aria-expanded',String((hover&&innerWidth>960)||b.getAttribute('aria-expanded')!=='true'));hover=false};
 b.onpointerleave=()=>{hover=false};
}
header.addEventListener('mouseleave',()=>{if(innerWidth>960)clear()});
header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))clear()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')clear()});
document.addEventListener('click',e=>{if(!e.target.closest('.unit')||e.target.closest('a'))clear()});
if($('#carry'))$('#carry').onclick=e=>{
 let key=JSON.parse($('#catalog').textContent)[$('#brief').elements.field.value].path;
 try{sessionStorage.setItem('strata-note',$('#result').textContent)}catch{}
 e.currentTarget.href=window.strataBase+'contact/?field='+key+'&brief=yes'
};
if($('#library')){
 const input=$('#search input'),options=all('[data-filter]'),items=all('.item'),views=all('[data-view]');
 let params=new URLSearchParams(location.search),type=params.get('type')||'all',mode=params.get('view')==='files'?'files':'all';
 if(!options.some(b=>b.dataset.filter===type))type='all';
 input.value=params.get('q')||'';
 function refresh(){
 let count=0;
 options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===type)));
 views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
 $('#library').classList.toggle('files',mode==='files');
 const norm=s=>s.toLowerCase().replace(/\s+/g,'');
 for(let item of items){
 const body=norm(item.textContent+item.dataset.terms);
 item.hidden=(type!=='all'&&item.dataset.category!==type)||!input.value.trim().split(/\s+/).every(t=>body.includes(norm(t)));
 if(!item.hidden)count++
 }
 $('#count').textContent=count+'건';$('#nothing').hidden=!!count;
 let u=new URL(location.href);u.search='';
 if(type!=='all')u.searchParams.set('type',type);
 if(mode==='files')u.searchParams.set('view',mode);
 if(input.value.trim())u.searchParams.set('q',input.value.trim());
 history.replaceState(null,'',u)
 }
 for(let b of options)b.onclick=()=>{type=b.dataset.filter;refresh()};
 for(let b of views)b.onclick=()=>{mode=b.dataset.view;refresh()};
 $('#nothing button').onclick=()=>{type='all';input.value='';refresh();input.focus()};
 $('#search').onsubmit=e=>{e.preventDefault();refresh()};
 input.oninput=refresh;refresh();
 function find(){if(location.hash==='#find')input.focus({preventScroll:true})}
 find();window.addEventListener('hashchange',find)
}
if(!$('#send'))return;
const form=$('#send'),message=$('#message'),out=$('.feedback'),records=$('#records'),topic=form.elements.field,params=new URLSearchParams(location.search);
const field=['scope-1-2','supplier-esg','gri-report','other','strategy','training'].indexOf(params.get('field'));
if(field>=0)topic.value=field;
message.oninput=()=>$('#chars').textContent=message.value.length+' / 1,800';
let sample=null
const show=()=>{
 records.replaceChildren()
 if(!sample){records.textContent='아직 작성한 예시가 없습니다.';return}
 const title=document.createElement('strong'),txt=document.createElement('p'),del=document.createElement('button')
 title.textContent=sample.topic;txt.textContent=sample.body;del.textContent='예시 지우기';del.className='line';del.type='button'
 del.onclick=()=>{sample=null;out.textContent='';show()}
 records.append(title,txt,del)
}
show();$('#update').onclick=show;
form.onsubmit=e=>{e.preventDefault();sample={topic:form.querySelector('input:checked').parentElement.textContent.trim(),body:message.value};show();out.textContent='아래에 예시를 표시했습니다. 실제 전송되지 않습니다.';$('#history').scrollIntoView({block:'start'})}
})()
