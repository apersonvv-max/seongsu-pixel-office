(()=>{
const root=document.getElementById('root');
let last=null,back;
function check(){
 const panel=root.querySelector('.panel');
 if(panel===last)return;
 const sc=root.querySelector('.scroll');
 if(sc)sc.inert=!!panel;
 if(panel){back=document.activeElement;panel.querySelector('button')?.focus({preventScroll:true})}
 else if(back?.isConnected)back.focus({preventScroll:true});
 last=panel;
}
new MutationObserver(check).observe(root,{subtree:true,childList:true});check();
document.addEventListener('keydown',e=>{
 if(!last||e.key!=='Tab')return;
 const controls=[...last.querySelectorAll('button:enabled,a[href]')].filter(n=>n.offsetWidth);
 if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1)?.focus()}
 else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0]?.focus()}
});
})();
