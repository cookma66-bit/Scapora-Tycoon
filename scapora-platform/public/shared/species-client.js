/* Scapora Species v1: shared read-only catalog client, no game rules. */
(function(root){
"use strict";
const categories=["fish","shrimp","snail","cray","plant"]; // crab requires coordinated consumer upgrade
const factKeys=["origin","habitat","lifespan","tankDimensions","groupSize","compatibility","sexDifferences","difficulty","zone","specialNotes"];
// Resolve approved sheet coordinates locally. Older clients ignore new model IDs.
const frames={"sc-0008":["danio","fish-pairs",1254,1254,[0,24,627,274],true,["gold","leopard","stripe"]],"sc-0015":["nerite","plates-shells",1254,1254,[627,56,627,340],false,["tiger","zebra"]],"sc-0016":["tylo","plates-shells",1254,1254,[0,420,627,386],false,["foot"]],"sc-0017":["cray","plates-fans",1024,1536,[0,54,1024,410],false,["natural","orange"]],"sc-0018":["molly","fish-pairs",1254,1254,[0,310,627,278],true,["dalm","dust","plain"]],"sc-0021":["cory","fish-pairs",1254,1254,[0,593,627,312],true,["albino","bronze"]],"sc-0022":["honey","fish-pairs",1254,1254,[0,909,627,335],true,["honey","wild"]],"sc-0024":["ram","plates-shells",1254,1254,[627,420,627,386],false,["shell"]],"sc-0025":["horn","plates-shells",1254,1254,[0,840,627,374],false,["band"]],"sc-0007":["neon","plates-schools",1086,1448,[0,45,543,280],false,["albino","diamond","gold","original"]],"sc-0027":["cardinal","plates-schools",1086,1448,[543,45,543,280],false,["gold","original"]],"sc-0031":["harlequin","plates-schools",1086,1448,[0,1118,543,275],false,["black","blue","gold","original"]],"sc-0033":["ramirezi","ramirezi",1536,512,[0,0,768,512],true,["black","electric","gold","wild"]]};
const fanModels={"sc-0035":["bamboo",550,428],"sc-0036":["gabon",1030,494]};
const shrimpRows={"sc-0002":2,"sc-0013":4,"sc-0014":6};
function hasShrimpViews(x){
 const v=x?.illustration?.views?.[0];
 return !!(v?.sheet==="guppies-shrimp"&&v.row===shrimpRows[x.id]&&x.morphs[0]?.pigment&&x.facts?.sexDifferences?.value);
}
const displayPlates={"sc-0028":["ember",30,266],"sc-0029":["galaxy",310,260],"sc-0030":["chili",575,250],"sc-0032":["pearl",830,320],"sc-0034":["rainbow",1160,310]};
// The last four values identify the original portrait for older clients and side views.
const detailPlates={
 "sc-0003":["trumpet",0,0,0,56,627,340],
 "sc-0005":["pygmy",68,266,0,64,512,291],
 "sc-0011":["oto",670,282,512,438,512,288],
 "sc-0012":["saddle",973,184,0,1240,512,170],
 "sc-0020":["panda",340,321,512,64,512,291],
 "sc-0023":["siam",0,0,512,800,512,280],
 "sc-0026":["plainkuhli",1200,192,512,1240,512,170],
 "sc-0037":["assassin",0,0,627,840,627,374]
};
function colorView(x,part){
 const frame=detailPlates[x?.id];
 if(frame&&x.detailModel===frame[0]){
  const [model,y,h]=frame;
  const dorsal=["pygmy","panda","oto"].includes(model);
  if(!h||dorsal&&part==="side"){
   const {sheet,width,height,rect}=x.portrait;
   return {model:dorsal?model+"Side":model,sheet,width,height,rect:rect.slice(),paired:false};
  }
  return {model,sheet:"bottom-pairs",width:1024,height:1536,rect:[0,y,512,h],paired:true,dorsal};
 }

 const plate=displayPlates[x?.id];
 if(plate&&plate[0]===x.displayModel)return {model:plate[0],sheet:"display-pairs",width:1024,height:1536,rect:[0,plate[1],512,plate[2]],paired:true};
 const fan=fanModels[x?.id];
 if(fan&&x.portrait&&x.morphs[0]?.displayGroup==="tone"){
  return {model:fan[0],sheet:"plates-fans",width:1024,height:1536,rect:[0,fan[1],1024,fan[2]],paired:false};
 }
 if(!x?.colorModel)return x?.colorView;
 const f=frames[x.id];
 if(!f||f[0]!==x.colorModel)return;
 const [model,sheet,width,height,rect,paired]=f;
 return {model,sheet,width,height,rect:rect.slice(),paired};
}
const livePlates={"sc-0001":["guppies-shrimp",0,["cobra","full","grass","metal","mosaic","plain","tux","wild"]],"sc-0004":["livebearers",4,["bumble","calico","mouse","plain","sunset","sunwag","tux","wag"]],"sc-0006":["livebearers",0,["bar","blue","plain","star","tiger","tigre"]],"sc-0019":["livebearers",6,["berlin","green","koi","pine","plain","sunwag","tux","wag"]]};
function hasFinViews(x){
 const plate=livePlates[x?.id],v=x?.illustration?.views?.[0];
 return !!(plate&&v&&v.sheet===plate[0]&&v.row===plate[1]&&x.morphs[0]?.pigment&&x.facts?.sexDifferences?.value);
}
function validate(d){
 if(!d||d.schemaVersion!==1||!Number.isSafeInteger(d.revision)||d.revision<1||!Array.isArray(d.species)||d.species.length>10000)throw Error("Ungültige Katalogversion");
 const ids=new Set();
 const str=(s,max=500)=>typeof s==="string"&&s.trim().length>0&&s.length<=max;
 const range=(v,lo,hi)=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&n>=lo&&n<=hi)&&v[0]<=v[1];
 for(const x of d.species){
  if(!x||!/^sc-[0-9]{4,8}$/.test(x.id)||ids.has(x.id)||!str(x.name,100)||!str(x.scientificName,200)||!categories.includes(x.category)||!Array.isArray(x.aliases)||!x.aliases.every(a=>str(a,200))||!Array.isArray(x.morphs)||!x.morphs.every(m=>m&&/^m-[0-9]{3,8}$/.test(m.id)&&str(m.name,100))||new Set(x.morphs.map(m=>m.id)).size!==x.morphs.length||!Array.isArray(x.images)||!x.review||!["draft","partial","verified"].includes(x.review.status)||!Array.isArray(x.review.sources))throw Error("Ungültiger Art-Datensatz");
  ids.add(x.id);
  for(const m of x.morphs)if(m.swatches!=null&&(!Array.isArray(m.swatches)||!m.swatches.length||m.swatches.length>4||!m.swatches.every(v=>/^#[a-f0-9]{6}$/i.test(v))))throw Error("Farbmuster ungültig");
  for(const s of x.review.sources)if(!s||!str(s.title,200)||!/^https:\/\//.test(s.url)||!str(s.checkedAt,20))throw Error("Ungültige Quelle");
  for(const im of x.images)if(!im||!/^https:\/\//.test(im.url)||!str(im.credit)||!str(im.license)||!/^https:\/\//.test(im.licenseUrl))throw Error("Bildlizenz fehlt");
  for(const im of x.images){if(im.morphId!=null&&!x.morphs.some(m=>m.id===im.morphId))throw Error("Unbekannte Farbform beim Bild");}
  if(x.portrait!=null){
   const {sheet,width,height,rect,credit}=x.portrait;
   const sheets={"plates-shells":[1254,1254],"plates-fans":[1024,1536],"plates-schools":[1086,1448],"plates-show":[1536,1024],"plates-bottom":[1024,1536]};
   if(typeof sheet!=="string"||!Object.hasOwn(sheets,sheet)||width!==sheets[sheet][0]||height!==sheets[sheet][1]||!str(credit)||!Array.isArray(rect)||rect.length!==4||!rect.every(Number.isSafeInteger)||rect[0]<0||rect[1]<0||rect[2]<=0||rect[3]<=0||rect[0]+rect[2]>width||rect[1]+rect[3]>height)throw Error("Ungültiges Artbild");
  }
  if(x.screening!=null){
   const {limits,note,sourceUrls}=x.screening;
   if(!x.care||x.review.status==="draft"||!str(note)||!limits||typeof limits!=="object"||Array.isArray(limits)||!Array.isArray(sourceUrls)||!sourceUrls.length||!sourceUrls.every(u=>x.review.sources.some(s=>s.url===u)))throw Error("Vorprüfung ohne Quellen");
   for(const [k,v] of Object.entries(limits)){
    if(["liters","count","lengthCm","depthCm"].includes(k)){
     if(!Array.isArray(v)||v.length!==2||!Number.isSafeInteger(v[0])||v[0]<1||v[1]!==null&&(!Number.isSafeInteger(v[1])||v[1]<v[0])||k==="liters"&&v[0]<x.care.minTankLiters)throw Error("Ungültige Mindestgröße");
    }else if(!["temperatureC","ph","ghD","khD"].includes(k)||!range(v,0,({temperatureC:45,ph:14})[k]||80)||x.care[k]&&!range(v,...x.care[k]))throw Error("Ungültiger Prüfbereich");
   }
  }
  const pairs=x.morphs.filter(m=>m.pair!=null);
  if(pairs.length&&(pairs.length!==x.morphs.length||x.illustration||!x.facts?.sexDifferences?.value))throw Error("Unvollständiger Geschlechtervergleich");
  for(const m of x.morphs){
   if(m.aliases!=null&&(!Array.isArray(m.aliases)||!m.aliases.every(a=>str(a,100))))throw Error("Unbekannter Farbname");
   if(!m.pair)continue;
   const {sheet,width,height,top,rowHeight,sourceUrls,note,credit}=m.pair;
   const sheets={"ancistrus-classic":[1254,1254],"ancistrus-pattern":[1254,1254],"ancistrus-white":[2172,724]};
   if(typeof sheet!=="string"||!Object.hasOwn(sheets,sheet)||width!==sheets[sheet][0]||height!==sheets[sheet][1]||!Number.isSafeInteger(top)||!Number.isSafeInteger(rowHeight)||top<0||rowHeight<1||top+rowHeight>height||!str(note)||!str(credit)||!Array.isArray(sourceUrls)||!sourceUrls.length||!sourceUrls.every(url=>x.review.sources.some(s=>s.url===url)))throw Error("Ungültiges Bildpaar");
  }
  if(livePlates[x.id]&&x.morphs.some(m=>m.pigment!=null)){
   if(x.illustration&&(!Array.isArray(x.illustration.views)||x.illustration.views[0]?.sheet!==livePlates[x.id][0]||x.illustration.views[0]?.row!==livePlates[x.id][1]))throw Error("Falsche Flossenvorlage");
   for(const m of x.morphs){
    const c=m.pigment;
    if(!c||!str(m.colorNote)||!livePlates[x.id][2].includes(c.pattern)||![c.body,c.fin,c.eye,c.mark].every(v=>typeof v==="string"&&/^#[a-f0-9]{6}$/i.test(v)))throw Error("Ungültige Farbform");
   }
  }
  if((fanModels[x.id]||shrimpRows[x.id]>2)&&x.morphs.some(m=>m.displayGroup!=null||m.pigment!=null)){
   const fan=fanModels[x.id],v=x.illustration?.views?.[0];
   if(x.colorModel||x.colorView||x.category!=="shrimp")throw Error("Falsches Garnelenprofil");
   if(fan&&x.portrait&&(x.portrait.sheet!=="plates-fans"||JSON.stringify(x.portrait.rect)!==JSON.stringify([0,fan[1],1024,fan[2]])))throw Error("Falscher Fächerausschnitt");
   if(!fan&&x.illustration&&(v?.sheet!=="guppies-shrimp"||v.row!==shrimpRows[x.id]))throw Error("Falsche Garnelenansicht");
   for(const m of x.morphs){
    const c=m.pigment,group=m.displayGroup;
    const patterns=fan?(group==="tone"?["native","tint"]:[]):shrimpRows[x.id]===6?(group==="amano"?["clear","snow","lemon","orange"]:[]):group==="bee"?["bands","snow","vband","hino","mosura"]:group==="shadow"?["bolt","shadow","line","panda"]:[];
    if(!c||!str(m.colorNote)||!patterns.includes(c.pattern)||![c.body,c.mark].every(v=>typeof v==="string"&&/^#[a-f0-9]{6}$/i.test(v)))throw Error("Garnelenzeichnung ungültig");
   }
  }
  if(x.id==="sc-0002"&&x.morphs.some(m=>m.pigment!=null)){
   for(const m of x.morphs){
    const c=m.pigment;
    if(!c||!str(m.colorNote)||!["wild","solid","fire","rili","blueRili","stripe"].includes(c.pattern)||![c.body,c.mark].every(v=>typeof v==="string"&&/^#[a-f0-9]{6}$/i.test(v))||!Number.isFinite(c.opacity)||c.opacity<0||c.opacity>1)throw Error("Ungültige Garnelenfarbe");
   }
  }
  if(x.detailModel!=null){
   const f=detailPlates[x.id],snail=["trumpet","assassin"].includes(x.detailModel);
   if(!f||x.detailModel!==f[0]||x.category!==(snail?"snail":"fish")||x.portrait?.sheet!==(snail?"plates-shells":"plates-bottom")||JSON.stringify(x.portrait.rect)!==JSON.stringify(f.slice(3))||x.illustration||x.pigmentation||x.colorView||x.colorModel||x.displayModel||pairs.length||!str(x.facts?.sexDifferences?.value))throw Error("Detailvorlage ungültig");
   if(!x.morphs.length||x.morphs[0].legacyOnly)throw Error("Grundansicht fehlt");
   for(const m of x.morphs){
    if(m.legacyOnly===true&&x.id==="sc-0012"&&m.id==="m-002"&&!m.pigment)continue;
    const pattern=x.detailModel==="panda"&&m.id==="m-002"?"snow":x.detailModel==="siam"&&m.id==="m-002"?"pale":"natural";
    if(m.legacyOnly||!str(m.colorNote)||m.pigment?.pattern!==pattern||!["body","mark","fin","eye"].every(k=>/^#[a-f0-9]{6}$/i.test(m.pigment[k])))throw Error("Detailfarben ungültig");
   }
  }
  if(x.displayModel!=null||x.morphs.some(m=>m.displayGroup==="intensity")){
   if(!str(x.displayModel,30)||displayPlates[x.id]?.[0]!==x.displayModel||x.category!=="fish"||!x.portrait||x.colorView||x.colorModel||pairs.length||x.illustration||x.pigmentation||!str(x.facts?.sexDifferences?.value)||x.morphs.length!==2)throw Error("Fischvergleich unvollständig");
   for(const [i,m] of x.morphs.entries()){
    if(m.displayGroup!=="intensity"||!str(m.displayName,50)||!str(m.colorNote)||m.pigment?.pattern!==(i?"intense":"normal")||!["body","bodyW","fin","finW","eye","mark"].every(key=>/^#[a-f0-9]{6}$/i.test(m.pigment[key])))throw Error("Farbintensität ungültig");
   }
  }
  if(x.colorModel!=null&&(!str(x.colorModel,40)||x.colorView!=null||!colorView(x)))throw Error("Unbekanntes Farbmodell");
  if(x.colorView!=null||x.colorModel!=null){
   
   const f=frames[x.id],p=colorView(x);
   if(!f||!x.portrait||pairs.length||x.illustration||!x.morphs.length||p.paired&&!str(x.facts?.sexDifferences?.value)||JSON.stringify([p.model,p.sheet,p.width,p.height,p.rect,p.paired])!==JSON.stringify(f.slice(0,6)))throw Error("Farbvorlage ungültig");
   for(const m of x.morphs){
    const c=m.pigment;
    if(!str(m.colorNote)||!c||!f[6].includes(c.pattern)||![c.body,c.fin,c.eye,c.mark].every(v=>typeof v==="string"&&/^#[a-f0-9]{6}$/i.test(v)))throw Error("Farbwerte ungültig");
   }
  }
  if(x.pigmentation!=null){
   const p=x.pigmentation;
   if(!pairs.length||p.model!=="ancistrus-v1"||p.sheet!=="ancistrus-white"||p.width!==2172||p.height!==724||p.rowHeight!==676||p.top!==24)throw Error("Unbekannte Farbvorlage");
   for(const m of x.morphs){
    const c=m.pigment;
    if(!c||!["plain","spots","marble"].includes(c.pattern)||![c.body,c.fin,c.eye,c.mark].every(v=>typeof v==="string"&&/^#[a-f0-9]{6}$/i.test(v)))throw Error("Ungültige Farbebenen");
   }
  }
  if(x.illustration!=null){
   const {credit,views,sourceUrls}=x.illustration;
   if(!str(credit)||!Array.isArray(views)||!views.length||views.length>32||new Set(views.map(v=>v?.id)).size!==views.length)throw Error("Illustrationsnachweis fehlt oder Ansichten ungültig");
   const sourced=Array.isArray(sourceUrls)&&sourceUrls.length&&sourceUrls.every(url=>x.review.sources.some(s=>s.url===url));
   for(const v of views){
    if(!v||!str(v.id,32)||!/^[a-z0-9-]+$/.test(v.id)||!Number.isInteger(v.row)||v.row<0)throw Error("Illustrationsausschnitt ungültig");
    if(["betta-short","betta-long"].includes(v.sheet)){
     if(v.row>3||!sourced||!str(v.name,80)||!str(v.group,40)||!str(v.description,500))throw Error("Flossenform unvollständig");
    }else if(!["guppies-shrimp","livebearers"].includes(v.sheet)||v.row>6||v.row%2||views.length!==1||v.id!=="standard")throw Error("Unbekannte Illustration");
   }
  }
  if(x.facts!=null){if(typeof x.facts!=="object"||Array.isArray(x.facts))throw Error("Ungültige Zusatzinformationen");for(const [k,f] of Object.entries(x.facts)){if(!factKeys.includes(k))throw Error("Unbekanntes Zusatzfeld");if(f===null)continue;if(x.review.status==="draft"||!f||!str(f.value,5000)||!Array.isArray(f.sourceUrls)||!f.sourceUrls.length||!f.sourceUrls.every(u=>x.review.sources.some(s=>s.url===u)))throw Error("Zusatzfeld ohne geprüfte Quelle: "+k);}}
  if(x.description!==null&&!str(x.description,5000))throw Error("Beschreibung ungültig");
  if(x.review.status==="draft"&&x.care!==null)throw Error("Ungeprüfte Haltungswerte dürfen nicht publiziert werden");
  if(x.review.status!=="draft"&&(!x.review.sources.length||!x.care))throw Error("Quellen fehlen");
  if(x.care){const c=x.care;for(const [k,lo,hi] of [["temperatureC",0,45],["ph",0,14],["ghD",0,80],["khD",0,80]])if(c[k]!=null&&!range(c[k],lo,hi))throw Error("Ungültiger Wertebereich: "+k);for(const k of ["minTankLiters","adultSizeCm"])if(c[k]!=null&&(!Number.isFinite(c[k])||c[k]<=0))throw Error("Ungültige Größe");}
 }
 return d;
}
function readCached(storage,key="scapora.species.v1"){try{return validate(JSON.parse(storage.getItem(key)))}catch{return null}}
async function refresh(url,{storage=null,key="scapora.species.v1",current=null,signal}={}){
 let cached=current|| (storage?readCached(storage,key):null);
 try{const response=await fetch(url,{cache:"no-cache",signal});if(!response.ok)throw Error("HTTP "+response.status);const d=validate(await response.json());if(cached&&d.revision<cached.revision)return {data:cached,status:"cached",error:"Ältere Serverversion ignoriert"};if(storage)try{storage.setItem(key,JSON.stringify(d))}catch{}return {data:d,status:"online"};}
 catch(e){if(cached)return {data:cached,status:"cached",error:String(e.message||e)};throw e}
}
const normalizeTerm=s=>s.toLocaleLowerCase("de").replace(/[-·]/g," ").replace(/\s+/g," ").trim();
function matchMorph(x,query){
 const q=normalizeTerm(query);
 if(!q)return null;
 const names=[x.name,x.scientificName,...(x.aliases||[])].map(normalizeTerm);
 const terms=q.split(" ").filter(t=>!names.some(n=>n.split(" ").includes(t)));
 const full=m=>m.legacyOnly?[]:[m.name,...(m.aliases||[])].map(normalizeTerm);
 return x.morphs.find(m=>full(m).includes(q))||x.morphs.find(m=>full(m).some(a=>a.includes(q)))||
  (terms.length&&terms.length<q.split(" ").length?x.morphs.find(m=>full(m).some(a=>terms.every(t=>a.includes(t)))):null);
}
function select(data,{category="all",query="",favorites=null,reviewedOnly=false}={}){
 const q=normalizeTerm(query);
 return data.species.filter(x=>(category==="all"||x.category===category)&&(!favorites||favorites.includes(x.id))&&(!reviewedOnly||x.review.status!=="draft")&&
 (!q||normalizeTerm([x.name,x.scientificName,...(x.aliases||[]),...x.morphs.flatMap(m=>[m.name,...(m.aliases||[])]),...(x.illustration?.views||[]).flatMap(v=>[v.name,v.group,v.id==="standard"?"":v.id])].join(" ")).includes(q)||matchMorph(x,q)))
 .sort((a,b)=>a.name.localeCompare(b.name,"de"));
}

// Compare only published screening constraints. There is deliberately no authorization path here.
function screen(catalog,id,tank={}){
 const x=catalog.species.find(s=>s.id===id);
 const limits=x?.screening?.limits,missing=[],outside=[],invalid=[];
 if(!limits||x.review.status==="draft"||!Object.keys(limits).length)
  return {state:"manual",missing,outside,invalid,approved:false};
 for(const [key,[lo,hi]] of Object.entries(limits)){
  const v=tank?.[key];
  if(v==null||v===""){missing.push(key);continue}
  if(!Number.isFinite(v)||v<0||key==="ph"&&v>14||key==="count"&&!Number.isSafeInteger(v)||["liters","count","lengthCm","depthCm"].includes(key)&&v===0){invalid.push(key);continue}
  if(v<lo||hi!==null&&v>hi)outside.push(key);
 }
 if(tank?.liters>0&&tank.lengthCm>0&&tank.depthCm>0&&tank.heightCm>0&&tank.liters>tank.lengthCm*tank.depthCm*tank.heightCm/1000+1)invalid.push("liters");
 return {state:invalid.length?"invalid":outside.length?"outside":missing.length?"incomplete":"within",missing,outside,invalid,approved:false};
}
root.ScaporaSpecies={validate,readCached,refresh,select,screen,matchMorph,colorView,hasFinViews,hasShrimpViews};
})(typeof globalThis!=="undefined"?globalThis:this);
