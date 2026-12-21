"use strict";
const $=id=>document.getElementById(id);
const api=new URL("../species/v1/catalog.json",location.href);
const artURL=sheet=>"../species/v1/art/"+sheet+".webp";
const catNames={all:"Alle",fish:"Fische",shrimp:"Garnelen",snail:"Schnecken",cray:"Krebse",plant:"Pflanzen"};
const sexes={m:"Männchen",w:"Weibchen",both:"Vergleich"};
const labels={origin:"Herkunft",habitat:"Lebensraum",lifespan:"Lebenserwartung",tankDimensions:"Beckenmaße",groupSize:"Gruppengröße",compatibility:"Vergesellschaftung",sexDifferences:"Geschlechtsunterschiede",difficulty:"Schwierigkeitsgrad",zone:"Aufenthaltszone",specialNotes:"Besonderheiten"};
let storage=null,favs=[],category="all",onlyFav=false,limit=36,updating=false,scrollYList=0;
try{
 storage=localStorage;
 const saved=JSON.parse(storage.getItem("atlas.favorites")||"[]");
 if(Array.isArray(saved))favs=saved.filter(x=>typeof x==="string");
}catch{}
let data=storage?ScaporaSpecies.readCached(storage):null;
if(data?.revision<3)data=null;
function esc(x){return String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
const stateName=x=>({draft:"Entwurf",partial:"Teilweise geprüft",verified:"Geprüft"})[x.review.status];
const active=()=>data?.species.find(x=>x.id===location.hash.slice(1).split("/")[0]);
const template=ScaporaSpecies.colorView;
const fins=ScaporaSpecies.hasFinViews;
const detailed=x=>fins(x)||ScaporaSpecies.hasShrimpViews(x);
const fanView=x=>x?.morphs?.[0]?.displayGroup==="tone"&&!!template(x);
const plateDetail=x=>fanView(x)||!!x?.displayModel||!!x?.detailModel;
const activeMorphs=x=>x.morphs.filter(m=>!m.legacyOnly);
function detailSections(x){
 const v=template(x);
 if(v.dorsal)return {side:"Seitenansicht",whole:"Draufsicht",body:"Körperbreite"};
 if(x.category==="snail")return {whole:"Ganzansicht",head:"Kopf",shell:"Gehäuse"};
 if(v.model==="siam")return {whole:"Ganzansicht",head:"Kopf",tail:"Schwanz"};
 return {whole:"Ganzansicht",head:"Kopf",body:"Bauchlinie"};
}
function detailChoices(x,button){
 const options=activeMorphs(x);
 const link=x.id==="sc-0012"?'<p><a href="#sc-0026">Zum Braunen Dornauge</a></p>':x.id==="sc-0026"?'<p><a href="#sc-0012">Zum Halbgebänderten Dornauge</a></p>':"";
 if(options.length===1)return "";
 const panda=x.detailModel==="panda",siam=x.detailModel==="siam";
 const title=panda?"Farbformen":siam?"Längsstreifen":x.category==="snail"?"Gehäusefarben":"Natürliche Farbtöne";
 const help=siam?"Die Stärke des Streifens kann sich beim selben Tier ändern.":panda?"Die helle Zuchtform lässt sich auch in der Seitenansicht vergleichen.":"Die Farben zeigen Beispiele für die natürliche Variation innerhalb der Art.";
 return '<div class="variants pairChoices"><div class="bar"><h2>'+title+'</h2><small>'+options.length+' Ansichten</small></div><p class="notice">'+help+'</p><div class="paint" role="group" aria-label="'+title+'">'+options.map(button).join("")+'</div>'+link+'</div>';
}

const sections=x=>x?.detailModel?detailSections(x):x?.displayModel?{whole:"Ganzansicht",head:"Kopf",fins:"Flossen"}:fanView(x)?{whole:"Ganzansicht",fan:"Fächer",shell:"Panzer"}:ScaporaSpecies.hasShrimpViews(x)?{whole:"Ganzansicht",body:"Hinterleib",head:"Kopf"}:{whole:"Ganzansicht",anal:"Afterflosse",tail:"Schwanz"};
const paired=x=>!!(template(x)||x?.morphs?.[0]?.pair||detailed(x));
const singleView=x=>template(x)?.paired===false;
function pairImage(x,m,sex,zoom=false,lazy=false){
 if(detailed(x))return sprite(x.illustration.views[0],sex,x,lazy,m,zoom);
 const p=template(x,zoom)||x.pigmentation||m.pair,half=p.rect?.[2]||p.width/2,row=p.rect?.[3]||p.rowHeight,left=sex==="m"?0:half;
 const crop=plateDetail(x)&&ScaporaPigment.detailCrop(p,sex,zoom);
 const head=zoom===true;
 const w=crop?crop[2]:head?half*.43:half,h=crop?crop[3]:head?row*.72:row,top=head?(p.top||0)+row*.11:p.top;
 const label=[x.name,m.displayName||m.name,...(singleView(x)||zoom==="side"?[]:[sexes[sex]]),head?"Kopfausschnitt":sections(x)[zoom]||"Ganzansicht"].join(" · ");
 if(template(x)||x.pigmentation){
  const scale=lazy?.42:1;
  return '<span class="sprite wide" style="--ratio:'+w+'/'+h+'"><canvas role="img" aria-label="'+esc(label)+'" width="'+Math.round(w*scale)+'" height="'+Math.round(h*scale)+'" data-species="'+x.id+'" data-side="'+sex+'" data-color="'+m.id+'" data-zoom="'+Number(head)+'" data-part="'+(plateDetail(x)&&zoom||'whole')+'"></canvas></span>';
 }
 return '<span class="sprite wide" style="--ratio:'+w+'/'+h+'"><img alt="'+esc(label)+'" '+(lazy?'loading="lazy"':'fetchpriority="high"')+' src="'+artURL(p.sheet)+'" style="width:'+100*p.width/w+'%;height:'+100*p.height/h+'%;left:'+(-100*left/w)+'%;top:'+(-100*top/h)+'%"></span>';
}
function comparison(x){
 const {morph,sex,zoom}=viewState(x);
 const single=singleView(x)||zoom==="side",dorsal=template(x)?.dorsal;
 const shown=sex==="both"?["m","w"]:[sex];
 const images=single?'<div class="portrait">'+pairImage(x,morph,"m",zoom)+'</div>':shown.map(k=>{
  const target=sex==="both"?k:"both";
  const label=target==="both"?"Beide vergleichen":sexes[k]+" einzeln anzeigen";
  return '<button class="portrait" data-portrait="'+target+'" aria-label="'+label+'">'+pairImage(x,morph,k,zoom)+'<span>'+sexes[k]+'</span></button>';
 }).join("");
 const mode=detailed(x)||plateDetail(x)?'<div class="choices" role="group" aria-label="Bildausschnitt">'+Object.entries(sections(x)).map(([k,label])=>'<button data-part-view="'+k+'" aria-pressed="'+(k===zoom)+'">'+label+'</button>').join("")+'</div>':'<button class="headToggle" data-zoom aria-pressed="'+zoom+'">'+(zoom?'Ganzes Tier zeigen':'Kopf vergrößern')+'</button>';
 const controls=Object.entries(sexes).map(([k,label])=>'<button data-sex="'+k+'" aria-pressed="'+(k===sex)+'">'+label+'</button>').join("");
 const button=m=>'<button data-morph="'+m.id+'" aria-pressed="'+(m.id===morph.id)+'">'+sample(m)+esc(m.displayName||m.name)+'</button>';
 const grouped=x.id==="sc-0013"&&morph.displayGroup;
 const choices=x.detailModel?"":grouped?[["bee","Bienengarnelen"],["shadow","Taiwan Bees · Caridina sp."]].map(([key,title])=>'<b style="flex-basis:100%;margin-top:8px">'+title+'</b>'+x.morphs.filter(m=>m.displayGroup===key).map(button).join("")).join(""):x.morphs.map(button).join("");
 const heading=x.displayModel?"Farbintensität":fanView(x)?"Natürliche Farbtöne":grouped?"Farben und Zeichnungen":"Farbformen";
 const note=x.displayModel?"Die beiden Ansichten zeigen, wie unterschiedlich kräftig die natürliche Färbung ausfallen kann. Beide gehören zur selben Farbform.":fanView(x)?"Die Farbtöne zeigen Beispiele innerhalb der Art. Aus der Farbe lässt sich keine eigene Zuchtlinie ableiten.":grouped?"Taiwan Bees sind eine eigene Zuchtgruppe mit Kreuzungsgeschichte. Sie stehen hier zum Vergleich. Die Muster sind Beispiele und erlauben keine sichere Aussage über Abstammung oder Zuchtgrad.":"";
 return '<div class="stage pairStage">'+(dorsal?mode:'')+(single?'':'<div class="choices" role="group" aria-label="Geschlechter vergleichen">'+controls+'</div>')+'<div class="portraits '+(zoom&&zoom!=="whole"&&zoom!=="side"?"heads":"whole")+'">'+images+'</div>'+(dorsal||single&&!plateDetail(x)?'':mode)+
 '<div class="caption" aria-live="polite">'+esc((morph.displayGroup==="shadow"?"Taiwan Bees · ":"")+morph.name+(x.displayModel&&morph.id==="m-001"?" · dezent":""))+'</div><p class="colorNote">'+esc((zoom==="side"?"Wähle die Draufsicht, um Männchen und Weibchen zu vergleichen. ": "")+(morph.colorNote||morph.pair?.note||""))+'</p><div class="credit">'+esc(morph.pair?.credit||x.portrait?.credit||x.illustration?.credit)+(template(x)||x.pigmentation||detailed(x)?" · Dynamisch eingefärbt":"")+' · Ausgewachsene Tiere</div></div>'+
 (x.detailModel?detailChoices(x,button):'<div class="variants pairChoices"><div class="bar"><h2>'+heading+'</h2><small>'+x.morphs.length+(x.displayModel?" Ansichten":" Varianten")+'</small></div>'+(note?'<p class="notice">'+note+'</p>':'')+'<div class="paint" role="group" aria-label="'+heading+'">'+choices+'</div></div>')+
 (singleView(x)?'':'<aside class="sexGuide"><h2>Woran erkenne ich das Geschlecht?</h2><p>'+esc(x.facts.sexDifferences.value)+'</p></aside>');
}
function viewState(x){
 const [,id,s,mid]=location.hash.slice(1).split("/");
 if(detailed(x)||plateDetail(x)){
  const part=location.hash.split("/")[4],options=sections(x);
  const initial=options.side&&s!=="m"&&s!=="w"?"side":"whole";
  return {morph:activeMorphs(x).find(m=>m.id===mid)||defaultMorph(x),view:plateDetail(x)?{id:"pair"}:x.illustration.views[0],sex:singleView(x)?"m":Object.hasOwn(sexes,s)?s:"both",zoom:Object.hasOwn(options,part)?part:initial};
 }
 if(paired(x))return {morph:x.morphs.find(m=>m.id===mid)||defaultMorph(x),view:{id:"pair"},sex:singleView(x)?"m":Object.hasOwn(sexes,s)?s:"both",zoom:!singleView(x)&&location.hash.split("/")[4]==="head"};
 const views=x.illustration.views;
 return {morph:x.morphs.find(m=>m.id===mid)||defaultMorph(x),view:views.find(v=>v.id===id)||views[0],sex:Object.hasOwn(sexes,s)?s:"m"};
}
// Original pixel coordinates. Fish/shrimp plates alternate sexes vertically.
// Betta plates pair them horizontally, with a two-pixel gutter.
function defaultMorph(x){
 const q=$("query").value.trim().toLowerCase();
 return ScaporaSpecies.matchMorph(x,q)||x.morphs.find(m=>m.name==="Royal Blue")||x.morphs[0];
}
function sample(m){
 const colors=(m.swatches||[]).filter(c=>/^#[a-f0-9]{6}$/i.test(c));
 return '<span class="swatch" aria-hidden="true" style="background:'+(colors.length>1?'linear-gradient(125deg,'+colors.join(',')+')':colors[0]||'transparent')+'"></span>';
}
function paint(root){
 for(const canvas of root.querySelectorAll("canvas[data-species]")){
  const {species,form,side,color}=canvas.dataset,x=data.species.find(s=>s.id===species);
  const m=x.morphs.find(m=>m.id===color);
  if(template(x)||x.pigmentation){
   const p=template(x,canvas.dataset.part)||x.pigmentation;
   AtlasColors.drawPair(canvas,p,side,m,artURL(p.sheet));continue;
  }
  const v=x.illustration.views.find(v=>v.id===form);
  if(v&&m?.swatches)AtlasColors.draw(canvas,v,side,m,artURL(v.sheet));
 }
}
function sprite(view,sex,x,lazy=false,m=defaultMorph(x),part=false){
 const female=sex==="w",betta=view.sheet.startsWith("betta-");
 let [width,height,left,top,w,h]=betta
  ?[1024,1536,female?522:0,384*view.row,female?502:520,384]
  :[480,1760,0,(view.row+Number(female))*220,480,220];
 const crop=part&&ScaporaPigment.detailCrop(view,sex,part);
 if(crop){left+=crop[0];top+=crop[1];w=crop[2];h=crop[3]}
 const canvas=m?.swatches?'<canvas width="'+(betta?520:w)+'" height="'+h+'" data-species="'+x.id+'" data-form="'+view.id+'" data-side="'+sex+'" data-color="'+m.id+'" data-part="'+(part||'whole')+'" aria-hidden="true"></canvas>':'';
 const desc=esc([x.name,view.name,m?.name,sexes[sex],part&&sections(x)[part]].filter(Boolean).join(" · "));
 return '<span class="sprite'+(betta?'':' wide')+'" style="--ratio:'+w+'/'+h+'"><img alt="'+desc+'" '+(lazy?'loading="lazy"':'fetchpriority="high"')+
  ' src="'+artURL(view.sheet)+'" style="width:'+100*width/w+'%;height:'+100*height/h+'%;left:'+(-100*left/w)+'%;top:'+(-100*top/h)+'%">'+canvas+'</span>';
}
function photo(im,name,detail=false){
 return '<span class="photo"><img alt="'+esc(name)+'" src="'+esc(im.url)+'" referrerpolicy="no-referrer" loading="lazy"></span>'+
 (detail?'<div class="credit">Foto von '+esc(im.credit)+' · <a target="_blank" rel="noopener noreferrer" href="'+esc(im.licenseUrl)+'">'+esc(im.license)+'</a></div>':'');
}
document.addEventListener("error",event=>{
 const img=event.target;
 if(!(img instanceof HTMLImageElement))return;
 const frame=img.closest(".sprite,.photo");
 if(frame){frame.classList.add("missing");frame.textContent="Bild fehlt"}
},true);
function gallery(x){
 if(paired(x))return comparison(x);
 const {view,sex,morph}=viewState(x),views=x.illustration.views;
 const shown=sex==="both"?["m","w"]:[sex];
 const controls=Object.entries(sexes).map(([k,label])=>'<button data-sex="'+k+'" aria-pressed="'+(k===sex)+'">'+label+'</button>').join("");
 const figures=shown.map(k=>{
  const compare=shown.length>1;
  return '<button class="portrait" data-portrait="'+(compare?k:"both")+'" aria-label="'+(compare?sexes[k]+' einzeln anzeigen':'Männchen und Weibchen vergleichen')+'">'+sprite(view,k,x,false,morph)+'<span>'+(compare?sexes[k]:'Beide vergleichen')+'</span></button>';
 }).join("");
 const choices=x.morphs.map(m=>'<button data-morph="'+m.id+'" aria-pressed="'+(m.id===morph.id)+'">'+sample(m)+esc(m.displayName||m.name)+'</button>').join("");
 const stage='<div class="stage"><div class="choices" role="group" aria-label="Ansicht">'+controls+'</div><div class="portraits">'+figures+'</div><div class="caption" aria-live="polite">'+esc([view.name,morph.name].filter(Boolean).join(" · "))+'</div>'+(morph.colorNote?'<p class="colorNote" aria-live="polite">'+esc(morph.colorNote)+'</p>':'')+'<div class="credit">KI-Illustration · Farben und Muster beispielhaft</div></div>'+
 '<div class="variants"><div class="bar"><h2>Farbvarianten</h2><small>'+x.morphs.length+' '+(x.morphs.length===1?"Variante":"Varianten")+'</small></div><div class="paint" role="group" aria-label="Farbvarianten">'+choices+'</div></div>';
 if(views.length===1)return stage;
 const buttons=views.map(v=>'<button data-form="'+v.id+'" aria-pressed="'+(v===view)+'" aria-label="'+esc(v.name)+'">'+sprite(v,sex==="w"?"w":"m",x,true,morph)+'<span class="label">'+esc(v.name)+'</span></button>').join("");
 return stage+'<div class="forms"><div aria-live="polite"><div class="bar"><h2>'+esc(view.name)+'</h2><small>'+esc(view.group)+'</small></div><p>'+esc(view.description)+'</p></div><div class="picker" role="group" aria-label="Flossenform">'+buttons+'</div></div>';
}
function plate(x,detail=false){
 const {width,height,sheet,rect:[left,top,w,h],credit}=x.portrait;
 const img='<span class="sprite wide" style="--ratio:'+w+'/'+h+'"><img alt="'+esc(x.name)+' · Beispielzeichnung" '+(detail?'fetchpriority="high"':'loading="lazy"')+' src="'+artURL(sheet)+'" style="width:'+100*width/w+'%;height:'+100*height/h+'%;left:'+(-100*left/w)+'%;top:'+(-100*top/h)+'%"></span>';
 return detail?'<div class="stage specimen">'+img+'<div class="credit">'+esc(credit)+' · Beispiel für Färbung und Gestalt</div></div>':'<span class="thumbnail plate">'+img+'<span class="tag">Illustration</span></span>';
}
const tankValues={},groupCounts={};
const checkLabels={temperatureC:"Temperatur (°C)",ph:"pH",ghD:"GH (°dH)",khD:"KH (°dKH)",liters:"Volumen (l)",lengthCm:"Länge (cm)",depthCm:"Tiefe (cm)",count:"Anzahl dieser Art"};
function outcome(x){
 const t={...tankValues,count:groupCounts[x.id]};
 const result=ScaporaSpecies.screen(data,x.id,t);
 const names=keys=>keys.map(k=>checkLabels[k]).join(", ");
 if(result.invalid.length)return "Eingabe prüfen · "+names(result.invalid);
 if(result.outside.length)return "Außerhalb der Richtwerte · "+names(result.outside);
 if(result.missing.length)return "Noch offen · "+names(result.missing);
 if(result.state==="manual")return "Die genaue Art ist noch offen.";
 return "Alle eingegebenen Werte liegen im Prüfbereich. Besatzdichte und Verträglichkeit bleiben offen.";
}
function precheck(x){
 if(!x.screening)return "";
 const {limits,note}=x.screening;
 const format=n=>String(n).replace(".",",");
 const fields=Object.entries(limits).map(([k,[lo,hi]])=>{
  const hint=hi===null?"ab "+format(lo):lo===hi?"genau "+lo:format(lo)+"–"+format(hi);
  const val=k==="count"?groupCounts[x.id]:tankValues[k];
  return '<label>'+checkLabels[k]+'<input type="text" inputmode="'+(k==="count"?"numeric":"decimal")+'" autocomplete="off" maxlength="9" data-check="'+k+'" value="'+(Number.isFinite(val)?val:"")+'"><small>'+hint+'</small></label>';
 }).join("");
 return '<section class="section check"><h2>Besatz-Vorprüfung</h2><p>'+esc(note)+'</p>'+(fields?
 '<details><summary>Mein Becken prüfen</summary><p>Vergleiche deine Werte mit den Richtwerten unter den Feldern. Bei unterschiedlichen Angaben verwenden wir engere Bereiche. Die Beckenwerte bleiben beim Artwechsel bis zum Neuladen erhalten.</p><div class="checkGrid">'+fields+'</div><p role="status" id="checkResult">'+outcome(x)+'</p><button type="button" data-clear>Alle Eingaben löschen</button></details>':'<p class="notice">Für dieses Sammelprofil ist keine automatische Prüfung möglich.</p>')+
 '<small>Eine automatische Besatzfreigabe ist ausgeschlossen. Prüfe auch Einrichtung, Filterleistung, Gruppengröße und Mitbewohner.</small></section>';
}
$("profile").addEventListener("input",e=>{
 const k=e.target.dataset?.check,x=active();
 if(!x||!Object.hasOwn(checkLabels,k))return;
 const value=e.target.value.trim().replace(",",".");
 const num=value===""?null:/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)?Number(value):NaN;
 if(k==="count")groupCounts[x.id]=num;else tankValues[k]=num;
 $("checkResult").textContent=outcome(x);
});
$("profile").addEventListener("click",e=>{
 if(!e.target.closest("[data-clear]"))return;
 for(const obj of [tankValues,groupCounts])for(const k of Object.keys(obj))delete obj[k];
 for(const input of $("profile").querySelectorAll("[data-check]"))input.value="";
 $("checkResult").textContent=outcome(active());
});
function card(x){
 const im=x.images.find(i=>!i.morphId),marked=favs.includes(x.id);
 const q=$("query").value.trim().toLowerCase();
 const views=x.illustration?.views||[];
 const view=views.find(v=>v.id===q||v.name?.toLowerCase()===q)||views.find(v=>v.name?.toLowerCase().includes(q)||v.group?.toLowerCase().includes(q))||views[0];
 const preview=im?photo(im,x.name):paired(x)?'<span class="thumbnail plate">'+pairImage(x,defaultMorph(x),"m",template(x)?.dorsal?"side":false,true)+'<span class="tag">'+(x.detailModel&&singleView(x)?'Details':fanView(x)?'Farbtöne':singleView(x)?'Farbformen':'♂ / ♀ vergleichen')+'</span></span>':view?'<span class="thumbnail">'+sprite(view,"m",x,true)+'<span class="tag">Illustration</span></span>':x.portrait?plate(x):'';
 const link="#"+x.id+(paired(x)&&q?(detailed(x)?"/standard/both/":"/pair/both/")+defaultMorph(x).id:view&&q?"/"+view.id+"/m/"+defaultMorph(x).id:"");
 return '<div class="row'+(preview?'':' compact')+'"><a href="'+link+'">'+preview+'<span class="cardText"><b>'+esc(x.name)+'</b><small>'+esc(x.scientificName)+'</small><span class="pill">'+stateName(x)+'</span></span></a><button class="fav" data-fav="'+x.id+'" aria-label="Merkliste: '+esc(x.name)+'" aria-pressed="'+marked+'">'+(marked?"★":"☆")+'</button></div>';
}
function renderList(){
 const hasDrafts=data.species.some(x=>x.review.status==="draft");
 $("sourceFilter").hidden=!hasDrafts;
 if(!hasDrafts)$("reviewed").checked=false;
 $("filters").innerHTML=Object.entries(catNames).filter(([k])=>k==="all"||data.species.some(x=>x.category===k)).map(([k,v])=>'<button data-cat="'+k+'" aria-pressed="'+(k===category)+'">'+v+'</button>').join("");
 $("favorites").setAttribute("aria-pressed",String(onlyFav));
 $("stats").textContent=data.species.length+" Artprofile · "+data.species.reduce((n,x)=>n+x.morphs.filter(m=>!m.legacyOnly).length,0)+" Farb- und Musteransichten · "+data.species.filter(x=>x.review.status!=="draft").length+" mit Quellen";
 const featured=data.species.find(x=>x.id==="sc-0009"&&x.illustration);
 $("feature").hidden=!featured||onlyFav||category!=="all"||!!$("query").value||$("reviewed").checked;
 if(!$("feature").hidden)$("feature").innerHTML='<a class="feature" href="#'+featured.id+'"><span><span class="eyebrow">Im Porträt</span><strong>'+esc(featured.name)+'</strong><i>'+esc(featured.scientificName)+'</i><span class="action">'+featured.illustration.views.length+' Flossenformen</span></span>'+sprite(featured.illustration.views[0],"m",featured)+'</a>';
 const rows=ScaporaSpecies.select(data,{category,query:$("query").value,favorites:onlyFav?favs:null,reviewedOnly:$("reviewed").checked});
 const visual=x=>Number(!!(x.illustration||x.portrait||x.images.some(i=>!i.morphId)));
 rows.sort((a,b)=>visual(b)-visual(a));
 $("count").textContent=rows.length+" Treffer";
 $("more").hidden=rows.length<=limit;
 $("list").innerHTML=rows.slice(0,limit).map(card).join("")||'<p class="muted empty">'+(onlyFav&&!favs.length?'Mit dem Stern merkst du dir eine Art.':'Keine passenden Arten gefunden.')+'</p>';
}
function profile(x){
 const care=x.care;
 const formatted=n=>String(n).replace(".",",");
 const range=(v,unit)=>v?v.map(formatted).join("–")+unit:null;
 const fields=care?[
  ["Temperatur",range(care.temperatureC," °C")],
  ["pH",range(care.ph,"")],
  ["GH",range(care.ghD," °dH")],
  ["KH",range(care.khD," °dKH")],
  ["Beckengröße",care.minTankLiters?formatted(care.minTankLiters)+" l":null],
  [x.category==="snail"?"Gehäusegröße":"Körpergröße",care.adultSizeCm?formatted(care.adultSizeCm)+" cm":null]
 ].filter(([,value])=>value!==null):[];
 const facts=[["Ernährung",care?.diet],["Fortpflanzung",care?.breeding],["Sozialverhalten",care?.social],...Object.entries(x.facts||{}).filter(([k])=>k!=="sexDifferences"||!paired(x)||singleView(x)).map(([k,f])=>[labels[k],f?.value])];
 const photos=x.images.filter(i=>!i.morphId).map(i=>photo(i,x.name,true)).join("");
 const morphPhotos=x.morphs.map(m=>{const im=x.images.find(i=>i.morphId===m.id);return im?'<div>'+photo(im,m.name,true)+'<b>'+esc(m.name)+'</b></div>':""}).join("");
 const section=(title,body)=>'<div class="section"><h2>'+title+'</h2>'+body+'</div>';
 return '<div class="heading"><span class="eyebrow">'+catNames[x.category]+'</span><span class="pill">'+stateName(x)+'</span></div><h1>'+esc(x.name)+'</h1><p class="muted latin">'+esc(x.scientificName)+'</p>'+
 (x.illustration||paired(x)?'<div id="gallery">'+gallery(x)+'</div>':x.portrait?plate(x,true):'')+photos+precheck(x)+
 section("Steckbrief",'<p>'+esc(x.description||"Die Beschreibung wird noch geprüft.")+'</p>'+
 (fields.length?'<div class="values">'+fields.map(([l,v])=>'<div class="value"><small>'+l+'</small><b>'+esc(v)+'</b></div>').join("")+'</div><p class="muted">'+esc(care.scope)+'</p>':'')+
 facts.filter(([l,v])=>l&&v).map(([l,v])=>'<h3>'+l+'</h3><p>'+esc(v)+'</p>').join("")+'<p class="notice">'+esc(x.review.note)+'</p>')+
 (!x.illustration&&!paired(x)&&x.morphs.length?section("Farbformen",'<div class="chips">'+x.morphs.map(m=>m.legacyOnly?'<a href="#sc-0026">Zum Braunen Dornauge</a>':'<span>'+sample(m)+esc(m.displayName||m.name)+'</span>').join("")+'</div><p class="notice">Farben und Zeichnungen können je nach Tier variieren.</p>'+(morphPhotos?'<div class="morphGrid">'+morphPhotos+'</div>':'')):'')+
 (x.review.sources.length?section("Quellen",x.review.sources.map(s=>'<p><a rel="noopener noreferrer" target="_blank" href="'+esc(s.url)+'">'+esc(s.title)+'</a><br><small>Geprüft am '+esc(s.checkedAt)+'</small></p>').join("")):'');
}
function render(){
 if(!data)return;
 const x=active();
 $("overview").hidden=!!x;
 $("detail").hidden=!x;
 document.title=(x?x.name:"Artenlexikon")+" · Scapora Atlas";
 if(!x){$("profile").replaceChildren();renderList();paint($("overview"));return}
 $("detailFav").textContent=favs.includes(x.id)?"★ Gemerkt":"☆ Merken";
 $("detailFav").setAttribute("aria-pressed",String(favs.includes(x.id)));
 $("profile").innerHTML=profile(x);paint($("profile"));
}
function mark(id){
 favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];
 try{storage.setItem("atlas.favorites",JSON.stringify(favs))}catch{$("status").textContent="Merkliste nur für diese Sitzung verfügbar."}
 render();
}
$("profile").addEventListener("click",e=>{
 const b=e.target.closest("button[data-portrait],button[data-sex],button[data-form],button[data-morph],button[data-part-view],button[data-zoom]"),x=active();
 if(!b||!x||(!x.illustration&&!paired(x)))return;
 const {view,sex,morph,zoom}=viewState(x),choice=b.dataset;
 const toggled=choice.zoom!==undefined;
 const part=choice.partView||zoom;
 const suffix=detailed(x)||plateDetail(x)?(part==="whole"&&!template(x)?.dorsal?"":"/"+part):paired(x)&&(toggled?!zoom:zoom)?"/head":"";
 history.replaceState(history.state,"","#"+[x.id,choice.form||view.id,choice.portrait||choice.sex||sex,choice.morph||morph.id].join("/")+suffix);
 const galleryEl=$("gallery"), scroll=galleryEl.querySelector(".paint")?.scrollTop||0;
 galleryEl.innerHTML=gallery(x);paint(galleryEl);const palette=galleryEl.querySelector(".paint");if(palette)palette.scrollTop=scroll;
 const selector=choice.partView?"[data-part-view]":choice.morph?"[data-morph]":choice.form?"[data-form]":"[data-sex]";
 galleryEl.querySelector(toggled?"[data-zoom]":selector+'[aria-pressed="true"]').focus({preventScroll:true});
 if(galleryEl.getBoundingClientRect().top<0)galleryEl.scrollIntoView({block:"start"});
});
$("filters").addEventListener("click",e=>{
 const b=e.target.closest("[data-cat]");
 if(!b)return;
 category=b.dataset.cat;limit=36;render();
 $("filters").querySelector('[aria-pressed="true"]').focus({preventScroll:true});
});
$("list").addEventListener("click",e=>{const b=e.target.closest("[data-fav]");if(b)mark(b.dataset.fav)});
$("overview").addEventListener("click",e=>{if(e.target.closest("a"))scrollYList=window.scrollY});
$("query").oninput=$("reviewed").onchange=()=>{limit=36;render()};
$("favorites").onclick=()=>{onlyFav=!onlyFav;limit=36;render()};
$("more").onclick=()=>{limit+=36;render()};
$("detailFav").onclick=()=>{if(active())mark(active().id)};
$("back").onclick=()=>{
 if(history.state?.fromList){history.back();return}
 history.replaceState(null,"",location.href.split("#")[0]);render();window.scrollTo(0,0);
};
window.addEventListener("hashchange",e=>{
 if(active()&&!new URL(e.oldURL).hash)history.replaceState({fromList:true},"",location.href);
 render();window.scrollTo(0,active()?0:scrollYList);
});
async function refresh(){
 if(updating)return;
 updating=true;$("refresh").disabled=true;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{
  const result=await ScaporaSpecies.refresh(api,{storage,current:data,signal:controller.signal});
  data=result.data;
  $("status").textContent=(result.status==="online"&&navigator.onLine?"Synchronisiert":"Lokaler Datenstand")+" · Revision "+data.revision;
  render();
 }catch{$("status").textContent="Katalog nicht erreichbar. Für den ersten Abruf brauchst du Internet."}
 finally{clearTimeout(timer);updating=false;$("refresh").disabled=false}
}
$("refresh").onclick=refresh;
render();refresh();
