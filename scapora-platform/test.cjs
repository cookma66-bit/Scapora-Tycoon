const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');let code=fs.readFileSync('scapora-platform/public/shared/species-client.js','utf8');vm.runInThisContext(code);let d=JSON.parse(fs.readFileSync('scapora-platform/public/species/v1/catalog.json','utf8'));const c=ScaporaSpecies;assert.equal(c.validate(d).species.length,37);assert.equal(c.select(d,{reviewedOnly:true}).length,37);assert.equal(c.select(d,{query:'Japan Blue'})[0].name,'Endler-Guppy');assert.equal(c.select(d,{query:'Yellow Fire'})[0].category,'shrimp');assert(c.select(d,{category:'snail'}).every(x=>x.category==='snail'));assert.equal(c.select(d,{favorites:['sc-0001']}).length,1);let bad=structuredClone(d);bad.species[1].id=bad.species[0].id;assert.throws(()=>c.validate(bad));bad=structuredClone(d);bad.species[0].review.status='draft';assert.throws(()=>c.validate(bad));let m=JSON.parse(fs.readFileSync('scapora-platform/integrations/tycoon-map.json'));assert.equal(new Set(Object.values(m.species)).size,25);assert(Object.values(m.species).every(id=>d.species.some(x=>x.id===id)));let html=fs.readFileSync('scapora-platform/public/atlas/index.html','utf8');new Function(html.match(/<script>\s*([\s\S]*?)<\/script>/)[1]);let sw=fs.readFileSync('scapora-platform/public/atlas/sw.js','utf8');new Function(sw);(async()=>{let storage={v:null,getItem(){return this.v},setItem(k,v){this.v=v}};global.fetch=async()=>({ok:true,json:async()=>d});let r=await c.refresh('https://example.test',{storage});assert.equal(r.status,'online');assert.equal(c.readCached(storage).revision,d.revision);global.fetch=async()=>{throw Error('offline')};r=await c.refresh('https://example.test',{storage});assert.equal(r.status,'cached');assert.equal(r.data.species.length,d.species.length);let old=structuredClone(d);old.revision=d.revision+1;storage.v=JSON.stringify(old);global.fetch=async()=>({ok:true,json:async()=>d});r=await c.refresh('https://example.test',{storage});assert.equal(r.data.revision,d.revision+1);console.log('PASS: catalog, taxonomy keys, search, validation, stable mapping, cache, offline fallback, downgrade protection, JS syntax')})().catch(e=>{console.error(e);process.exit(1)});

// Atlas 0.2 additive data contract; no test values are published.
let ext=structuredClone(d);ext.species[0].facts={origin:{value:'Test only',sourceUrls:[ext.species[0].review.sources[0].url]}};c.validate(ext);ext.species[0].facts.origin.sourceUrls=['https://invalid.example/'];assert.throws(()=>c.validate(ext));ext=structuredClone(d);ext.species[0].review.status='draft';ext.species[0].care=null;
ext.species[0].facts={habitat:{value:'Test',sourceUrls:[ext.species[0].review.sources[0].url]}};assert.throws(()=>c.validate(ext));ext=structuredClone(d);ext.species[0].images=[{url:'https://example.test/a.jpg',credit:'Test',license:'Test',licenseUrl:'https://example.test/license',morphId:'m-999'}];assert.throws(()=>c.validate(ext));const app=fs.readFileSync('scapora-platform/public/atlas/atlas.js','utf8');new Function(app);assert(app.includes('morphGrid'));assert(app.includes('rows.slice(0,limit)'));assert(sw.includes('scapora-atlas-shell-v17'));

const home=fs.readFileSync('scapora-platform/public/index.html','utf8');new Function(home.match(/<script>\s*([\s\S]*?)<\/script>/)[1]);assert(home.includes('href="atlas/"'));assert(home.includes('externer Dienst'));assert(html.includes('href="../" class="homeLink"'));assert(html.includes('href="../manifest.webmanifest"'));const manifest=JSON.parse(fs.readFileSync('scapora-platform/public/manifest.webmanifest','utf8'));assert.equal(manifest.name,'Scapora');assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');const rootSw=fs.readFileSync('scapora-platform/public/sw.js','utf8');new Function(rootSw);assert(rootSw.includes('!shell.includes(e.request.url)'));console.log('PASS: shared product navigation, manifest and scoped home cache');

// Illustrations remain independent from reviewed photography and husbandry.
const illustrated=d.species.filter(x=>x.illustration);
assert.equal(illustrated.length,8);
const betta=d.species.find(x=>x.id===m.species.betta);
assert.equal(betta.illustration.views.length,8);
for(const q of ['Crowntail Plakat','HMPK','Halfmoon','Kurzflosser','Siamesischer Kampffisch']){
  assert.equal(c.select(d,{query:q})[0].id,betta.id);
}
const cells=new Set();
for(const species of illustrated){
  for(const {sheet,row} of species.illustration.views){
    const src='species/v1/art/'+sheet+'.webp';
    const bytes=fs.readFileSync('scapora-platform/public/'+src);
    assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X');
    assert.deepEqual([bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1],
      sheet.startsWith('betta-')?[1024,1536]:[480,1760]);
    assert(sw.includes(src));
    assert(!cells.has(sheet+row));
    cells.add(sheet+row);
  }
}
assert.equal(cells.size,15);
for(const change of [{sheet:'../bad'},{row:4},{row:-1},{description:''}]){
  const copy=structuredClone(d);
  Object.assign(copy.species.find(x=>x.id===betta.id).illustration.views[0],change);
  assert.throws(()=>c.validate(copy));
}
const legacy=structuredClone(d);
for(const x of legacy.species)delete x.illustration;
assert.equal(c.select(c.validate(legacy),{query:"Rubin"})[0].id,betta.id);
console.log('PASS: 30 illustration views, 8 species, source bounds, offline list, search and legacy catalog');

const colors=fs.readFileSync('scapora-platform/public/atlas/colors.js','utf8');
new Function(colors);
assert.equal(betta.morphs.length,17);
assert.equal(d.species.flatMap(x=>x.morphs).length,174);
for(const x of d.species)for(const m of x.morphs){
 assert(m.swatches.length);
 assert(c.select(d,{query:m.name}).includes(x));
}
assert(sw.includes('colors.js'));
assert(app.includes('button[data-portrait]'));
console.log("PASS: color selections, Betta palette, names and offline resources");
vm.runInThisContext(fs.readFileSync('scapora-platform/public/shared/atlas-source.js','utf8'));
const atlas=ScaporaAtlas;
for(const [key,id] of Object.entries(m.species)){
 const x=atlas.tycoon(d,m,key);
 assert.equal(x.id,id);
 assert.deepEqual(x,atlas.lookup(d,id));
 if(x.status!=='verified')assert.equal(x.planningCare,null);
}
assert.equal(atlas.tycoon(d,m,'constructor'),null);
console.log("PASS: shared Atlas client, 25 mappings, reviewed care only");

// Revision 4 retains existing species and morph references and adds Atlas-only taxa.
assert.equal(d.revision,14);
const newSpecies=d.species.slice(25);
assert.equal(newSpecies.length,12);
assert.equal(newSpecies.filter(x=>x.category==='fish').length,9);
assert.equal(newSpecies.filter(x=>x.category==='shrimp').length,2);
assert.equal(newSpecies.filter(x=>x.category==='snail').length,1);
assert.equal(new Set(d.species.map(x=>x.scientificName)).size,d.species.length);
for(const [query,id] of [['Braunes Dornauge','sc-0026'],['Pangio semicincta','sc-0012'],
 ['Cardinal tetra','sc-0027'],['Neon Tetra','sc-0007'],['Clea helena','sc-0037'],
 ['Caridina japonica','sc-0014'],['Galaxy Rasbora','sc-0029'],['Bambusgarnele','sc-0035']]){
 assert.equal(c.select(d,{query,reviewedOnly:true})[0].id,id);
}
assert(d.species.find(x=>x.id==='sc-0012').morphs.some(x=>x.id==='m-002'));
for(const x of [...newSpecies,...[2,7,8,12,13,14,22].map(i=>d.species[i-1])]){
 assert.equal(x.review.status,'partial');
 assert(x.description && x.care.diet && x.care.temperatureC && x.care.ph);
 assert(Object.keys(x.facts).length>=3);
 assert.equal(atlas.lookup(d,x.id).planningCare,null);
}
console.log('PASS: 37 profiles, 37 sourced, 174 palette entries, no provisional planning data');

// Revision 5 completes the original draft set but does not approve any planning rules.
for(const x of d.species){
 assert(x.description?.trim() && x.review.sources.length>0,x.id);
 assert.notEqual(x.review.status,'draft');
 assert.equal(atlas.lookup(d,x.id).planningCare,null);
}
for(const i of [3,4,5,10,11,15,16,17,18,19,20,21,23,24,25]){
 const x=d.species.find(s=>s.id==='sc-'+String(i).padStart(4,'0'));
 for(const key of ['social','diet','breeding','scope'])assert(x.care[key]?.trim(),x.id+' '+key);
 assert(x.care.ph && x.care.temperatureC && x.care.adultSizeCm);
 assert(x.facts.origin && Object.keys(x.facts).length>=4);
 for(const item of Object.values(x.facts))assert(item.sourceUrls.length>0);
}
const historical=structuredClone(d);
Object.assign(historical.species[0],{screening:null,review:{status:'draft',sources:[]},description:null,care:null,facts:null});
assert.equal(c.select(c.validate(historical),{reviewedOnly:true}).length,36);
assert.equal(c.select(historical,{}).length,37);
assert(html.includes('id="sourceFilter"'));
console.log('PASS: 15 completed profiles, no drafts, legacy draft filter still supported');

// Revision 6. Every profile has an image and a documented screening decision.
const tiles=new Set();
let screened=0;
for(const s of d.species){
 assert(!!s.portrait!==!!s.illustration);
 assert(new Set(s.review.sources.map(v=>v.url)).size>=2);
 const p=s.portrait;
 if(p){
  const path='species/v1/art/'+p.sheet+'.webp',tile=p.sheet+p.rect.join(',');
  assert(!tiles.has(tile));tiles.add(tile);
  const bytes=fs.readFileSync('scapora-platform/public/'+path);
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X');
  assert.deepEqual([bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1],[p.width,p.height]);
  assert(sw.includes(path));
  assert.deepEqual(atlas.lookup(d,s.id).portrait,p);
 }
 const lim=s.screening.limits,keys=Object.keys(lim);
 const check=t=>atlas.screen(d,s.id,t);
 if(!keys.length){assert(s.scientificName.endsWith(' sp.'));assert.equal(check({}).state,'manual');continue}
 screened++;
 const t=Object.fromEntries(keys.map(k=>[k,lim[k][0]]));
 assert.equal(check({}).state,'incomplete');
 assert.equal(check(t).state,'within');
 assert.equal(check(t).approved,false);
 for(const key of keys){
  const [lo,hi]=lim[key];
  assert(check({...t,[key]:null}).missing.includes(key));
  assert(check({...t,[key]:NaN}).invalid.includes(key));
  assert(check({...t,[key]:'0'}).invalid.includes(key));
  if(lo>=2)assert(check({...t,[key]:lo-1}).outside.includes(key));
  if(hi!==null){
   assert.equal(check({...t,[key]:hi}).state,'within');
   assert(check({...t,[key]:hi+1}).outside.includes(key));
  }
 }
}
assert.equal(tiles.size,29);assert.equal(screened,32);
assert.equal(atlas.screen(d,'unknown',{}).state,'manual');
assert.deepEqual(atlas.screen(d,betta.id,{liters:53,count:2,temperatureC:20}).outside.sort(),['count','liters','temperatureC']);
assert.equal(atlas.screen(d,betta.id,{count:1.5}).state,'invalid');
for(const change of [s=>s.portrait.sheet='../bad',s=>s.portrait.rect[0]=99222,s=>s.screening.limits.ph=[0,12],s=>s.screening.sourceUrls=[]]){
 const copy=structuredClone(d);
 change(copy.species[2]);assert.throws(()=>c.validate(copy));
}
const preV6=structuredClone(d);
for(const s of preV6.species){if(s.displayModel){delete s.displayModel;for(const m of s.morphs)delete m.displayGroup}delete s.detailModel;delete s.colorModel;delete s.colorView;delete s.screening;delete s.portrait}
assert.equal(c.screen(c.validate(preV6),betta.id).state,'manual');
console.log('PASS: 29 new plates, 32 numeric screens, 5 manual profiles, bounds, missing & invalid inputs, compatibility');

// Revision 7. Pairs are opt-in and retain the original overview image for older clients.
const anc=atlas.lookup(d,'sc-0010');
assert.equal(anc.morphs.length,8);
assert.equal(anc.planningCare,null);
assert.equal(anc.portrait.sheet,'plates-bottom');
assert.equal(anc.morphs[0].id,'m-001');
assert.equal(anc.morphs[1].id,'m-002');
const bounds=new Map();
for(const m of anc.morphs){
 const p=m.pair;
 const src='species/v1/art/'+p.sheet+'.webp';
 const bytes=fs.readFileSync('scapora-platform/public/'+src);
 assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X');
 assert.deepEqual([bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1],[p.width,p.height]);
 assert.equal(sw.includes(src),p.sheet===anc.pigmentation.sheet);
 const siblings=bounds.get(p.sheet)||[];
 for(const row of siblings)assert(row.top+row.rowHeight<=p.top||p.top+p.rowHeight<=row.top);
 siblings.push(p);bounds.set(p.sheet,siblings);
 assert.equal(c.matchMorph(anc,m.name).id,m.id);
}
for(const [query,id] of [['Schildpatt',5],['Calico',5],['L 144',3],['Ancistrus Lemon',3],['Antennenwels Super Red',4],['snow white red eyes',8],['Green Dragon',6],['Snow White Black Eyes',7]]){
 const row=c.select(d,{query}).find(x=>x.id===anc.id);
 assert(row,query);
 assert.equal(c.matchMorph(row,query).id,'m-00'+id,query);
}
for(const change of [m=>m.pair.sheet='../x',m=>m.pair.top=-1,m=>m.pair.rowHeight=2048,m=>m.pair.sourceUrls=[],m=>delete m.pair]){
 const copy=structuredClone(d);
 change(copy.species[9].morphs[0]);assert.throws(()=>c.validate(copy));
}
console.log('PASS: 8 Ancistrus variants, 16 portraits, sourced morphs, bounds, aliases, legacy fallback');

// Revision 8. The dynamic pair is the only Ancistrus art delivered to new clients.
assert.equal(anc.pigmentation.model,'ancistrus-v1');
assert.equal((sw.match(/ancistrus-[a-z]+\.webp/g)||[]).length,1);
assert(html.includes('shared/pigment.js')&&sw.includes('shared/pigment.js'));
vm.runInThisContext(fs.readFileSync('scapora-platform/public/shared/pigment.js','utf8'));
const legacy7=structuredClone(d);
delete legacy7.species[9].pigmentation;
for(const m of legacy7.species[9].morphs)delete m.pigment;
assert(c.validate(legacy7));
for(const mutate of [s=>s.pigmentation.sheet='../bad',s=>s.morphs[0].pigment.eye='bad',s=>s.morphs[1].pigment.pattern='script',s=>delete s.morphs[2].pigment]){
 const copy=structuredClone(d);mutate(copy.species[9]);assert.throws(()=>c.validate(copy));
}
const colorsSeen=new Set();
for(const side of ['m','w']){
 const used=new Set();
 for(const m of anc.morphs){
  const w=1086,h=676,data=new Uint8ClampedArray(w*h*4);
  const eye=(355*w+(side==='m'?259:239))*4;
  data.set([159,8,7,255],eye);
  for(let i=480;i<1000;i+=4)data.set([209,185,173,141],(350*w+i)*4);
  ScaporaPigment.tint({width:w,height:h,data},side,m.pigment);
  assert.equal(data[eye+3],255);assert.equal(data[3],0);
  assert.equal(data[(350*w+480)*4+3],141);
  used.add([data.slice(eye,eye+4),data.slice((350*w+480)*4,(350*w+1000)*4)].join());
 }
 assert.equal(used.size,8);
}
console.log('PASS: dynamic colour, both eye positions, alpha, 8 distinct recipes, catalog 7 fallback');

const views9=d.species.filter(x=>x.colorView);
assert.equal(views9.length,9);
assert.equal(views9.filter(x=>x.colorView.paired).length,4);
assert.equal(views9.flatMap(x=>x.morphs).length,26);
assert.equal(d.species.flatMap(x=>x.morphs).filter(m=>!m.legacyOnly).length,173);
assert(sw.includes('fish-pairs.webp')&&html.includes('0.11.1'));
for(const mutate of [s=>s.colorView.sheet='../bad',s=>s.colorView.rect[1]=-1,s=>s.morphs[0].pigment.eye='bad',s=>delete s.morphs[0].pigment]){
 const copy=structuredClone(d);mutate(copy.species[7]);assert.throws(()=>c.validate(copy));
}
for(const s of views9)for(const m of s.morphs)for(const side of s.colorView.paired?['m','w']:['m']){
 const data=Uint8ClampedArray.of(0,0,0,0,229,125,23,180);
 ScaporaPigment.colorView({width:2,height:1,data},s.colorView.model,side,m.pigment);
 assert.equal(data[3],0);assert.equal(data[7],180);
}
console.log('PASS 26 colour recipes, 9 transparent templates, 173 active entries');

const neo=d.species[1];
assert.equal(neo.morphs.length,18);
assert.equal(c.matchMorph(neo,'Black Rose').name,'Black Sakura');
assert.equal(c.matchMorph(neo,'Neocaridina Blue Carbon Rili').id,'m-016');
assert(sw.includes('ramirezi.webp'));
assert.equal(atlas.lookup(d,'sc-0033').colorView.paired,true);
assert.equal(d.species.filter(x=>x.colorModel).length,4);
for(const mutate of [s=>s[6].colorModel='ramirezi',s=>s[1].morphs[0].pigment.opacity=2,s=>s[30].morphs[0].pigment.pattern='script',s=>delete s[32].morphs[0].pigment]){
 const copy=structuredClone(d);mutate(copy.species);assert.throws(()=>c.validate(copy));
}
for(const s of d.species.filter(x=>x.colorModel||x.id===neo.id)){
 const p=c.colorView(s);
 for(const side of !p||p.paired?['m','w']:['m']){
  const used=new Set();
  for(const m of s.morphs){
   const width=p?.rect[2]||480,height=p?.rect[3]||220;
   const data=new Uint8ClampedArray(width*height*4);
   for(let j=112;j<145;j+=3)for(let i=72;i<310;i+=4)data.set([171,140,110,188],(j*width+i)*4);
   if(p)ScaporaPigment.colorView({width,height,data},p.model,side,m.pigment);
   else ScaporaPigment.shrimp({width,height,data},side,m.pigment);
   assert.equal(data[3],0);assert.equal(data[(112*width+72)*4+3],188);
   used.add(Buffer.from(data.buffer,112*width*4,33*width*4).toString('base64'));
  }
  assert.equal(used.size,s.morphs.length,s.name);
 }
}
console.log('PASS 18 Neocaridina, 4 more fish templates, sex, alpha, variant lookup');

const live=d.species.filter(c.hasFinViews);
assert.deepEqual(live.map(x=>x.morphs.length),[13,9,6,8]);
assert.equal(c.matchMorph(live[0],'Guppy Moskau Grün').name,'Moscow Green');
assert.equal(c.matchMorph(live[1],'White Mickey Mouse').id,'m-008');
assert.equal(c.matchMorph(live[2],'Blackbar').name,'Black Bar');
assert.equal(c.matchMorph(live[3],'Berlin').id,'m-005');
for(const change of [x=>x.morphs[0].pigment.body='wrong',x=>delete x.morphs[1].pigment,x=>x.illustration.views[0].row=6,x=>x.morphs[0].pigment.pattern='bad']){
 const copy=structuredClone(d);change(copy.species[0]);assert.throws(()=>c.validate(copy));
}
const legacy10=structuredClone(d);
for(const x of legacy10.species.filter(c.hasFinViews))for(const m of x.morphs)delete m.pigment;
assert.equal(c.validate(legacy10).species.filter(c.hasFinViews).length,0);
for(const x of live)for(const side of ['m','w']){
 const view=x.illustration.views[0];
 for(const part of ['anal','tail']){
  const [left,top,w,h]=ScaporaPigment.finCrop(view,side,part);
  assert(left>=0&&top>=0&&left+w<=480&&top+h<=220);
 }
 const unique=new Set();
 for(const m of x.morphs){
  const data=new Uint8ClampedArray(480*220*4);
  for(let y=74;y<135;y+=6)for(let i=12;i<424;i+=3)data.set([126,128,134,170],(y*480+i)*4);
  ScaporaPigment.livebearer({width:480,height:220,data},view,side,m.pigment);
  assert.equal(data[3],0);assert.equal(data[(74*480+12)*4+3],170);
  unique.add(Buffer.from(data.buffer,74*480*4,61*480*4).toString('base64'));
 }
 assert.equal(unique.size,x.id==='sc-0006'&&side==='w'?1:x.morphs.length);
}
console.log('PASS 36 livebearer colours, paired detail crops, legacy client, aliases and alpha');

const shrimps=d.species.filter(x=>x.category==='shrimp');
assert.deepEqual(shrimps.map(x=>x.morphs.length),[18,15,4,4,5]);
assert.equal(d.species.filter(c.hasShrimpViews).length,3);
assert.equal(c.matchMorph(shrimps[1],'Shadow Bee').id,'m-003');
assert.equal(c.matchMorph(shrimps[1],'Red Hinomaru').id,'m-007');
assert.equal(c.matchMorph(shrimps[2],'Amano Gelb').id,'m-004');
for(const change of [s=>delete s[12].morphs[1].pigment,s=>s[12].morphs[4].displayGroup='bee',s=>s[13].illustration.views[0].row=0,s=>s[34].portrait.rect[1]++,s=>s[35].morphs[0].pigment.mark='bad']){
 const copy=structuredClone(d);change(copy.species);assert.throws(()=>c.validate(copy));
}
for(const x of shrimps){
 const v=c.colorView(x)||x.illustration.views[0],fan=v.paired===false;
 const w=fan?v.rect[2]:480,h=fan?v.rect[3]:220;
 for(const side of fan?['m']:['m','w']){
  for(const part of fan?['fan','shell']:['body','head']){
   const [l,t,cw,ch]=ScaporaPigment.detailCrop(v,side,part);
   assert(l>=0&&t>=0&&l+cw<=w&&t+ch<=h);
  }
  if(x.id==='sc-0002')continue;
  const seen=new Set();
  for(const m of x.morphs){
   const data=new Uint8ClampedArray(w*h*4);
   const y=fan?100:80;
   for(let j=40;j<w;j++)data.set([145,132,126,185],(y*w+j)*4);
   if(fan)ScaporaPigment.colorView({width:w,height:h,data},v.model,side,m.pigment);
   else ScaporaPigment.caridina({width:w,height:h,data},v.row,side,m.pigment);
   assert.equal(data[3],0);assert.equal(data[(y*w+130)*4+3],185);
   seen.add(data.slice(y*w*4,(y+1)*w*4).join());
  }
  assert.equal(seen.size,x.morphs.length,x.name);
 }
}
console.log('PASS 46 shrimp views, detail crops, distinct colours, grouping and alpha');

const displayFishProfiles=d.species.filter(x=>x.displayModel);
assert.equal(displayFishProfiles.length,5);
for(const s of displayFishProfiles){
 const v=c.colorView(s),[left,top,w,h]=v.rect;
 assert.equal(v.sheet,"display-pairs");assert(v.paired&&left+2*w<=v.width&&top+h<=v.height);
 assert.deepEqual(atlas.lookup(d,s.id).colorView,v);
 const seen=new Set();
 for(const sex of ["m","w"]){
  for(const part of ["head","fins"]){
   const [l,t,cw,ch]=ScaporaPigment.detailCrop(v,sex,part);
   assert(l>=0&&t>=0&&cw>0&&ch>0&&l+cw<=w&&t+ch<=h);
  }
  for(const m of s.morphs){
   const data=new Uint8ClampedArray(w*h*4);
   const p=(Math.floor(h/2)*w+210)*4;
   data.set([135,139,145,182],p);data.set([145,132,126,185],p+900);
   ScaporaPigment.colorView({width:w,height:h,data},v.model,sex,m.pigment);
   assert.equal(data[3],0);assert.equal(data[p+3],182);assert.equal(data[p+903],185);
   seen.add([data.slice(p,p+3).join(),data.slice(p+900,p+903).join()].join());
  }
 }
 assert.equal(seen.size,4,s.name);
}
for(const mutate of [s=>delete s.displayModel,s=>s.displayModel='pearl',s=>s.morphs[1].pigment.finW='bad',s=>delete s.facts.sexDifferences,s=>s.morphs.pop()]){
 const copy=structuredClone(d);mutate(copy.species[27]);assert.throws(()=>c.validate(copy));
}
console.log("PASS five fish pairs, intensity, alpha, crops, source adapter and model validation");

const detailedProfiles=d.species.filter(x=>x.detailModel);
assert.equal(detailedProfiles.length,8);
assert.equal(d.species.filter(x=>x.portrait&&!c.colorView(x)&&!x.morphs[0].pair).length,0);
assert(sw.includes("bottom-pairs.webp"));
assert.equal(c.matchMorph(d.species[19],"Snow White").id,"m-002");
assert.equal(c.matchMorph(d.species[11],"Dunkelbraun"),null);
for(const s of detailedProfiles){
 const v=c.colorView(s);
 assert.deepEqual(atlas.lookup(d,s.id).colorView,v);
 assert.equal(v.paired,["pygmy","panda","oto","saddle","plainkuhli"].includes(s.detailModel));
 for(const view of v.dorsal?[v,c.colorView(s,"side")]:[v]){
  const [l,t,w,h]=view.rect;
  assert(l>=0&&t>=0&&l+w*(view.paired?2:1)<=view.width&&t+h<=view.height);
  for(const sex of view.paired?["m","w"]:["m"]){
   for(const part of ["body","tail","head","shell"]){
    const crop=ScaporaPigment.detailCrop(view,sex,part);
    if(!crop)continue;
    const [a,b,cw,ch]=crop;
    assert(a>=0&&b>=0&&cw>0&&ch>0&&a+cw<=w&&b+ch<=h);
   }
   const seen=new Set(),variants=s.morphs.filter(m=>!m.legacyOnly);
   for(const m of variants){
    const data=new Uint8ClampedArray(w*h*4);
    const p=(Math.floor(h*.43)*w+262)*4;
    data.set([42,44,40,190,160,169,167,228],p);
    ScaporaPigment.colorView({width:w,height:h,data},view.model,sex,m.pigment);
    assert.equal(data[3],0);assert.equal(data[p+3],190);assert.equal(data[p+7],228);
    seen.add(data.slice(p,p+8).join());
   }
   assert.equal(seen.size,variants.length,s.name);
  }
 }
}
for(const mutate of [s=>s.detailModel="oto",s=>s.portrait.rect[1]++,s=>delete s.facts.sexDifferences,s=>s.morphs[0].pigment.eye="invalid",s=>s.morphs[1].pigment.pattern="natural"]){
 const copy=structuredClone(d);mutate(copy.species[19]);assert.throws(()=>c.validate(copy));
}
console.log("PASS 8 detailed profiles, dorsal and lateral views, alpha, palette and adapter");

{
 const location={hash:"",href:"https://atlas.test/atlas/"};
 const ui=vm.createContext({location,URL,ScaporaSpecies:c,ScaporaPigment,document:{getElementById:()=>({value:""})}});
 vm.runInContext(app.slice(0,app.indexOf("function paint(")),ui);
 const profiles=d.species.filter(x=>c.colorView(x)?.dorsal);
 assert.equal(profiles.length,3);
 for(const x of profiles){
  for(const path of ["","/pair/both/m-001","/pair/both/m-001/side"]){
   location.hash="#"+x.id+path;
   const page=ui.comparison(x);
   assert(page.includes('data-part-view="side" aria-pressed="true"'));
   assert.deepEqual([...page.matchAll(/data-part-view="(\w+)"/g)].map(m=>m[1]),["side","whole","body"]);
   assert.equal(page.split("<canvas ").length-1,1);
   assert(!page.includes("data-sex="));
  }
  location.hash="#"+x.id+"/pair/both/m-001/whole";
  const top=ui.comparison(x);
  assert(top.includes('data-part-view="whole" aria-pressed="true"'));
  assert.equal(top.split("<canvas ").length-1,2);
  location.hash="#"+x.id+"/pair/w/m-001";
  assert(ui.comparison(x).includes('data-sex="w" aria-pressed="true"'));
 }
}
console.log("PASS side first, explicit top view and saved individual views");
