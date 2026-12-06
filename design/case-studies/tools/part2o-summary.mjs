import {fs,path,OUT,save} from './part2o-lib.mjs';
const get=name=>JSON.parse(fs.readFileSync(path.join(OUT,name+'.json'),'utf8'));
const patch=get('patch-check'),toc=get('toc'),contract=get('contract'),edge=get('opening-after'),flight=get('flight'),gallery=get('gallery/proof'),post=get('post'),inventory=get('inventory'),input=get('zoom-input-after'),beforeInput=get('zoom-input-before'),stat=get('static'),finalEdge=get('opening-final');
const books=[1440,390].flatMap(w=>['spadina','hmc-report'].map(id=>get('book-'+w+'-'+id))),turns=books.flatMap(b=>b.records.filter(r=>r.test==='zoom-turn')),failures=[];
const delta=(a,b)=>Math.max(...['x','y','width','height'].map(k=>Math.abs(a[k]-b[k])));
for(const b of books)failures.push(...b.failures);
for(const rec of turns){
 const incoming=Math.max(0,...rec.frames.filter(f=>f.turn).map(f=>delta(f.next,rec.end.sheet)));
 if(incoming>.5||!rec.end.zoom.includes(rec.end.caption))failures.push({name:rec.name,incoming});
}
for(const b of books)for(const rec of b.records.filter(r=>r.test==='close'))if(!rec.focus.every(f=>f.inWidget&&/\bzm-(?:on|x|prev|next)\b/.test(f.cls))||!rec.closed.focus.includes('w-grow'))failures.push(rec);
for(const r of input.records){const old=beforeInput.records.find(q=>q.id===r.id&&q.w===r.w);for(const key of ['interrupted','veil'])if(r[key].focus!==old[key].focus||r[key].page!==old[key].page||r[key].open!==old[key].open)failures.push({name:'unchanged focus '+r.id+' '+r.w,key,before:old[key],after:r[key]});}
for(const r of [patch,toc,contract,edge,flight,post,inventory,input,beforeInput,finalEdge])failures.push(...(r.failures||[]));
if(stat.records.some(r=>r.code)||stat.checks.some(r=>r.code))failures.push('Static checks');
const summary={
 patches:{patches:11,pairs:contract.pairs,views:patch.records.length,screenshots:patch.records.reduce((a,r)=>a+r.stops.length+1,0),tocViews:toc.records.length},
 E:{views:edge.records.length,desktop:edge.records.filter(r=>!r.stacked).length,maxRightGap:Math.max(...edge.records.filter(r=>!r.stacked).map(r=>Math.abs(r.rightGap))),stackedViews:edge.records.filter(r=>r.stacked).length,maxStackDelta:Math.max(...edge.records.filter(r=>r.stacked).map(r=>r.delta)),finalMaxRightGap:Math.max(...finalEdge.records.filter(r=>!r.stacked).map(r=>Math.abs(r.rightGap)))},
 D:{flights:flight.records.length,pictureFrames:flight.records.reduce((a,r)=>a+r.metrics.flyFrames,0),filmFrames:flight.records.reduce((a,r)=>a+r.metrics.filmFrames,0),maxFollow:Math.max(...flight.records.map(r=>r.metrics.maxFollow)),maxLanding:Math.max(...flight.records.map(r=>r.metrics.landing)),maxPictureCorner:Math.max(...flight.records.map(r=>r.metrics.cornerLanding)),maxFrameCorner:Math.max(...flight.records.map(r=>r.metrics.frameCornerLanding))},
 C:gallery,
 A:{views:post.records.length,maxSquare:Math.max(...post.records.map(r=>r.squareError)),maxWidth:Math.max(...post.records.map(r=>r.fullWidthError)),maxPhoneHeight:Math.max(...post.records.map(r=>r.phoneHeightError)),lines:[...new Set(post.records.map(r=>r.lines))],minClearance:Math.min(...post.records.map(r=>r.unitClearance))},
 B:{turns:turns.length,turnFrames:turns.reduce((a,r)=>a+r.metrics.frames,0),filmFrames:turns.reduce((a,r)=>a+r.metrics.filmFrames,0),blank:turns.reduce((a,r)=>a+r.metrics.blank,0),maxMeasuredEndpoint:Math.max(...turns.flatMap(r=>[r.metrics.fromDelta,r.metrics.toDelta])),maxPlannedEndpoint:Math.max(...turns.flatMap(r=>[r.metrics.plannedFromDelta,r.metrics.plannedToDelta])),minimumCoverage:Math.min(...turns.map(r=>r.metrics.minimumCoverage)),reduced:books.reduce((a,b)=>a+b.records.filter(r=>r.test==='reduced').length,0),homePages:books.reduce((a,b)=>a+b.records.filter(r=>r.test==='home').reduce((n,r)=>n+r.pages.length,0),0),homeMaxAdjustedDelta:Math.max(...books.flatMap(b=>b.records.filter(r=>r.test==='home').map(r=>r.delta))),copyShift:books.flatMap(b=>b.records.filter(r=>r.test==='home'&&r.allowedCopyShift).map(r=>({id:r.id,w:r.w,shift:r.allowedCopyShift}))),inputComparisons:input.records.length},
 static:{scripts:stat.records.length,syntaxErrors:stat.records.filter(r=>r.code).length,checks:stat.checks},originalMedia:{compared:inventory.originalMediaComparisons.length,changed:inventory.failures.length,removedFromPack:inventory.removed.length},failures
};
save('summary',summary);console.log(JSON.stringify({...summary,C:{gap:gallery.decoded_gap_runs_2000,scales:gallery.photos.map(p=>[p.scale_x,p.scale_y]),outsideRaw:gallery.outside_max_before_encoding,outsideWebP:gallery.outside_max_same_webp_encoding,bytes:gallery.bytes}},null,2));if(failures.length)process.exitCode=1;
