// Atlas color previews. Adapted from the Scapora Tycoon 0.14.18 portrait renderer.
// No population, breeding or game state is used here.
const AtlasColors=(()=>{
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function ease13(v){v=clamp(v,0,1);return v*v*(3-2*v)}
function raster11(w,h){let c=document.createElement("canvas");c.width=w;c.height=h;return c}
const bettaColors1414={
 'Rubin':['red','#c93449'], 'Black':['black','#292a34'], 'White Opaque':['white','#e9e9df'],
 'Yellow':['yellow','#f1cb45'], 'Orange':['orange','#f08a32'], 'Royal Blue':['blue','#355bd0'],
 'Steel Blue':['blue','#6889bd'], 'Turquoise':['blue','#25b6ac'], 'Copper':['blue','#b17d55'],
 'Gold Metallic':['yellow','#d7ad47'], 'Platinum':['white','#cbd8db'], 'Koi':['white','#e6c6a9'],
 'Galaxy':['blue','#425b99'], 'Dragon Scale':['red','#bc5d4f'], 'Butterfly':['red','#d34f62'],
 'Cambodian':['red','#d56c6c'], 'Bicolor':['blue','#5993bd']
};
const bettaRgbCache1414=new Map();
function bettaHex1414(col){let rgb=bettaRgbCache1414.get(col);if(!rgb){rgb=[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)];bettaRgbCache1414.set(col,rgb);}return rgb;}
function bettaMix1414(a,b,l){return [0,1,2].map(i=>Math.round(a[i]*(1-l)+b[i]*l));}
function bettaRgb1414(p,x,y,lum,row=p.short?11:10){
 let col=bettaColors1414[p.baseName]?.[1]||'#7397b7';
 if(p.metal==='copper')col='#b27a5c';else if(p.metal==='gold')col='#e2bc55';else if(p.metal==='platinum')col='#d9e3e1';
 const short=row===11,cx=short?.58:.62,cy=short?.47:.43,rx=short?.38:.23,ry=short?.26:.145;
 const oval=((x-cx)/rx)**2+((y-cy)/ry)**2,body=clamp((1.22-oval)/.5,0,1);
 let rgb=bettaHex1414(col);
 if(p.pattern==='koi'||p.pattern==='galaxy'){
  // Organic unequal blotches instead of a repeating spot grid. The underlying real texture remains visible.
  const v=p.variant||0,px=x+Math.sin(y*17+v)*.038,py=y+Math.cos(x*13+v)*.057;
  const patch=Math.sin(px*13+py*7+v)*.53+Math.cos(py*11-px*4+v*.63)*.34+Math.sin(px*23-py*6+v)*.13;
  const pale=bettaHex1414(p.pattern==='koi'?'#eadcc7':'#587fcb'),dark=bettaHex1414(p.pattern==='koi'?'#293135':'#263a60'),bright=bettaHex1414(p.pattern==='koi'?'#de613b':'#dac8c9');
  rgb=patch>0?bettaMix1414(pale,bright,clamp((patch-.09)/.16,0,1)):bettaMix1414(pale,dark,clamp((-patch-.25)/.17,0,1));
 }else if(p.pattern==='butterfly')rgb=bettaMix1414(rgb,bettaHex1414('#e8e9df'),(1-body)*clamp((.26-x)*12+Math.max(0,.15-y,y-.78)*5,0,1));
 else if(p.pattern==='cambodian')rgb=bettaMix1414(rgb,bettaHex1414('#ead3b9'),body*.95);
 else if(p.pattern==='bicolor')rgb=bettaMix1414(rgb,bettaHex1414('#d14c62'),1-body);
 if(p.metal==='dragon')rgb=bettaMix1414(rgb,bettaHex1414(lum>.45?'#e1e6e1':'#a7b3b7'),body*.96);
 return rgb;
}
const anatomy18={
 veil:[0,142,423,239,477,137],half:[1,163,431,249,483,159],
 crown:[2,163,430,245,484,159],double:[3,160,432,245,484,156],
 plakat:[0,166,391,153,464,152],hmpk:[1,159,402,165,470,149],
 ctpk:[2,162,405,167,469,149],dtpk:[3,158,400,165,466,149]
};
const female18=[
 [0,161,415,210,465,154],[1,176,410,193,459,167],
 [2,173,414,205,463,168],[3,170,414,202,465,164],
 [0,179,379,122,445,165],[1,173,397,153,459,161],
 [2,175,397,155,458,165],[3,168,396,134,457,155]
];
function paintBetta(rig,img){
 const {p,side,row,short,mark,eye,ey,y:axis,root}=rig;
 const cv=raster11(520,384),c=cv.getContext('2d',{willReadFrequently:true});
 const sx=side?522:0,sw=side?502:520;
 c.drawImage(img,sx,row*384,sw,384,side?10:0,0,sw,384);
 const pixels=c.getImageData(0,0,520,384),d=pixels.data;
 // Register the pigment field to the backbone instead of the atlas margins.
 const center=(root+eye)*.5,rx=(eye-root)*.61,ry=short?(side?68:59):(side?48:41);
 // Compute soft pigment at 1/5 resolution; scale detail, eye and alpha stay at full resolution.
 const pigment={...p,variant:mark*19.7},field=raster11(104,77),f=field.getContext('2d');
 const ink=f.createImageData(104,77),m=ink.data;
 const solid=p.pattern==='solid'&&p.metal!=='dragon';
 const plain=solid?bettaRgb1414(pigment,.5,.5,.65,short?11:10):null;
 if(!solid){
  for(let y=0;y<77;y++)for(let x=0;x<104;x++){
   const u=(x*5+2-center)/rx,v=(y*5+2-axis)/ry;
   const px=(short?.58:.62)+u*(short?.38:.23),py=(short?.47:.43)+v*(short?.26:.145);
   const color=bettaRgb1414(pigment,px,py,.65,short?11:10),i=(y*104+x)*4;
   m[i]=color[0];m[i+1]=color[1];m[i+2]=color[2];m[i+3]=255;
  }
  f.putImageData(ink,0,0);c.drawImage(field,0,0,520,385);
 }
 const dye=solid?null:c.getImageData(0,0,520,384).data;
 const galaxy=p.pattern==='galaxy',spark=mark*579;
 for(let y=0;y<384;y++){
  const rowTint=spark+Math.sin(y*.16+mark*54),edge=ease13(Math.min(y,383-y)/3);
  for(let x=0;x<520;x++){
   const i=(y*520+x)*4,alpha=d[i+3];
   if(alpha<28){d[i+3]=0;continue;}
   if((x-eye)**2+(y-ey)**2<12**2)continue;
   const lum=(d[i]*.21+d[i+1]*.72+d[i+2]*.07)/255;
   const light=.20+lum*lum*1.35,tint=(mark-.5)*.11+Math.sin(rowTint+x*.081)*.035;
   const shine=galaxy&&Math.sin(x*.47+y*.073+mark*45)*Math.cos(y*.57-x*.16)>.84?100:0;
   const glint=Math.max(0,lum-.79)*495;
   d[i]=d[i]*.075+((solid?plain[0]:dye[i])*(light-tint)+glint+shine*.45)*.925;
   d[i+1]=d[i+1]*.075+((solid?plain[1]:dye[i+1])*light+glint+shine)*.925;
   d[i+2]=d[i+2]*.075+((solid?plain[2]:dye[i+2])*(light+tint)+glint+shine)*.925;
   d[i+3]=alpha*ease13((alpha-28)/64)*edge;
  }
 }
 c.putImageData(pixels,0,0);cv.rig18=rig;return cv;
}
function betta(v,side,m,img){
 const short=v.sheet==="betta-short",ref=anatomy18[v.id];
 if(!ref)throw Error("Flossenform");
 const [row,y,,root,eye,ey]=side?female18[ref[0]+(short?4:0)]:ref;
 const pattern=({Koi:"koi",Galaxy:"galaxy",Butterfly:"butterfly",Cambodian:"cambodian",Bicolor:"bicolor"})[m.name]||"solid";
 const baseName=({Butterfly:"Rubin",Cambodian:"Rubin",Bicolor:"Royal Blue","Dragon Scale":"Rubin"})[m.name]||m.name;
 const metal=m.name==="Dragon Scale"?"dragon":"none";
 return paintBetta({p:{short,pattern,baseName,metal},side,row,y,root,eye,ey,short,mark:side?.68:.29},img);
}
function smallSpecies(v,side,m,img){
 const cv=raster11(480,220),ctx=cv.getContext("2d",{willReadFrequently:true});
 ctx.drawImage(img,0,(v.row+side)*220,480,220,0,0,480,220);
 const name=m.name;
 if(m.pigment&&(v.sheet==="livebearers"&&[0,4,6].includes(v.row)||v.sheet==="guppies-shrimp"&&v.row===0)){
  const pixels=ctx.getImageData(0,0,480,220);
  ctx.putImageData(ScaporaPigment.livebearer(pixels,v,side?"w":"m",m.pigment),0,0);
  return cv;
 }
 if(v.sheet==="guppies-shrimp"&&[4,6].includes(v.row)&&m.pigment){
  const pixels=ctx.getImageData(0,0,480,220);
  ctx.putImageData(ScaporaPigment.caridina(pixels,v.row,side?"w":"m",m.pigment),0,0);
  return cv;
 }
 if(v.sheet==="guppies-shrimp"&&v.row===2&&m.pigment){
  const pixels=ctx.getImageData(0,0,480,220);
  ctx.putImageData(ScaporaPigment.shrimp(pixels,side?"w":"m",m.pigment),0,0);
  return cv;
 }
 if(["Transparent","Wild","Crystal Black"].includes(name))return cv;
 const id=v.sheet+"/"+v.row,shrimp=id==="guppies-shrimp/2",bee=id==="guppies-shrimp/4";
 const data=ctx.getImageData(0,0,480,220),d=data.data;
 const palette=m.swatches.map(bettaHex1414);
 for(let i=0;i<d.length;i+=4){
  if(d[i+3]<8)continue;
  const x=(i/4%480)/480,y=Math.floor(i/1920)/220,l=(.21*d[i]+.72*d[i+1]+.07*d[i+2])/255;
  if((x>.82||((shrimp||bee)&&x>.68))&&l<.22)continue;
  let c=palette[0],w=.92,light=.24+l*1.1;
  if(shrimp){
   w=(name==="Blue Jelly"?.6:.92)*(1-.9*ease13((x-.74)/.11));
   if(name.includes("Rili"))w*=1-ease13((x-.23)/.09)*(1-ease13((x-.53)/.12));
  }else if(bee){
   if(name==="Crystal Red"){w=1-ease13((l-.30)/.4);light=.63+l*.9}
   if(name==="Snow White")light=.60+l*.48;
   if(name==="Blue Bolt")w=.2+.8*ease13((x-.30)/.5);
  }else if(id==="guppies-shrimp/0"){
   w=(side?.16:.52)+(side?.56:.44)*(1-ease13((x-.3)/.22));
   if(name==="Tuxedo"&&x>.33&&x<.64){c=palette[1];w=.94}
   if(name==="Cobra"&&Math.sin(135*x+Math.cos(29*y)*3)*Math.cos(71*y)>0.26)c=palette[1];
  }else if(id==="livebearers/0"){
   w=side?.22:.88;
   if(l<.2)w=.14;
   if(name==="Tiger"&&Math.sin(x*63+2*y)>.62)c=palette[1];
  }else if(name==="Sunset")c=bettaMix1414(palette[0],palette[1],ease13(x));
  else if(name==="Wagtail")c=palette[x<.29?0:1];
  else if(name==="Mickey Mouse"){
   const dot=(a,b,r)=>((x-a)/r)**2+((y-b)/r/2.18)**2<1;
   if(dot(.30,.5,.041)||dot(.26,.41,.023)||dot(.26,.59,.023))c=palette[1];
  }else if(name==="Koi-Schwertträger"){
   const patch=Math.sin(x*16+y*7)*.55+Math.cos(y*13-x*9)*.45;
   c=palette[patch>.2?0:patch<-.56?2:1];
  }
  w*=clamp((1-l)*4+.18,0,1);
  for(let k=0;k<3;k++)d[i+k]=d[i+k]*(1-w)+w*(c[k]*light+Math.max(0,l-.72)*195);
 }
 ctx.putImageData(data,0,0);return cv;
}
const sheets=new Map(),painted=new Map();
function source(sheet,url){
 if(!sheets.has(sheet)){
  const img=new Image();
  const ready=new Promise((ok,fail)=>{img.onload=()=>ok(img);img.onerror=()=>{sheets.delete(sheet);fail(Error("Illustration"))}});
  img.src=url;sheets.set(sheet,ready);
 }
 return sheets.get(sheet);
}
async function draw(canvas,v,sex,m,url){
 const side=Number(sex==="w"),key=JSON.stringify([v.sheet,v.row,side,m.name,m.pigment,m.swatches]);
 try{
  let bitmap=painted.get(key);
  if(!bitmap){
   const img=await source(v.sheet,url);
   if(!canvas.isConnected)return;
   bitmap=painted.get(key)||(v.sheet.startsWith("betta-")?betta(v,side,m,img):smallSpecies(v,side,m,img));
   painted.set(key,bitmap);
   if(painted.size>22)painted.delete(painted.keys().next().value);
  }
  const crop=ScaporaPigment.detailCrop(v,sex,canvas.dataset.part);
  const target=canvas.getContext("2d");
  if(crop)target.drawImage(bitmap,...crop,0,0,canvas.width,canvas.height);
  else target.drawImage(bitmap,0,0,canvas.width,canvas.height);
  canvas.parentNode.classList.add("ready");
 }catch(error){console.warn("Farbansicht nicht verfügbar",error);canvas.remove()}
}
// One base per sex, shared by every colour. Limit the full-size cache to two pairs.
const pairs=new Map();
async function drawPair(canvas,p,side,m,url){
 const key=JSON.stringify([url,p.model,p.rect,side,m.pigment]);
 try{
  let bitmap=pairs.get(key);
  if(!bitmap){
   const img=await source(p.sheet,url);
   if(!canvas.isConnected)return;
   if(img.naturalWidth!==p.width||img.naturalHeight!==p.height)throw Error("Bildmaße");
   const [left,top,w,h]=p.rect||[0,p.top,p.width/2,p.rowHeight];
   bitmap=raster11(w,h);
   const ctx=bitmap.getContext("2d",{willReadFrequently:true});
   ctx.drawImage(img,left+(side==="m"?0:w),top,w,h,0,0,w,h);
   const pixels=ctx.getImageData(0,0,w,h);
   ctx.putImageData(p.rect?ScaporaPigment.colorView(pixels,p.model,side,m.pigment):ScaporaPigment.tint(pixels,side,m.pigment),0,0);
   pairs.set(key,bitmap);
   if(pairs.size>4)pairs.delete(pairs.keys().next().value);
  }
  const w=bitmap.width,h=bitmap.height,zoom=canvas.dataset.zoom==="1";
  const crop=ScaporaPigment.detailCrop(p,side,canvas.dataset.part)||[0,zoom?h*.11:0,zoom?w*.43:w,zoom?h*.72:h];
  canvas.getContext("2d").drawImage(bitmap,...crop,0,0,canvas.width,canvas.height);
  canvas.parentNode.classList.add("ready");
 }catch(error){
  if(!canvas.isConnected)return;
  console.warn("Farbansicht nicht verfügbar",error);
  const el=canvas.parentNode;
  el.classList.add("missing");el.textContent="Farbansicht nicht verfügbar";
 }
}
return {draw,drawPair};
})();
