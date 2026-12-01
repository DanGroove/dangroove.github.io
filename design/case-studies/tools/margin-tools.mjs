export async function geometry(p){return p.evaluate(()=>{
 const ix=document.querySelector('.h-index'),cam=ix.querySelector('.h-cam'),items=[...ix.querySelectorAll('.h-item')],cs=getComputedStyle(ix.querySelector('.h-items')),pad=parseFloat(cs.paddingLeft),r=e=>e.getBoundingClientRect(),box=r(cam),before=getComputedStyle(cam,'::before');
 const shown=items.filter(e=>!e.classList.contains('left-out')&&r(e).left<innerWidth-8&&r(e).right>pad);
 const top=Math.floor(Math.min(...shown.map(e=>r(e.querySelector('.a-chest')).top))-8),bottom=Math.ceil(Math.max(...shown.map(e=>r(e.querySelector('.pill')).bottom))),trail=r(ix.querySelector('.h-trail'));
 const decor=[...ix.querySelectorAll('.bury, .h-edge, .h-rail')].map(e=>{const q=r(e);return [q.left-2,q.top-2,q.right+2,q.bottom+2];});
 return {area:[0,Math.max(0,top),Math.ceil(pad),Math.min(innerHeight,bottom)],origin:[box.left+parseFloat(before.left),box.top+parseFloat(before.top)],exclude:[[0,trail.top-4,innerWidth,trail.top+11],...decor],soil:before.backgroundImage,columns:items.map(e=>({id:e.dataset.id,left:r(e).left,right:r(e).right,opacity:Number(getComputedStyle(e).opacity),hidden:e.classList.contains('left-out')}))};
 });}
export async function soilInk(p){return p.evaluate(async()=>{
 const css=getComputedStyle(document.querySelector('.h-cam'),'::before').backgroundImage,uri=css.slice(4,-1).replace(/^["']|["']$/g,''),im=new Image();im.src=uri;await im.decode();const canvas=new OffscreenCanvas(420,420),ctx=canvas.getContext('2d');ctx.drawImage(im,0,0);const px=ctx.getImageData(0,0,420,420).data,ink=[];for(let y=0;y<420;y++)for(let x=0;x<420;x++)if(px[(y*420+x)*4+3])ink.push([x,y]);return ink;
 });}
