(()=>{
'use strict';
const W=WK,C=W.data.crafts,session=String(performance.timeOrigin);let serial=0,applying=false,pending=null,crossPending=null;
const cross=()=>({kind:'cross',r:0,f:-1});
const lists=C.map(c=>W.parts.filter(p=>p.craft===c).sort((a,b)=>b.job.date.localeCompare(a.job.date)||W.jobs.indexOf(a.job)-W.jobs.indexOf(b.job)));
function read(){let bits;try{bits=decodeURIComponent(location.hash.slice(1)).split('/');}catch{return cross();}const r=C.findIndex(c=>c.toLowerCase()===bits[0]);if(r<0)return cross();if(bits.length===1)return {kind:'road',r,f:-1};const p=W.part(bits[1]);if(bits.length!==2||!p)return cross();const own=C.indexOf(p.craft);return {kind:'piece',r:own,f:lists[own].indexOf(p),part:p.id};}
const url=v=>location.pathname+location.search+(v.kind==='cross'?'':'#'+C[v.r].toLowerCase()+(v.kind==='piece'?'/'+v.part:''));
function title(v){document.title=W.word('document.'+v.kind,{craft:C[v.r],title:v.part?W.part(v.part).job.title:'',label:v.part?W.part(v.part).label:''});}
let current={...read(),key:session+':'+serial,owner:null,parent:null};
function write(v,push=false){const next=push?{...v,key:session+':'+(++serial),owner:session,parent:current.key}:{...current,...v};history[push?'pushState':'replaceState']({...history.state,wk:next},'',url(next));current=next;title(next);}
write(current);
function inward(v,immediate=false){if(applying)return;const old=current;if(!immediate&&v.kind==='cross'&&old.owner===session&&old.parent){crossPending={key:old.key};title(v);return;}if(old.owner===session&&old.parent){current={...v,key:old.parent,owner:null,parent:null};pending={key:old.parent,view:v};title(v);history.back();}else write(v);}
const A=W.address={
 initial:{...current},
 road(r,f=-1){if(applying)return;crossPending=null;title({kind:'road',r,f});if(current.kind==='road'&&current.r===r){if(current.f!==f)write({kind:'road',r,f});return;}write({kind:'road',r,f,part:undefined},current.kind==='cross');},
 walk(r,f){if(!applying&&current.kind==='road')write({kind:'road',r,f});},
 cross(){if(!applying&&current.kind!=='cross')inward(cross());},
 piece(part){if(applying)return;const p=W.part(part),r=C.indexOf(p.craft),f=lists[r].indexOf(p);if(current.kind==='piece')write({kind:'piece',part,r,f});else{if(current.kind==='road')write({kind:'road',r,f,part:undefined});write({kind:'piece',part,r,f},true);}},
 close(){if(!applying&&current.kind==='piece')inward({kind:'road',r:current.r,f:current.f,part:undefined});},
 settled(){if(crossPending?.key===current.key){crossPending=null;inward(cross(),true);}},
 bind(fn){A.navigate=fn;},
 apply(fn){const old=applying;applying=true;try{return fn();}finally{applying=old;}},
 get current(){return current;}
};
addEventListener('popstate',e=>{
 crossPending=null;const old=current;let target=e.state?.wk||{...read(),key:session+':'+(++serial),owner:null,parent:null};
 if(pending&&target.key===pending.key){target={...target,...pending.view};pending=null;write(target);return;}
 pending=null;
 // Steps and other-road choices replace the piece entry; its parent road follows that piece on return.
 if(old.kind==='piece'&&target.kind==='road'&&target.key===old.parent)target={...target,r:old.r,f:old.f};
 current=target;history.replaceState({...history.state,wk:target},'',url(target));title(target);
 A.apply(()=>A.navigate?.(target));
});
})();
