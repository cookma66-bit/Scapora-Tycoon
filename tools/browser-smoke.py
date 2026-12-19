#!/usr/bin/env python3
"""Run the actual game in Chromium, not a mocked Canvas."""
import pathlib, subprocess, tempfile, os, shutil, re, sys
source = pathlib.Path("app/src/main/assets/index.html").read_text()
assert 'Sicherer Start' in source
chrome = next((p for p in (shutil.which("google-chrome"), shutil.which("chromium"), shutil.which("chromium-browser")) if p), None)
if not chrome:
    raise RuntimeError("Chromium not installed")
test = r"""
<script>
(async()=>{
try {
 const check=(v,m)=>{if(!v)throw Error(m)};
 check(s.renderStyle11==='classic' && s.graphics10==='eco','safe defaults');
 check(!document.getElementById('shoplist').innerHTML,'lazy shop');
 check(!document.getElementById('selllist').innerHTML,'lazy market');
 check(!document.getElementById('roomGrid').innerHTML,'lazy room');
 const initial=s.cash, t=T(), errors=window.__smokeErrors;
 check(!document.getElementById('individuals').innerHTML&& !document.getElementById('lab').innerHTML,'lazy aquarium details');
 check(!document.getElementById('aqTab134_care').hidden,'care default');
 toggleAq134('water');check(document.getElementById('lab').textContent.includes('Nitrit'),'water detail');
 toggleAq134('water');switchAq134('design');toggleAq134('graphics');check(document.getElementById('graphicsQuality134').querySelector('select'),'graphics settings');
 switchAq134('care');
 // Use real DOM and canvas. Keep the tests synchronous to avoid artificial background timers.
 visible14=true;
 draw(10000);check(lastFrame08===10000,'classic frame');
 t.fedDay=-1;t.hunger=80;care('feed');check(s.cash===initial-.5,'feeding cost');
 feedAge13(t,20);check(feedingMotion13(animal('guppy','Gold','m'),t,24,100,200).y<55,'surface motion');
 const fedCash=s.cash, fedHunger=t.hunger, oldEffect=feedEffect10;
 document.querySelector("button[onclick=\"care('feed')\"]").click();
 check(feedEffect10!==oldEffect&&s.cash===fedCash&&t.hunger===fedHunger,'visual replay without second charge');
 feedAge13(t,30);check(feedingMotion13(t.animals[0],t,32,100,200).y<55,'replay rise');
 check(feedingMotion13(t.animals[0],t,38.3,100,200).y>85,'gradual return after flakes');
 check(feedingMotion13(t.animals[0],t,40,100,200)===null,'normal swimming restored');
 check(!document.getElementById('feedingHud13'),'no feeding overlay');
 care('feed');feedAge13(t,50);check(feedEffect10!==null,'feeding active before skip');
 const previousDay=s.day;
 document.querySelector("button[onclick=\"advanceTurn()\"]").click();
 check(s.day===previousDay+3,'actual advance button');
 check(feedEffect10===null && feedingMotion13(t.animals[0],t,51,100,200)===null,'skip ends feeding');
 switchAq134('breed');toggleAq134('genes');check(document.querySelectorAll('#geneView08 .geneRow136').length>0,'grades before room unlock');
 check(document.getElementById('geneView08').textContent.includes('Grade'),'grade values');switchAq134('care');
 check(document.getElementById('night15').classList.contains('active'),'night overlay');
 const autoCash=s.cash;
 document.querySelector("button[onclick=\"care('feed')\"]").click();
 check(s.cash===autoCash && feedEffect10.start===null,'feeding replay after automatic care');
 tab('shop');check(document.querySelectorAll('#shoplist canvas').length===25,'grouped shop');
 check(document.querySelectorAll('#shoplist .shopVariant132').length===0,'collapsed by default');
 document.querySelector('#shopGroup132_endler button').click();
 check(document.querySelectorAll('#shoplist .shopVariant132').length===3,'expand endler');
 document.querySelector('#shopGroup132_guppy button').click();
 check(document.querySelectorAll('#shoplist .shopVariants132').length===1,'single open group');
 check(document.querySelector('#shoplist select[aria-label="Geschlecht"]'),'fish sex selection');
 for(const type of ['snail','ramshorn','rabbit','nerite','hornsnail']){toggleShopGroup132(type);check(!document.querySelector('#shoplist select[aria-label="Geschlecht"]'),'no snail sex selection '+type);}
 document.getElementById('speciesSearch').value='Japan Blue';renderShop08();
 check(document.querySelectorAll('#shoplist .shopVariant132').length===1&&shopOpen132==='endler','search morph');
 document.getElementById('speciesSearch').value='';renderShop08();
 tab('room');check(document.querySelectorAll('#roomGrid canvas').length>0,'room');
 roomViewChange133('animals');
 check(!document.getElementById('roomAnimals133').hidden&&document.getElementById('roomTanks133').hidden,'inventory tab');
 document.querySelector('#inventoryGroup133_guppy button').click();
 check(document.querySelectorAll('#inventoryList133 .inventoryAnimal133').length>0,'inventory group');
 check(document.getElementById('inventoryList133').textContent.includes('Grade'),'inventory grades');
 roomViewChange133('tanks');
 tab('market');check(document.getElementById('selllist').innerHTML.length>0,'market');
 tab('profile');check(document.getElementById('profileOverview143').innerHTML.length>0,'profile overview');
 check(!document.getElementById('dex').innerHTML,'lazy profile dex');
 switchProfile143('knowledge');check(document.getElementById('dex').innerHTML.length>0,'profile dex');
 toggleDex143('betta');check(document.getElementById('dex').textContent.includes('empfohlen 54 l'),'profile species detail');
 switchProfile143('finance');toggleProfile143('finance');check(document.getElementById('finance09').textContent.includes('Einnahmen'),'profile finance');
 tab('aquarium');
 switchAq134('stock');toggleAq134('individuals');
 t.animals=Array.from({length:250},()=>animal('guppy','Gold','m'));render();
 check(document.getElementById('individualPager14').textContent.includes('9'),'individual pagination');
 check(document.getElementById('individuals').querySelectorAll('button').length<=60,'bounded DOM');
 check(document.querySelectorAll('#individuals .individualCard146').length===30,'compact animal cards');
 check(!document.querySelector('#individuals .individualBody146'),'closed controls');
 toggleIndividual146(t.animals[0].id);
 check(document.querySelectorAll('#individuals .individualBody146').length===1,'single expanded management');
 check(document.querySelector('#individuals .individualBody146').textContent.includes('Eltern'),'animal details');
 check(visibleAnimals14(t,24).length===24,'bounded animals');
 setRenderStyle11('ultra');visible14=true;draw(11000);
 check(ultraFrame12>0,'actual detailed frame');
 check(canvas.width===720,'eco resolution');
 setRenderStyle11('classic');visible14=true;draw(12000);
 check(s.renderStyle11==='classic','fallback');
 check(!observeScene135 && observeSprites135.size===0,'observation lazy');
 const savedObservation=JSON.stringify(s);
 document.getElementById('observeBtn10').click();
 check(observeMode10 && !document.getElementById('observeInfo135').hidden,'observation open');
 check(document.getElementById('observeSwitch19').hidden&&!document.getElementById('observeTank135').hidden,'single tank needs no navigation');
 draw(13000);check(observeFrames135>0 && canvas.width===1080,'observation real canvas');
 check(observeScene135.tank===T(),'current aquarium');
 observeZoom135();observeCam135.z=2;
 const rect145=canvas.getBoundingClientRect(),evt145=(x,y)=>({clientX:x,clientY:y,pointerId:1,button:0,isPrimary:true,preventDefault(){}});
 observePointerDown145(evt145(rect145.left+rect145.width*.5,rect145.top+rect145.height*.5));
 observePointerMove145(evt145(rect145.left+rect145.width*.25,rect145.top+rect145.height*.25));
 observePointerUp145(evt145(rect145.left+rect145.width*.25,rect145.top+rect145.height*.25));
 check(observePan145.x>360&&observePan145.y>202.5&&!observeDrag145,'observation pan');
 drawObservation135(13100);check(observeCam135.x>360&&observeCam135.y>202.5,'camera retains pan');
 observeZoom135();
 check(!!observeScene135.layers.caustic,'cached water light texture');
 const detailLayer144=observeScene135.layers.caustic;
 check(JSON.stringify(s)===savedObservation,'observation read only');
 observeQuality135();draw(13200);check(canvas.width===720 && observeEco135,'observation eco');
 check(detailLayer144.width>1&&observeSceneCache1410.size===2,'bounded observation scene cache');
 observeQuality135('detail');drawObservation135(13220);
 check(observeScene135.layers.caustic===detailLayer144,'cached detail scene reused');

 // Nature mode: offline atlas decoding, real composited animals, selectable quality and independent viewer state.
 check(document.querySelectorAll('#observeQuality135 button[data-mode]').length===3,'three direct observation modes');
 check(document.querySelector('#observeQuality135 button[aria-pressed="true"]').dataset.mode==='detail','active quality highlighted');
 const qualityRect1411=document.getElementById('observeQuality135').getBoundingClientRect(),canvasRect1411=canvas.getBoundingClientRect();
 check(qualityRect1411.width>0&&qualityRect1411.bottom<=canvasRect1411.top+1,'portrait selector directly above aquarium '+JSON.stringify({quality:qualityRect1411.toJSON(),canvas:canvasRect1411.toJSON(),viewport:[innerWidth,innerHeight]}));
 const oldAnimals149=t.animals;const g149=animal('guppy','Rot','m'),f149=animal('guppy','Blau','w'),s149=animal('shrimp','Blue Dream','w'),sm1412=animal('shrimp','Blue Dream','m'),r149=animal('shrimp','Rili','w'),bm1412=animal('caridina','Crystal Red','m'),bf1412=animal('caridina','Crystal Red','w'),am1412=animal('amano','Transparent','m'),af1412=animal('amano','Transparent','w'),other149=animal('snail','Braun',null);
 s149.gest=3;t.animals=[g149,f149,s149,sm1412,r149,bm1412,bf1412,am1412,af1412,other149];const natureSave149=JSON.stringify(s);
 check(natureRow1412(s149)===3&&natureRow1412(sm1412)===2&&natureRow1412(bm1412)===4&&natureRow1412(bf1412)===5&&natureRow1412(am1412)===6&&natureRow1412(af1412)===7,'separate adult male and female sprite IDs');
 check(natureRow1412(animal('shrimp','Blue Dream','w',10))===2,'juvenile female has slender body');
 check(natureWidth1412(s149)>natureWidth1412(sm1412)&&natureEggs1412(s149)&&!natureEggs1412(sm1412),'female size and carrying state');
 const selector149=document.querySelector('#observeQuality135 button[data-mode="nature"]');selector149.click();
 check(observeMode149==='nature'&&!observeEco135&&observeLimit149()===18&&selector149.getAttribute('aria-pressed')==='true','nature direct selector');
 observePaused135=true;
 if(natureState149!=='ready'){const img149=natureAtlas149;await new Promise((resolve,reject)=>{img149.addEventListener('load',resolve,{once:true});img149.addEventListener('error',()=>reject(Error('atlas decode')),{once:true});if(natureState149==='ready')resolve();});}
 check(natureState149==='ready'&&natureAtlas149.naturalHeight===1760,'real offline alpha atlas decoded');
 const frame149=natureFrames149;for(let i=0;i<8;i++)drawObservation135(13300+i*60);
 check(natureFrames149>frame149&&natureCache149.size===9,'real guppy, Neocaridina, bee and Amano sprites');
 const alphaPixels1412=(key)=>{const pixels=natureCache149.get(key).getContext('2d').getImageData(0,0,480,220).data;let n=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>100)n++;return n;};
 check(alphaPixels1412('3|Blue Dream')>alphaPixels1412('2|Blue Dream')*1.2&&alphaPixels1412('5|Crystal Red')>alphaPixels1412('4|Crystal Red')*1.2&&alphaPixels1412('7|Transparent')>alphaPixels1412('6|Transparent')*1.2,'actual female silhouette larger');
 check(natureCache149.get('3|Blue Dream')!==natureCache149.get('2|Blue Dream'),'sex-specific tint cache');
 // Compare an actual transparent render with and without eggs at an identical position and phase.
 const eggPose={a:s149,x:360,y:200,scale:1,turn:1,depth:1,pitch:0,low:false},rr1412=canvas.width/W;
 const getEggPixels=()=>ctx.getImageData(Math.round(330*rr1412),Math.round(198*rr1412),Math.round(45*rr1412),Math.round(25*rr1412)).data;
 const gest1412=s149.gest;s149.gest=0;ctx.clearRect(0,0,W,H);drawNatureAnimal149(eggPose,13.8);const noEgg1412=getEggPixels();
 s149.gest=gest1412;ctx.clearRect(0,0,W,H);drawNatureAnimal149(eggPose,13.8);const withEgg1412=getEggPixels();
 let changed1412=0;for(let i=0;i<noEgg1412.length;i++)if(noEgg1412[i]!==withEgg1412[i])changed1412++;
 check(changed1412>60,'visible egg mass changes actual render');drawObservation135(13800);
 check(observeScene135.layers.caustic===detailLayer144,'nature and detail share aquarium layers');
 const cachedAtlas1410=natureAtlas149,cachedTint1410=natureCache149.get('3|Blue Dream');
 observeQuality135('detail');drawObservation135(13550);observeQuality135('nature');drawObservation135(13610);
 check(natureAtlas149===cachedAtlas1410&&natureCache149.get('3|Blue Dream')===cachedTint1410&&observeScene135.layers.caustic===detailLayer144,'fast manual switch retains atlas, tint and geometry');
 // Sample real grazing, feeding and returning trajectories with direction determined by displacement.
 const originalEffect1410=feedEffect10;feedEffect10={tank:t,day:s.day,start:40,until:40+feedDuration13,hasSurface:true,hasBottom:true};
 let prev1410=null,forward1410=0,left1410=0,right1410=0,feeding1410=0;
 for(let i=0;i<800;i++){let time=20+i*.08,p=orientShrimp1410(observationPosition135(s149,time,t),prev1410,time);
 if(p.feeding)feeding1410++;if(prev1410&&Math.abs(p.x-prev1410.x)>.035){check(Math.sign(p.x-prev1410.x)===p.turn,'shrimp faces actual motion');forward1410++;if(p.turn<0)left1410++;else right1410++;}prev1410=p;}
 feedEffect10=originalEffect1410;check(forward1410>100&&left1410>0&&right1410>0&&feeding1410>0,'shrimp walks both directions and feeds');
 const sample149=natureCache149.get('0|Rot').getContext('2d').getImageData(0,0,480,220).data;
 let red149=0,green149=0,alpha149=0;for(let i=0;i<sample149.length;i+=4){if(sample149[i+3]>100){red149+=sample149[i];green149+=sample149[i+1];alpha149++;}}
 check(alpha149>1000&&red149>green149&&sample149[3]===0,'real tint and transparent cutout');
 check(natureSupported149(other149)===false&&document.getElementById('observeStock135').textContent.includes('Andere Arten'),'explicit fallback species');
 observeZoom135();check(observeZoomTarget135===2,'first zoom');observeZoom135();check(observeZoomTarget135===3,'nature macro');observeZoom135();check(observeZoomTarget135===1,'return overview');
 check(JSON.stringify(s)===natureSave149,'nature read-only simulation');
 const natureCv149=natureCache149.get('0|Rot');reduceObserve149();check(observeMode149==='detail'&&natureCv149.width===1&&natureState149==='idle','nature automatic fallback and release');
 // Second atlas: only relevant pages are decoded, and all eight new models are actual canvas textures.
 const fish1413=[animal('endler','Tiger','m'),animal('endler','Tiger','w'),animal('betta','Royal Blue','m'),animal('betta','Royal Blue','w'),animal('platy','Sunset','m'),animal('platy','Wagtail','w'),animal('sword','Roter Schwertträger','m'),animal('sword','Roter Schwertträger','w')];
 t.animals=fish1413;const fishSave1413=JSON.stringify(s);observeQuality135('nature');observePaused135=true;
 const page1413=naturePages1413.fish;
 const waitSheet18=page=>page.state==='ready'?Promise.resolve():new Promise((resolve,reject)=>{
  page.img.addEventListener('load',resolve,{once:true});page.img.addEventListener('error',()=>reject(Error('Betta sheet decode')),{once:true});
 });
 await Promise.all([naturePages1413.long,naturePages1413.short].map(waitSheet18));
 check(naturePages1413.long.img?.naturalHeight===1536&&naturePages1413.short.img?.naturalWidth===1024,'both Betta sheets loaded on demand');
 if(page1413.state!=='ready'){const img=page1413.img;await new Promise((resolve,reject)=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',()=>reject(Error('fish atlas decode')),{once:true});if(page1413.state==='ready')resolve();});}
 check(page1413.state==='ready'&&page1413.img.naturalHeight===1760&&naturePages1413.base.state==='idle'&&natureAtlas149===null,'fish-only lazy atlas loading');
 check(fish1413.every((a,i)=>natureRow1412(a)===8+i),'eight independent fish sex and species IDs');
 check(natureRow1412(animal('sword','Roter Schwertträger','m',10))===15&&natureRow1412(animal('betta','Royal Blue','m',10))===11,'immature male lacks adult sword and long fins');
 check(natureWidth1412(fish1413[2])>natureWidth1412(fish1413[3])&&natureWidth1412(fish1413[6])>natureWidth1412(fish1413[7]),'long fin and sword size');
 const fishFrames1413=natureFrames149;for(let i=0;i<6;i++)drawObservation135(14000+i*60);
 check(natureCache149.size===8&&fish1413.every(a=>natureCache149.has(natureKey1412(a)))&&natureFrames149>fishFrames1413,'all eight fish textures rendered');
 check(JSON.stringify(s)===fishSave1413,'fish rendering read-only');
 // The Betta rig must preserve sex, fin type and stable individual markings.
 const registered18=new Set(),sample18=fish1413[2],day18={...t,bettaBed139:true,lightView10:'day'};
 for(const fin of Object.keys(bettaFinOptions1414))for(const sex of ['m','w']){
  const fish=bettaApply1414(animal('betta','Koi',sex),bettaFounder1414('Koi',fin,true)),rig=bettaRig18(fish);
  registered18.add([rig.kind,rig.row,rig.side].join('|'));
  const texture=textureBetta18(fish,naturePages1413[rig.kind].img),pixels=texture.getContext('2d');
  check(pixels.getImageData(rig.gill-30,rig.y,1,1).data[3]>120&&!pixels.getImageData(0,0,1,1).data[3],'registered opaque fish, transparent margins '+fin+' '+sex);
  texture.width=texture.height=1;
 }
 check(registered18.size===16,'16 independent Betta silhouettes');
 check(natureKey1412(sample18)!==natureKey1412({...sample18,id:'other18'})&&bettaRig18(sample18).mark===bettaRig18(JSON.parse(JSON.stringify(sample18))).mark,'individual markings persist');
 const at18=phase=>observationPosition135(sample18,46+phase-bettaRig18(sample18).mark*46,day18);
 check(at18(6).flare18>.98&&at18(20).rest18>.98&&at18(34).air18>.98&&at18(34).y<at18(6).y,'display, rest and breathing');
 const fc18=raster11(520,384),ctx18=fc18.getContext('2d'),texture18=natureCache149.get(natureKey1412(sample18));
 poseBetta18(ctx18,texture18,0);const before18=fc18.toDataURL();ctx18.clearRect(0,0,520,384);poseBetta18(ctx18,texture18,1,1);
 check(before18!==fc18.toDataURL(),'animated fins and operculum');
 observeCam135.z=3;observeZoomTarget135=3;observeFocus135=sample18.id;
 drawObservation135(1000*(80-bettaRig18(sample18).mark*46));
 check(observePositions135.find(p=>p.a===sample18)?.air18>.95&&observeCam135.z===3,'macro air sequence');
 observeFocus135=null;observeZoomTarget135=1;observeCam135={x:360,y:202.5,z:1};
 check(JSON.stringify(s)===fishSave1413,'Betta motion preserves simulation');
 // Load the other page only when the tank contains an animal that uses it.
 t.animals=[...fish1413,g149];const keepFish1413=page1413.img;ensureNature149();
 if(naturePages1413.base.state!=='ready'){const img=natureAtlas149;await new Promise((resolve,reject)=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',()=>reject(Error('base atlas decode')),{once:true});if(naturePages1413.base.state==='ready')resolve();});}
 drawObservation135(14500);check(page1413.img===keepFish1413&&natureState149==='ready'&&natureCache149.has('0|Rot'),'mixed tank loads second page without clearing fish sprites');
 reduceObserve149();check(Object.values(naturePages1413).every(page=>page.state==='idle'&&!page.img)&&natureCache149.size===0,'both lazy pages released on downgrade');
 observeQuality135('eco');check(observeMode149==='eco'&&observeEco135,'explicit economy switch');
 t.animals=oldAnimals149;

 document.getElementById('observeBtn10').click();
 check(!observeMode10 && !observeScene135 && observeSceneCache1410.size===0 && detailLayer144.width===1 && natureWarm1410===null && observeSprites135.size===0&&document.getElementById('observeQuality135').hidden&&!observeClean1411,'observation cleanup');
 check(s.renderStyle11==='classic' && s.graphics10==='eco','normal renderer unchanged');
 // Use the real selector, including wraparound, an empty quarantine tank and paused rendering.
 const saved19=s;s=JSON.parse(JSON.stringify(s));
 const second19=makeTank(112,true),empty19=makeTank(54,true);
 second19.label='Bach & Moos';second19.animals=[animal('shrimp','Blue Dream','w')];empty19.quarantine=true;
 for(const tank of [second19,empty19]){tank.decor={...t.decor};tank.eggs=[];s.tanks.push(tank);}
 init04();const baseline19=JSON.stringify(s);
 openObservation135();observeQuality135('nature');
 const nav19=document.getElementById('observeSwitch19'),select19=document.getElementById('observeSelect19');
 const [prev19,next19]=nav19.querySelectorAll('button');
 check(!nav19.hidden&&select19.options.length===3&&select19.options[1].textContent.includes('Bach & Moos'),'named tank list');
 check(nav19.getBoundingClientRect().right<=innerWidth+1&&select19.getBoundingClientRect().width>100,'portrait switch fits');
 observeZoom135();observeFocus135=T().animals[0].id;observePause135();prev19.click();draw(15000);
 check(observeMode10&&observePaused135&&observeScene135.tank===empty19&&select19.value==='2'&&select19.selectedOptions[0].textContent.includes('Quarantäne'),'paused previous wraps to quarantine');
 check(observeZoomTarget135===1&&!observeFocus135&&!observePositions135.length&&document.getElementById('observeStock135').textContent.startsWith('0 Tiere'),'empty view resets focus and stock');
 const pausedFrames19=observeFrames135;draw(15200);check(observeFrames135===pausedFrames19,'paused view stays still');
 next19.click();check(select19.value==='0','next wraps to first');
 select19.value='1';select19.dispatchEvent(new Event('change'));draw(15400);
 check(observeScene135.tank===second19&&observePositions135[0].a===second19.animals[0]&&observeMode149==='nature'&&observePaused135,'direct selection retains nature and pause');
 check(JSON.stringify(s)===baseline19,'browsing does not write simulation');
 closeObservation135();check(T()===second19&&document.getElementById('tankSelect134').value==='1','normal view follows last tank');
 s=saved19;render();
 const reproTank=makeTank(112,true), mom=animal('guppy','Rot','w',100), dad1=animal('guppy','Gold','m',100), dad2=animal('guppy','Blau','m',100);
 reproTank.animals=[mom,dad1,dad2];reproduce138(reproTank,100,.1);
 check(mom.brood138.length===2&&mom.sperm138.length===2,'multiple stored sires');
 reproTank.animals=[mom];mom.gest=1;
 const offspring=reproduce138(reproTank,100,.1);check(offspring.length>0&&offspring.every(x=>[dad1.id,dad2.id].includes(x.parents[1])),'birth after isolation');
 const snail1=animal('ramshorn','Rot-Posthorn',null,100),snail2=animal('ramshorn','Blau-Posthorn',null,100);reproTank.animals=[snail1,snail2];reproTank.eggs=[];
 check(snail1.sex==='z'&&reproduce138(reproTank,100,.1).length===0&&reproTank.eggs.length===2,'hermaphrodite egg clutches');
 const betta139=animal('betta','Rubin','m',150),bedTank139=makeTank(54,true);bedTank139.bettaBed139=true;bedTank139.lightView10='day';bedTank139.animals=[betta139];
 const pose139=position11(betta139,19-seed(betta139.id)*12,bedTank139);check(pose139.behavior?.kind==='rest'&&pose139.x===168,'betta rest leaf');
 check(pos12(betta139,19-seed(betta139.id)*12,bedTank139).behavior?.kind==='rest','detailed betta rest');
 const empty140=makeTank(54),cash140=s.cash;
 empty140.bioFood140=0;empty140.bioFeedDay140=-1;
 check(feedEmpty140(empty140,true)&&empty140.bioFood140>0,'empty tank microfeed');
 check(Math.abs(s.cash-(cash140-.1))<.001&&!feedEmpty140(empty140,true),'microfeed cost and duplicate guard');
 const filter140=empty140.b1;tickBiofilter140(empty140,.002);
 check(empty140.b1>filter140&&empty140.tan>0,'food decomposition supports bacteria');
 const bettaTank141=makeTank(30,true);
 check(species.betta.min===30&&species.betta.recommendedLiters===54&&!animalBuyReason(bettaTank141,'betta',1),'betta minimum vs recommendation');
 bettaTank141.liters=29;check(!!animalBuyReason(bettaTank141,'betta',1),'betta minimum enforced');
 const target142=makeTank(30,true);target142.decor={substrate:'sand',back:'green',wood:false,rocks:true};target142.eggs=[];s.tanks.push(target142);init04();
 tab('shop');shopChoose142(String(s.tanks.length-1));check(screen==='shop'&&T()===target142,'shop target selector');
 openTankSales142();check(screen==='market'&&marketView131==='sell'&&saleTank131===s.active,'stock to preselected sale');

 // Quarantine migration, deterministic healing, release and safe partial bulk transfers.
 const q147=makeTank(112,true),d147=makeTank(112,true);
 for(const tank of [q147,d147]){tank.decor={substrate:'sand',back:'blue',wood:false,rocks:false};tank.eggs=[];}
 q147.quarantine=true;
 const sick147=animal('guppy','Gold','m'),old147=animal('guppy','Rot','w'),ready147=animal('guppy','Blau','m'),wait147=animal('guppy','Gold','w'),wrong147=animal('molly','Black Molly','m');
 sick147.ill='infection';sick147.illDays=0;sick147.recovery147=0;sick147.careUntil=s.day+5;sick147.releaseDay=s.day+7;
 old147.ill='stress';old147.illDays=4;old147.releaseDay=s.day+2;
 ready147.releaseDay=s.day;wait147.releaseDay=s.day+5;wrong147.releaseDay=s.day;
 q147.animals=[sick147,old147,ready147,wait147,wrong147];
 s.tanks.push(q147,d147);init04();check(old147.recovery147===20&&old147.releaseDay===s.day+2,'quarantine old save migration');
 check(recoveryNext147(sick147,true,true,true)===34&&recoveryNext147(sick147,true,false,true)===15,'predictable healing with and without care');
 check(recoveryNext147({...sick147,recovery147:90},false,true,true)===90,'poor conditions cannot finish recovery');
 check(transferReason147(q147,d147,[sick147]).includes('nicht genesen'),'ill transfer blocked');
 check(transferReason147(q147,d147,[wait147]).includes('5 Biotage'),'observation countdown');
 check(quarantineStatus147(ready147).kind==='ready','release status');
 const initDay147=s.day;const rand147=Math.random;Math.random=()=>.99;
 for(let day=1;day<=3;day++){s.day=initDay147+day;tickHealth(q147,100);}
 Math.random=rand147;
 check(!sick147.ill&&sick147.releaseDay===initDay147+7,'healed but minimum stay retained');
 check(!old147.ill&&old147.releaseDay>=initDay147+5,'post-recovery observation');
 // Reintroduce one symptom for partial-batch coverage, not a random outcome.
 old147.ill='infection';old147.recovery147=25;old147.illDays=1;
 d147.gh=10; // Guppy fits; Molly minimum GH 12.
 const snap147=JSON.stringify(s);
 const plan147=quarantinePlan147(q147,d147);
 check(plan147.movable.length===1&&plan147.movable[0]===ready147&&plan147.waiting===3&&plan147.blocked.length===1&&plan147.blocked[0].reason.includes('GH'),'mixed batch and water reason');
 check(JSON.stringify(s)===snap147,'batch preview read-only');
 d147.nitrite=.2;check(transferReason147(q147,d147,[ready147]).includes('nicht stabil'),'unstable target');d147.nitrite=0;
 d147.animals=[animal('guppy','Gold','m')];d147.animals[0].ill='stress';check(transferReason147(q147,d147,[ready147]).includes('erkrankte Tiere'),'infected destination');d147.animals=[];
 const srcIdx147=s.tanks.indexOf(q147),destIdx147=s.tanks.indexOf(d147);
 openQuarantine147(srcIdx147);
 check(aqOpen134('health')&&document.querySelectorAll('.qSummary147>div').length===3,'quarantine health panel');
 check(document.getElementById('healthView').textContent.includes('25 % Genesung')&&document.getElementById('healthView').textContent.includes('Beobachtung'),'health progress and countdown UI');
 chooseQuarantineTarget147(String(destIdx147));
 check(!document.getElementById('quarantineBatchBtn147').disabled&&document.getElementById('healthView').textContent.includes('1 Tier umsetzen'),'batch preview UI');
 const confirm147=window.confirm;window.confirm=()=>true;
 document.getElementById('quarantineBatchBtn147').click();window.confirm=confirm147;
 check(d147.animals.includes(ready147)&&q147.animals.length===4&&!q147.animals.includes(ready147),'batch mutation only eligible animal');
 switchAq134('stock');if(!aqExpanded134.has('individuals'))toggleAq134('individuals');
 toggleIndividual146(sick147.id);document.getElementById('dest'+sick147.id).value=String(destIdx147);transferHint147(sick147.id);
 check(document.getElementById('transferBtn'+sick147.id).disabled&&document.getElementById('transferHint'+sick147.id).textContent.includes('4 Biotage'),'individual transfer hint');
 // Repeated profiles must respect the capacity of prior simulated species.
 const full147=makeTank(54,true);full147.decor=d147.decor;full147.animals=Array.from({length:12},()=>animal('guppy','Gold','m'));
 const qCapacity147=makeTank(112,true);qCapacity147.quarantine=true;qCapacity147.animals=[animal('guppy','Gold','m'),animal('guppy','Rot','w')];
 check(quarantinePlan147(qCapacity147,full147).movable.length===0,'batch capacity guard');


 // Alert links use the same priority as the label, open the relevant panel and scroll/focus without taking action.
 const openAlertByClick148=(i,id)=>{
   const button=document.querySelector('#alerts09 button[data-alert-tank="'+i+'"]');
   check(!!button,'alert button '+i);button.click();
   const el=document.getElementById(id);
   check(screen==='aquarium'&&s.active===i&&document.activeElement===el&&el.classList.contains('alertDestination148'),'alert destination '+id);
   const b=el.getBoundingClientRect(),nav=document.querySelector('.nav').getBoundingClientRect();
   check(b.top>=-2&&b.bottom<=nav.top+2,'alert target visible '+id+' '+b.top+' '+b.bottom);
 };
 choose(destIdx147);switchAq134('stock');aqAlertsOpen134=true;render();
 const cash148=s.cash,day148=s.day;
 openAlertByClick148(srcIdx147,'aqHead134_health');
 check(aqOpen134('health')&&document.getElementById('healthView').textContent.includes('25 % Genesung'),'health alert opens correct tank');
 openAlertByClick148(srcIdx147,'aqHead134_health');check(aqOpen134('health'),'repeat does not collapse health');
 d147.hunger=80;d147.nitrite=0;d147.tan=0;render();
 const fed148=d147.fedDay;
 openAlertByClick148(destIdx147,'feedBtn140');check(aqTab134==='care'&&d147.hunger===80&&d147.fedDay===fed148,'feeding alert is navigation only');
 d147.animals=Array.from({length:35},()=>animal('guppy','Gold','m'));render();
 openAlertByClick148(destIdx147,'alertStockAction148');check(aqOpen134('stock')&&d147.animals.length===35,'stock alert prioritised before feeding, no sale');
 d147.animals=[ready147];d147.hunger=25;d147.nitrite=.2;render();
 openAlertByClick148(destIdx147,'aqHead134_water');check(aqOpen134('water')&&d147.nitrite===.2,'water alert no automatic change');
 d147.nitrite=.09;d147.tan=.09;d147.nitrate=100;render();
 check(alertNeed148(d147).label==='Wohlbefinden niedrig','welfare alert');
 openAlertByClick148(destIdx147,'aqHead134_water');check(aqOpen134('water')&&aqOpen134('health'),'welfare opens both checks');
 d147.nitrite=0;d147.tan=0;d147.nitrate=2;render();
 check(!alertNeed148(d147)&&!document.querySelector('#alerts09 button[data-alert-tank="'+destIdx147+'"]'),'resolved alert removed');
 check(s.cash===cash148&&s.day===day148,'alerts do not spend money or advance time');

 // 0.14.14: real DOM shop configurator, genetics and controlled nesting.
 const originalBettaState=s; s=fresh(); s.cash=500;
 const bt=(role='mixed')=>{let t=makeTank(54,true);t.decor={substrate:'sand',back:'green',wood:false,rocks:true};t.eggs=[];t.role09=role;t.plants=3;t.bettaBed139=true;return t;};
 s.tanks=[bt(),bt(),bt('breed')];s.active=0;init04();s.career.room=true;
 tab('shop');document.getElementById('shopCategory').value='all';document.getElementById('shopFits131').checked=false;document.getElementById('speciesSearch').value='Kampffisch';renderShop08();
 check(document.getElementById('bettaOffer1414')?.options.length===17,'compact betta color selector');
 const bettaOffer=[...document.getElementById('bettaOffer1414').options].find(o=>o.textContent.startsWith('Royal Blue'));
 document.getElementById('bettaOffer1414').value=bettaOffer.value;document.getElementById('bettaShopSex1414').value='m';document.getElementById('bettaShopFin1414').value='crown';document.getElementById('bettaShopDumbo1414').checked=true;
 document.getElementById('bettaShopDumbo1414').dispatchEvent(new Event('change',{bubbles:true}));
 const shopPreview17=document.getElementById('shopBetta17');
 check(document.getElementById('bettaCaption17').textContent.includes('Crowntail · Dumbo · Royal Blue')&&shopPreview17.getContext('2d').getImageData(318,169,1,1).data[3]>0,'live shop preview');
 for(let tries18=0;tries18<60&&document.getElementById('bettaDisplay18').hidden;tries18++)await new Promise(r=>setTimeout(r,10));
 const show18=document.getElementById('bettaDisplay18');check(!show18.hidden,'shop portrait loaded');show18.click();check(show18.disabled,'display preview started');
 check(shopPreview17.getBoundingClientRect().right<=innerWidth+1,'portrait fits viewport');
 document.getElementById('bettaShopBuy1414').click();const fatherBetta=s.tanks[0].animals[0];
 check(fatherBetta?.type==='betta'&&bettaPhenotype1414(fatherBetta).fin==='crown'&&bettaPhenotype1414(fatherBetta).dumbo,'purchase uses selected morphology');
 const motherBetta=bettaApply1414(animal('betta','Royal Blue','w'),bettaFounder1414('Royal Blue','hmpk'));s.tanks[1].animals=[motherBetta];
 check(bettaBlueOdds1414(fatherBetta,motherBetta)['Royal Blue']===50,'blue genetics');
 s.active=2;tab('aquarium');switchAq134('breed');if(!aqExpanded134.has('breeding'))toggleAq134('breeding');render();
 check(document.getElementById('bettaMale1414')&&document.getElementById('bettaFemale1414'),'bubble nest parent selection UI');
 document.getElementById('bettaMale1414').value=fatherBetta.id;document.getElementById('bettaFemale1414').value=motherBetta.id;bettaPreview1414();
 check(document.getElementById('bettaPreview1414').textContent.includes('25 % Steel Blue'),'blue prognosis');
 const setGoal17=(k,v)=>{const el=document.getElementById('goal17_'+k);el.value=v;el.dispatchEvent(new Event('change'));};
 document.querySelector('.bettaGoal17').open=true;setGoal17('fin','hmpk');
 check(document.querySelector('.chance17').textContent.includes('0 % je Jungtier')&&document.querySelector('.chance17').textContent.includes('nicht möglich'),'incompatible immediate goal');
 setGoal17('fin','crown');setGoal17('dumbo','true');setGoal17('baseName','Royal Blue');
 check(document.querySelector('.chance17').textContent.includes('50 % je Jungtier'),'actual combined goal odds');
 check(document.querySelector('.bettaGoal17').getBoundingClientRect().right<=innerWidth+1,'goal form fits viewport');
 resetBettaGoal17();check(!document.querySelector('.chance17'),'optional goals');
 setGoal17('fin','crown');setGoal17('dumbo','true');
 const carrier17=bettaCross1414(fatherBetta,motherBetta,()=>0);carrier17.double=['d','D'];
 const fc17=bettaOdds17({betta1414:carrier17},{betta1414:carrier17});
 check(fc17.fin.dtpk===1/16&&fc17.fin.double===3/16&&fc17.fin.ctpk===9/64,'multi-locus inheritance and masking');
 check(goalOdds17({fin:'ctpk',dumbo:'true'},fc17)===27/256,'dumbo independent of tail');
 check(Object.keys(bettaGoal17({fin:'__proto__',pattern:'unknown'})).length===0,'ignore invalid save data');
 const confirmBetta=window.confirm;window.confirm=()=>true;startBetta1414();window.confirm=confirmBetta;
 check(bettaReserved1414(s.tanks[0])&&T().animals.includes(fatherBetta)&&s.tanks[1].animals.includes(motherBetta),'controlled pairing reserves single home');
 T().bettaNest1414=JSON.parse(JSON.stringify(T().bettaNest1414));bettaInit1414();
 check(T().bettaNest1414?.goal17?.fin==='crown','target survives nesting save');
 for(let i=0;i<4;i++)check(bettaTick1414()===0,'no earlier fry');
 check(bettaTick1414()>=5&&s.tanks[0].animals.includes(fatherBetta)&&T().animals.every(a=>a.origin==='Nachzucht'&&bettaValid1414(a.betta1414)),'return and inherited fry');
 render();
 check(T().animals.every(a=>goalMatch17(a,a.goal17))&&document.querySelectorAll('.fry17').length===T().animals.length,'actual offspring compared to goal');
 const fry17=T().animals[0],protect17=document.querySelector('.fry17 button');
 check(protect17.dataset.fry===fry17.id&&!fry17.protected,'correct fry target');
 protect17.click();check(fry17.protected&&bettaInfo1414(fry17,true).includes('Zuchtziel erreicht'),'individual protection');
 document.querySelector('.fry17 button').click();check(!fry17.protected,'protection reversible');
 delete fry17.goal17;check(!bettaResult17(fry17),'earlier offspring remain compatible');
 // 0.14.15: targeted sale by sex, exact price and no silent switch after selling all males.
 const saleTank=bt(),maleSale=animal('guppy','Gold','m',150),femaleSale=animal('guppy','Gold','w',150),protectedMale=animal('guppy','Gold','m',150);
 protectedMale.protected=true;s.tanks=[saleTank];s.active=0;saleTank.animals=[maleSale,femaleSale,protectedMale];init04();
 saleFilter09='all';saleSearch09='guppy gold';saleTank131=0;salePage131=0;marketView131='sell';tab('market');
 const ciSale=species.guppy.colors.indexOf('Gold'),selectSale=()=>document.getElementById('saleSex1415_guppy_'+ciSale);
 check(selectSale()&&selectSale().options.length===4,'sex filter available per sale group');
 check(document.getElementById('selllist').textContent.includes('♂ 1 · ♀ 1'),'available count by sex excludes protected');
 selectSale().value='m';selectSale().dispatchEvent(new Event('change'));
 check(document.querySelector('#selllist select[aria-label="Stückzahl"]').options.length===1,'male-only quantity');
 const priceSale=salePrice(maleSale),cashSale=s.cash,confirmSale=window.confirm;let promptedSale='';window.confirm=x=>{promptedSale=x;return true};
 document.querySelector('#selllist .saleButton1415').click();window.confirm=confirmSale;
 check(!saleTank.animals.includes(maleSale)&&saleTank.animals.includes(femaleSale)&&saleTank.animals.includes(protectedMale),'only selected male sold');
 check(Math.abs(s.cash-cashSale-priceSale)<.001&&promptedSale.includes('Männchen'),'sex-specific payout and confirmation');
 check(selectSale()?.value==='m'&&!document.querySelector('#selllist .saleButton1415'),'no fallback to female when selected males exhausted');
 selectSale().value='w';selectSale().dispatchEvent(new Event('change'));
 check(!!document.querySelector('#selllist .saleButton1415'),'switch to female intentionally');
 const youngSale=animal('guppy','Gold','m',50);youngSale.origin='Nachzucht';saleTank.animals.push(youngSale);
 check(saleSex1415(youngSale)==='unknown'&&batchCandidates09(saleTank,'guppy','Gold','all','m').length===0,'unknown juvenile sex not revealed');
 saleTank.role09='breed';check(batchCandidates09(saleTank,'guppy','Gold','all','w').length===0,'last female stays protected in breeding tank');
 check(saleSex1415(animal('neon','Neon','m',150))==='unknown','hidden species sex stays hidden');
 // 0.14.16: crowded tank can resolve low welfare via sale, or nonprofit emergency rehoming.
 const overTank=bt();overTank.liters=30;overTank.animals=Array.from({length:208},(_,i)=>animal('shrimp','Blue Jelly',i%2?'w':'m',i<120?90:15));
 const eliteShrimp=overTank.animals[0];eliteShrimp.protected=true;s.tanks=[overTank];s.active=0;init04();
 check(overloaded1416(overTank)&&health(overTank)<65&&health(overTank,true)>=65,'reproduce reported crowded 30 l state');
 check(!saleBlock142(overTank)&&canSellSet09(overTank,[overTank.animals[1]]),'overload alone never blocks healthy sale');
 overTank.hunger=100;check(!!saleBlock142(overTank),'other severe welfare problem retains sale block');overTank.hunger=20;
 overTank.nitrite=.2;check(saleBlock142(overTank).includes('Wasserwerte'),'unsafe water remains blocked');overTank.nitrite=0;
 overTank.quarantine=true;check(saleBlock142(overTank).includes('Quarantäne'),'quarantine remains blocked');overTank.quarantine=false;
 saleTank131=0;saleFilter09='all';saleSearch09='neocaridina blue jelly';salePage131=0;marketView131='sell';tab('market');
 check(document.getElementById('selllist').textContent.includes('Besatz entlasten')&&!!document.querySelector('#selllist .saleButton1415'),'market visibly offers paid relief');
 const oldOverCount=overTank.animals.length,oldOverCash=s.cash,oldOverSold=s.sold;window.confirm=()=>true;
 document.querySelector('#selllist .saleButton1415').click();window.confirm=confirmSale;
 check(overTank.animals.length===oldOverCount-1&&s.cash>oldOverCash&&s.sold===oldOverSold+1,'paid sale actually reduces crowded stock');
 overTank.animals[1].ill='infection';renderSales09();check(saleBlock142(overTank).includes('Erkrankter')&&!document.querySelector('#selllist .saleButton1415'),'sick stock still blocks market');
 toggleRelief1416();const planRelief=reliefPlan1416(overTank);
 check(planRelief.length>0&&planRelief.some(a=>a.age<21)&&!planRelief.includes(eliteShrimp),'emergency includes nonmarket juveniles but protects breeders');
 check(document.getElementById('reliefConfirm1416')&&document.getElementById('selllist').textContent.includes('Kein Verkaufserlös'),'explicit preview before emergency handoff');
 const reliefCash=s.cash,reliefSold=s.sold,reliefCount=overTank.animals.length,reliefLoss=s.losses;
 window.confirm=()=>false;document.getElementById('reliefConfirm1416').click();check(overTank.animals.length===reliefCount,'cancel emergency action leaves stock unchanged');
 window.confirm=()=>true;document.getElementById('reliefConfirm1416').click();window.confirm=confirmSale;
 check(overTank.animals.length===reliefCount-planRelief.length&&overTank.animals.includes(eliteShrimp)&&!overloaded1416(overTank),'confirmed emergency relief to capacity limit');
 check(s.cash===reliefCash&&s.sold===reliefSold&&s.losses===reliefLoss&&s.rehomed1416===planRelief.length,'not a sale or death, no profit or career sales credit');
 s=originalBettaState;
 check(errors.length===0,errors.join('; '));
 document.body.dataset.smoke='PASS';
} catch(e){document.body.dataset.smoke='FAIL';document.body.dataset.smokeError=String(e.stack||e);}
})();
</script>
"""
# Create isolated temporary browser profile and a disposable copy of the game.
source = source.replace("<script>", "<script>window.__smokeErrors=[];window.addEventListener('error',e=>window.__smokeErrors.push(e.message));</script><script>",1)
source = source.replace("</body>",test+"</body>",1)
with tempfile.TemporaryDirectory() as tmp:
    for kind in ("short","long"):
        shutil.copyfile("app/src/main/assets/betta-"+kind+"-18.js",pathlib.Path(tmp)/("betta-"+kind+"-18.js"))
    path=pathlib.Path(tmp)/"test.html"
    path.write_text(source)
    result=subprocess.run([chrome,"--headless","--disable-gpu","--no-sandbox","--disable-dev-shm-usage","--no-first-run","--user-data-dir="+tmp+"/profile","--window-size=412,915","--virtual-time-budget=3000","--dump-dom",path.as_uri()],capture_output=True,text=True,timeout=60)
    match=re.search(r'<body[^>]*data-smoke="([^"]+)"[^>]*>',result.stdout)
    print("Chrome return:",result.returncode)
    if not match or match.group(1)!="PASS":
        print(match.group(0) if match else result.stdout[-3000:])
        print(result.stderr[-2000:])
        raise SystemExit(1)
    print("PASS: real Chromium canvas, safe startup, navigation, feeding, 250-animal pagination, detailed rendering and fallback.")

# Separate landscape viewport; real CSS layout and actual pointer interactions.
landscape_test = r"""
<script>
(()=>{
try{
 const check=(v,m)=>{if(!v)throw Error(m)};
 check(matchMedia('(orientation: landscape)').matches,'landscape viewport');
 const other19=makeTank(112,true);other19.decor={...T().decor};other19.eggs=[];other19.label='Langer Beckenname am See';
 s.tanks.push(other19);init04();
 document.getElementById('observeBtn10').click();
 check(observeMode10&&!document.getElementById('observeClean1411').hidden,'landscape observation opens');
 drawObservation135(13000);
 const quality=document.getElementById('observeQuality135'),btn=[...quality.querySelectorAll('button')],rect=canvas.getBoundingClientRect(),hud=quality.getBoundingClientRect(),bottom=document.getElementById('observeInfo135').getBoundingClientRect();
 check(btn.length===3&&btn.every(b=>b.getBoundingClientRect().width>0),'all three landscape buttons visible');
 check(hud.top>=0&&hud.right<=innerWidth+1&&bottom.bottom<=innerHeight+1,'landscape controls within viewport');
 check(rect.width/rect.height>1.75&&rect.width/rect.height<1.80&&rect.height>=innerHeight*.9,'large undistorted landscape canvas '+JSON.stringify({canvas:rect.toJSON(),viewport:[innerWidth,innerHeight]}));
 btn[0].click();check(observeMode149==='eco'&&btn[0].getAttribute('aria-pressed')==='true','landscape mode switch');
 const nav=document.getElementById('observeSwitch19'),select=document.getElementById('observeSelect19');
 check(nav.getBoundingClientRect().left>=0&&select.getBoundingClientRect().width>90&&nav.getBoundingClientRect().right<=document.getElementById('observeZoom135').getBoundingClientRect().left+1,'landscape tank selector fits');
 nav.lastElementChild.click();draw(13100);check(observeScene135.tank===other19&&observeEco135&&observeMode10,'landscape switch preserves economy mode');
 nav.firstElementChild.click();draw(13300);check(observeScene135.tank===T()&&select.value==='0','landscape return');
 btn[1].click();check(observeMode149==='detail'&&btn[1].getAttribute('aria-pressed')==='true','landscape detail');
 observeZoom135();observeCam135={x:390,y:220,z:2};observePan145={x:390,y:220};const focus=T().animals[0]?.id;observeFocus135=focus;
 const camera=JSON.stringify(observeCam135),pan=JSON.stringify(observePan145);
 observationOrientation1411();check(observeZoomTarget135===2&&JSON.stringify(observeCam135)===camera&&JSON.stringify(observePan145)===pan&&observeFocus135===focus,'rotation preserves camera, zoom and focus');
 document.getElementById('observeClean1411').click();
 check(observeClean1411&&getComputedStyle(quality).visibility==='hidden'&&getComputedStyle(document.getElementById('observeInfo135')).visibility==='hidden','hide controls');
 const tap=()=>{const r=canvas.getBoundingClientRect(),evt={clientX:r.left+r.width*.5,clientY:r.top+r.height*.12,pointerId:1,button:0,isPrimary:true,preventDefault(){}};observePointerDown145(evt);observePointerUp145(evt);};
 tap();check(!observeClean1411&&getComputedStyle(quality).visibility==='visible'&&observeFocus135===focus,'tap restores UI and tracking');
 observePositions135=[];tap();check(observeClean1411,'empty water tap hides controls');tap();check(!observeClean1411,'second tap restores controls');
 observePause135();check(observePaused135,'pause');tap();check(observeClean1411,'hide while paused');tap();check(!observeClean1411&&observePaused135,'restore while paused');
 document.getElementById('observeBtn10').click();check(!observeMode10&&quality.hidden&&!observeClean1411,'exit landscape');
 check(window.__smokeErrors.length===0,window.__smokeErrors.join('; '));document.body.dataset.smoke='PASS';
}catch(e){document.body.dataset.smoke='FAIL';document.body.dataset.smokeError=String(e.stack||e);}
})();
</script>
"""
# Reuse the exact game source, but do not inject the portrait test into this page.
landscape_source = source.replace(test, landscape_test, 1)
with tempfile.TemporaryDirectory() as tmp:
    for kind in ("short","long"):
        shutil.copyfile("app/src/main/assets/betta-"+kind+"-18.js",pathlib.Path(tmp)/("betta-"+kind+"-18.js"))
    path=pathlib.Path(tmp)/"landscape.html"
    path.write_text(landscape_source)
    result=subprocess.run([chrome,"--headless","--disable-gpu","--no-sandbox","--disable-dev-shm-usage","--no-first-run","--user-data-dir="+tmp+"/profile","--window-size=915,412","--virtual-time-budget=2000","--dump-dom",path.as_uri()],capture_output=True,text=True,timeout=60)
    match=re.search(r'<body[^>]*data-smoke="([^"]+)"[^>]*>',result.stdout)
    print("Landscape Chrome return:",result.returncode)
    if not match or match.group(1)!="PASS":
        print(match.group(0) if match else result.stdout[-3000:])
        print(result.stderr[-2000:])
        raise SystemExit(1)
    print("PASS: landscape layout, direct graphics buttons, camera preservation, clean view and paused tap recovery.")
