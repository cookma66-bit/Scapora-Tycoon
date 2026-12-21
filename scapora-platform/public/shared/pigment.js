// Scapora pigment v1. The input is one unscaled transparent adult view.
// All coordinates describe the common 1086 x 676 crop, before any UI zoom.
(function(root){
"use strict";
const W=1086,H=676;
const sat=x=>x<=0?0:x>=1?1:x;
function smooth(x){x=sat(x);return x*x*(3-2*x)}
function hash(x,y,seed){
 let z=Math.imul(x,1597334677)^Math.imul(y,3812015801)^seed;
 z=Math.imul(z^(z>>>16),0x7feb352d);
 z=Math.imul(z^(z>>>15),0x846ca68b);
 return ((z^(z>>>16))>>>0)/4294967296;
}
function noise(x,y,s){
 const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
 return (hash(i,j,s)*(1-u)+hash(i+1,j,s)*u)*(1-v)+(hash(i,j+1,s)*(1-u)+hash(i+1,j+1,s)*u)*v;
}
function spots(x,y,seed){
 const u=x/35,v=y/29,i=Math.floor(u),j=Math.floor(v);
 const dx=(u-i-.2-.60*hash(i,j,seed))*35,dy=(v-j-.2-.60*hash(j,i,seed+1))*29;
 const r=3+4.8*hash(i,j,seed+9);
 return smooth((r*r-dx*dx-dy*dy)/(r*3)+.5);
}
function marble(x,y,seed){
 const v=noise(x/81,y/71,seed)*.52+noise(x/39,y/29,seed+4)*.26+
  noise(x/16,y/16,seed+2)*.14+noise(x/6,y/5,seed+3)*.08;
 return smooth((v-.43)/.125);
}
function rgb(hex){
 if(!/^#[\da-f]{6}$/i.test(hex))throw Error("Farbwert fehlt");
 const n=parseInt(hex.slice(1),16);return [n>>16,n>>8&255,n&255];
}
// Mutates RGB only. A single rendering supplies both whole and magnified views.
function tint(image,side,recipe){
 const {width,height,data:d}=image;
 if(width!==W||height!==H||d.length!==W*H*4||!["m","w"].includes(side))throw Error("Bildformat");
 const body=rgb(recipe.body),fin=rgb(recipe.fin),eye=rgb(recipe.eye),mark=rgb(recipe.mark);
 const pattern=recipe.pattern==="spots"?spots:recipe.pattern==="marble"?marble:null;
 if(!pattern&&recipe.pattern!=="plain")throw Error("Muster");
 const seed=side==="m"?532:811,cx=side==="m"?259:239,cy=355;
 for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p+=4){
  if(!d[p+3])continue;
  const dx=x-cx,dy=y-cy,dist=dx*dx+dy*dy;
  // Match the iris to the source socket. Preserve the actual black pupil and catchlight.
  if(dist<950){
   const iris=smooth((945-dist)/384)*smooth((d[p]-d[p+1]-6)/31);
   if(iris>0){
    const white=Math.min(d[p+1],d[p+2]),shine=white*white/255;
    const gain=(d[p]-white)/157;
    for(let k=0;k<3;k++)d[p+k]=d[p+k]*(1-iris)+(eye[k]*gain+shine+white*.15)*iris;
    if(iris>.98)continue;
   }
  }
  const lum=.25*d[p]+.60*d[p+1]+.15*d[p+2];
  const light=lum/201, shade=light*light, highlight=Math.max(0,lum-199)*1.12;
  // Soft boundaries for dorsal, pectoral, pelvic and caudal fin rays.
  const tail=smooth((x-818)/52);
  const dorsal=smooth((x-362)/84)*smooth((241-y-.17*Math.max(0,520-x))/25);
  const pec=smooth((x-225)/52)*smooth((580-x)/68)*smooth((y-403+.20*(x-300))/29);
  const pelvic=smooth((x-501)/53)*smooth((809-x)/99)*smooth((y-440+.18*(x-520))/32);
  const f=Math.max(tail,dorsal,pec,pelvic);
  const mask=pattern?pattern(x,y,seed):0;
  const glint=highlight+Math.max(0,lum-164)*.25;
  const socket=smooth((dist-520)/510);
  for(let k=0;k<3;k++){
   const base=body[k]+(fin[k]-body[k])*f;
   const val=base+(mark[k]-base)*mask;
   const pigment=val*shade+glint*(1-val/275);
   d[p+k]=socket*pigment+(1-socket)*d[p+k];
  }
 }
 return image;
}
// Fixed landmarks in the unscaled transparent master. Coordinates are local to the row.
const eyes={danio:[[81,140,17],[68,138,17]],molly:[[93,127,17],[79,123,17]],cory:[[125,171,18],[103,169,18]],honey:[[99,125,19],[88,128,19]],cray:[[326,115,16]]};
// Neocaridina plates face right. Apply the pigment before scaling.
function shrimp(image,side,c){
 const {width:w,height:h,data:d}=image;
 const female=side==="w",eye=female?340:343,ey=female?84:85;
 const b=rgb(c.body),m=rgb(c.mark),style=c.pattern;
 if(style==="wild")return image;
 const line=style==="stripe",rili=style==="rili"||style==="blueRili";
 for(let x=0;x<w;x++){
  let top=0;
  if(line)while(top<h&&d[(top*w+x)*4+3]<120)top++;
  for(let y=0;y<h;y++){
   const p=(y*w+x)*4;
   if(!d[p+3]||x>400||(x-eye)**2+(y-ey)**2<63)continue;
   const v=d[p]*.3+d[p+1]*.6+d[p+2]*.1;
   let ink=c.opacity*(female?1:.91),mark=0;
   if(rili){
    const t=x+(y-104)*.32+noise(x/7,y/7,7)*7;
    const window=smooth((t-131)/12)*smooth((244-t)/13);
    if(style==="blueRili")mark=window;
    ink*=1-window*(style==="blueRili"?.31:.98);
   }
   if(style==="fire")ink*=.12+.88*marble(x*4,y*5,35);
   if(line&&x>59&&x<320)mark=.97*smooth((12-(y-top))/5);
   ink*=(1-.62*smooth((y-142)/32))*(1-smooth((x-349)/49));
   const light=.05+(v/174)**1.39,glint=Math.max(0,v-166)*1.57;
   for(let k=0;k<3;k++){
    const a=b[k]+(m[k]-b[k])*mark;
    d[p+k]=d[p+k]*(1-ink)+ink*(a*light+glint);
   }
  }
 }
 return image;
}
// The tetra and rasbora masks follow the existing plate's colour channels.
function school(image,model,c){
 const {width:w,height:h,data:d}=image;
 if(c.pattern==="original")return image;
 const key=c.pattern,b=rgb(c.body),f=rgb(c.fin),m=rgb(c.mark),e=rgb(c.eye);
 const ras=model==="harlequin",cx=ras?83:72,cy=ras?151:161;
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){
  if(!d[p+3])continue;
  const r=d[p],g=d[p+1],a=d[p+2],v=.29*r+.59*g+.12*a;
  const eye=(x-cx)**2+(y-cy)**2<17**2;
  if(eye&&((ras&&(x-cx)**2+(y-cy)**2<105)||key==="diamond"||key==="gold"&&model==="neon"))continue;
  const fin=smooth((x-409)/48)+smooth((94-y)/36)+smooth((y-210)/36);
  const dark=smooth((110-v)/72);
  const red=smooth((r-Math.max(g,a)-18)/85);
  const stripe=smooth((a-r-12)/64);
  const fleck=key==="diamond"&&y<161&&x<365?hash(x>>2,y>>2,41):0;
  const shine=Math.max(0,v-185)*1.45;
  for(let k=0;k<3;k++){
   let col;
   if(eye&&!ras)col=e[k]*(.8+v/320)+shine;
   else if(ras){
    const pigment=key==="black"?smooth((x-59)/48)*(1-sat(fin)):0;
    const shade=key==="gold"?.66+v/391:.22+v/165;
    col=(b[k]+(f[k]-b[k])*sat(fin))*shade;
    col+=(m[k]-col)*Math.max(dark*smooth((x-195)/45),pigment*.42);
    col+=shine+Math.max(0,v-144)*.44;
   }else if(key==="diamond"){
    const sheen=smooth((x-36)/55)*smooth((157-y)/25)*smooth((v-38)/68);
    col=d[p+k]+(f[k]-d[p+k])*sheen*(.36+.63*fleck)+fleck*sheen*55;
   }else{
    col=b[k]+(f[k]-b[k])*stripe;
    col+=(m[k]-col)*red;
    col=col*(.66+v/406)+shine;
    col+=(d[p+k]-col)*sat(fin)*.63;
   }
   d[p+k]=col;
  }
 }
 return image;
}
function ramirezi(image,side,c){
 const {width:w,height:h,data:d}=image;
 const female=side==="w",cx=female?123:95,cy=female?255:253;
 const b=rgb(c.body),f=rgb(c.fin),m=rgb(c.mark),eye=rgb(c.eye);
 const wild=c.pattern==="wild",blue=c.pattern==="electric",black=c.pattern==="black";
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){
  if(!d[p+3])continue;
  const v=d[p],u=x-cx,t=y-cy,dist=u*u+t*t;
  if(dist<30*30){
   if(dist>148&&v>50&&v<207)for(let k=0;k<3;k++)d[p+k]=eye[k]*(.39+v/252)+Math.max(0,v-151);
   continue;
  }
  const fl=sat(smooth((x-467)/91)+smooth((148-y)/39)+smooth((y-(female?367:348))/52));
  const cheek=smooth((u-75)/200);
  const belly=female&&wild?smooth(1.25-((u-144)/112)**2-((t-81)/69)**2):0;
  const bar=smooth((31-Math.abs(u+.29*t))/15);
  const spot=smooth((1-((u-194)/39)**2-((t+41)/53)**2)*2.8);
  const ink=wild?Math.max(bar,spot,smooth((142-y)/39)*smooth((221-x)/36))*.95:0;
  const speck=smooth((v-201)/37)*smooth((u-47)/70)*(black?.57:1);
  const light=(v/176)**1.85;
  const flash=Math.max(0,v-213)*1.25;
  const orange=blue?smooth((149-u)/116)*smooth((-t-13)/65):0;
  for(let k=0;k<3;k++){
   let col=b[k];
   if(wild)col+=([85,154,166][k]-col)*cheek;
   col+=(f[k]-col)*fl;
   col+=(m[k]-col)*ink;
   col+=([255,112,148][k]-col)*belly;
   col+=([255,143,44][k]-col)*orange;
   col+=([108,232,255][k]-col)*speck*(wild||blue||black?1:.24);
   d[p+k]=light*col+flash;
  }
 }
 return image;
}
// Colour and detail geometry are evaluated on each unscaled plate.
function detailCrop(view,side,part){
 if(view.sheet==="bottom-pairs"){
  if(view.dorsal&&part==="body")return [65,Math.floor(view.rect[3]/2)-101,293,202];
  if(part==="head")return [0,38,151,117];
  if(part==="body")return [86,44,267,108];
 }
 if(view.model==="siam"){
  if(part==="head")return [0,85,175,134];
  if(part==="tail")return [311,68,201,187];
 }
 if(view.model==="trumpet"||view.model==="assassin"){
  const helena=view.model==="assassin";
  if(part==="head")return helena?[6,89,253,261]:[29,164,218,162];
  if(part==="shell")return helena?[202,63,402,218]:[194,16,422,210];
 }
 
 if(view.sheet==="display-pairs"){
  const h=view.rect[3];
  if(part==="head")return [0,Math.round(h*.23),189,Math.round(h*.61)];
  if(part==="fins")return [184,0,328,h];
  return null;
 }
 if(view.sheet==="guppies-shrimp"&&[2,4,6].includes(view.row)){
  if(part==="body")return [65,side==="w"?26:42,214,129];
  if(part==="head")return [222,14,177,128];
 }
 if(view.sheet==="plates-fans"){
  if(part==="fan")return view.model==="gabon"?[54,137,360,338]:[78,132,325,286];
  if(part==="shell")return [240,18,628,254];
 }
 return finCrop(view,side,part);
}
const flank=[[117,106],[139,105],[166,106],[184,106],[204,104],[230,103],[261,98],[283,97],[307,94]];
function caridina(image,row,side,c){
 const {width:w,height:h,data:d}=image;
 const female=side==="w",bee=row===4;
 const ex=bee?342:female?349:342,ey=bee?(female?61:67):(female?60:72);
 const b=rgb(c.body),m=rgb(c.mark),style=c.pattern;
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){
  if(!d[p+3]||x>397||(x-ex)**2+(y-ey)**2<72)continue;
  const v=.28*d[p]+.58*d[p+1]+.14*d[p+2];
  const fringe=1-smooth((x-338)/52);
  let fill=0,tone=0,light=1,shine=0;
  if(bee){
   const u=x+(y-79)*.145+noise(x/11,y/9,7)*3;
   const band=(at,r)=>smooth((r-Math.abs(u-at))/3);
   const dot=(at,cy,a,z)=>smooth((1-((u-at)/a)**2-((y-cy)/z)**2)*6);
   const cy=female?43:67,depth=female?92:54;
   const head=band(281,34);
   let color=0;
   if(style==="bands")color=Math.max(head,band(191,22),band(112,15));
   if(style==="vband")color=Math.max(head,band(113,14),band(192,28*(1-sat((y-cy)/depth))));
   if(style==="hino")color=Math.max(head,band(113,13),dot(190,cy+6,21,22));
   if(style==="mosura")color=Math.max(head*(1-dot(282,cy+14,11,8)),dot(110,cy+29,9,10));
   if(style==="shadow")color=smooth((u-58)/9);
   if(style==="line")color=(1-band(196,6))*smooth((u-69)/6);
   if(style==="panda")color=(1-Math.max(band(220,22),band(132,17),band(312,10)))*smooth((u-70)/8);
   if(style==="bolt")color=.1+.87*smooth((u-53)/252);
   tone=1-color;
   const edges=smooth((y-(female?124:110))/29);
   fill=fringe*(.98-.56*edges);
   light=.805+v/1780+(noise(x/6,y/5,79)-.5)*.11;
   if(style==="snow"||style==="bolt")fill=fringe*(1-.59*edges);
   shine=Math.max(0,v-172)*.32;
   if(color>.5)shine+=v*.051;
  }else{
   const snow=style==="snow",clear=style==="clear";
   let dash=0;
   if(female&&y>=90&&y<=110)for(const [ax,ay] of flank){
    if(Math.abs(x-ax)<9)dash=Math.max(dash,smooth((1-((x-ax)/8.1)**2-((y-ay)/2.3)**2)*2));
   }
   if(clear&&!dash)continue;
   tone=snow?.07*dash:Math.max(dash,smooth((122-v)/62)*.84);
   light=snow?.70+v/858:.58+v/390;
   fill=fringe*(clear?.86*dash:snow?.96:.81)*(1-.55*smooth((y-124)/48));
   shine=Math.max(0,v-197)*1.25;
  }
  for(let k=0;k<3;k++){
   const col=(b[k]+(m[k]-b[k])*tone)*light+shine;
   d[p+k]=d[p+k]*(1-fill)+col*fill;
  }
 }
 return image;
}
function fanShrimp(image,model,c){
 if(c.pattern==="native")return image;
 const {data:d,width:w,height:h}=image,b=rgb(c.body),m=rgb(c.mark),gabon=model==="gabon";
 const ex=gabon?311:298,ey=gabon?105:102;
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){
  if(!d[p+3]||(x-ex)**2+(y-ey)**2<19**2)continue;
  const v=d[p]*.3+d[p+1]*.6+d[p+2]*.1;
  const feather=smooth(((gabon?336:308)-x)/70)*smooth((y-120)/60);
  const amount=.95*(1-feather)*smooth((x-116)/100);
  if(!amount)continue;
  const shine=smooth((v-(gabon?116:174))/64);
  const light=.21+v/(gabon?129:168);
  for(let k=0;k<3;k++){
   const color=b[k]*light+(m[k]-b[k]*light)*shine;
   d[p+k]+=amount*(color-d[p+k]);
  }
 }
 return image;
}
// Eye centres and fin edges in the original transparent plate, left and right.
const displayBounds={
 ember:[[87,142,18,390,95,193],[64,143,18,358,92,207]],
 galaxy:[[80,143,17,391,91,188],[60,136,18,359,86,208]],
 chili:[[89,134,18,387,94,172],[66,134,18,360,87,195]],
 pearl:[[72,143,18,390,68,227],[64,147,18,380,75,225]],
 rainbow:[[78,164,17,391,74,236],[65,168,17,382,97,217]]
};
function displayFish(image,model,side,c){
 const {width:w,height:h,data:d}=image,female=side==="w";
 const [cx,cy,r,tail,back,belly]=displayBounds[model][+female];
 const b=rgb(female?c.bodyW:c.body),f=rgb(female?c.finW:c.fin),m=rgb(c.mark),e=rgb(c.eye);
 const pearl=model==="pearl",rainbow=model==="rainbow",dots=pearl||model==="galaxy";
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){
  if(!d[p+3])continue;
  const lum=.3*d[p]+.58*d[p+1]+.12*d[p+2];
  const eye=((x-cx)**2+(y-cy)**2)/(r*r);
  if(eye<1.04){
   const ring=smooth((eye-.28)*5)*(1-smooth((lum-195)/50));
   for(let i=0;i<3;i++)d[p+i]=lum*(1+ring*(e[i]/160-1));
   continue;
  }
  const along=(x-cx)/(tail-cx),edge=(along-.43)**2;
  const dorsal=smooth((back+edge*128+7-y)/15)*smooth((along-.2)*8);
  const lower=smooth((y-belly+edge*130+7)/16)*smooth((along-.27)*10);
  let fin=Math.max(smooth((x-tail+10)/24),dorsal,lower);
  if(pearl)fin=Math.max(.5*fin,smooth((y-cy+1)/50)*smooth((.8-along)*1.6));
  const fleck=dots?smooth((lum-(pearl?154:133))/61)*(pearl?1:1-fin):0;
  const band=pearl||model==="chili"?smooth((99-lum)/60)*(1-smooth((Math.abs(y-cy)-9)/17)):0;
  const mark=Math.max(fleck,band);
  const silver=smooth((lum-188)/68)*.83;
  const light=(rainbow?.91:.98)*(lum/155)**1.11;
  for(let i=0;i<3;i++){
   const base=b[i]+(f[i]-b[i])*fin;
   const tone=band>0&&pearl?lum*.58:(base+(m[i]-base)*mark)*light;
   d[p+i]=tone+(lum-tone)*silver;
  }
 }
 return image;
}
// Eye centres in source pixels. Dorsal views have a second visible eye.
const detailEyes={
 pygmy:[[93,113,169,12],[71,112,168,12]],panda:[[92,120,199,15],[70,120,199,15]],oto:[[92,100,183,15],[70,98,184,15]],
 saddle:[[54,101,0,7],[44,101,0,7]],plainkuhli:[[54,104,0,7],[44,105,0,7]],
 pygmySide:[[96,168,0,16]],pandaSide:[[107,162,0,15]],otoSide:[[77,152,0,13]],siam:[[73,162,0,12]],
 trumpet:[[157,262,0,4]],assassin:[[193,238,0,5]]
};
function bottomColor(image,model,side,c){
 const {width:w,height:h,data:d}=image;
 const b=rgb(c.body),m=rgb(c.mark),f=rgb(c.fin),e=rgb(c.eye);
 const [cx,cy,other,r]=detailEyes[model][side==="w"?1:0]||detailEyes[model][0];
 const shell=model==="trumpet"||model==="assassin",loach=model==="saddle"||model==="plainkuhli";
 const snow=c.pattern==="snow",panda=model==="panda"||model==="pandaSide";
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){
  if(!d[p+3])continue;
  const lum=.3*d[p]+.58*d[p+1]+.12*d[p+2],dy=other?Math.min(Math.abs(y-cy),Math.abs(y-other)):Math.abs(y-cy);
  const dist=((x-cx)**2+dy**2)/(r*r);
  if(dist<1.12){
   const ring=smooth((dist-.34)*4)*(1-smooth((lum-195)/55));
   for(let i=0;i<3;i++)d[p+i]=lum+ring*(e[i]*.78-lum);
   continue;
  }
  let fin=0,mark=0,light=lum/164;
  if(shell){
   const foot=model==="trumpet"?221+.21*Math.max(0,x-214):212+.35*Math.max(0,x-210);
   fin=Math.max(smooth((y-foot+12)/21),smooth(((model==="trumpet"?173:129)-x)/24));
   if(model==="assassin"&&x<195&&y<211&&d[p+2]>d[p]*.8)fin=1;
   mark=smooth((148-lum)/89)*(1-fin);
   light=.44+.57*lum/156;
  }else if(loach){
   fin=Math.max(smooth((x-448)/17),smooth((y-124)/12)*smooth((146-x)/24),smooth((76-y)/15)*smooth((x-290)/40));
   mark=smooth((126-lum)/59);
   light=.69+.31*lum/150;
   if(model==="plainkuhli"){
    const belly=smooth((lum-107)/66)*.6;
    fin=Math.max(fin,belly);
    light+=.17;
   }
  }else{
   if(other){
    const edge=Math.abs(y-(cy+other)*.5);
    fin=Math.max(smooth((x-390)/38),smooth((edge-(panda?79:57))/20));
   }else{
    fin=Math.max(smooth((x-404)/32),smooth((88-y)/48),smooth((y-207)/25));
   }
   mark=smooth(((panda?100:111)-lum)/(panda?51:66));
   if(panda)fin*=1-mark;
   if(snow){
    mark=0;
    light=.91+.105*lum/155;
   }else if(c.pattern==="pale"){
    light=.86+.14*lum/160;
   }else light=.49+.51*lum/156;
  }
  const gloss=smooth((lum-201)/54);
  for(let i=0;i<3;i++){
   const tone=b[i]+(m[i]-b[i])*mark;
   const value=(tone+(f[i]-tone)*fin)*light;
   d[p+i]=value+(lum-value)*gloss;
  }
 }
 return image;
}
function colorView(image,model,side,c){
 if(Object.hasOwn(detailEyes,model))return bottomColor(image,model,side,c);
 if(Object.hasOwn(displayBounds,model))return displayFish(image,model,side,c);
 if(model==="bamboo"||model==="gabon")return fanShrimp(image,model,c);
 if(model==="ramirezi")return ramirezi(image,side,c);
 if(model==="neon"||model==="cardinal"||model==="harlequin")return school(image,model,c);
 const {width:w,height:h,data:d}=image;
 const b=rgb(c.body),f=rgb(c.fin),m=rgb(c.mark),e=rgb(c.eye),female=side==="w",seed=female?591:218;
 const eye=eyes[model]?.[Number(female)]||[-60,-60,1];
 const style=c.pattern;
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){
  if(!d[p+3])continue;
  const r=d[p],g=d[p+1],a=d[p+2],v=.28*r+.56*g+.16*a;
  let shade=1,mark=0,fin=0,glint=0;
  if(eyes[model]){
   const dx=x-eye[0],dy=y-eye[1],distance=(dx*dx+dy*dy)/(eye[2]*eye[2]);
   if(distance<1.15){
    if(style==="albino"&&v<168){
     const u=smooth((1.15-distance)*3);
     for(let k=0;k<3;k++)d[p+k]=d[p+k]*(1-u)+u*(e[k]*(.72+v/205)+v*.35);
    }
    continue;
   }
   if(model==="cray"){
    if(style==="orange")continue;
    shade=.19+v/173;
    mark=.62*marble(x*2.7,y*2.5,seed)+.32*smooth(1-Math.abs(y-146-.09*(x-400))/20);
    fin=.45*smooth((y-235)/75);
   }else{
    shade=(v/188)**1.68;
    glint=Math.max(0,v-195)*.94;
    fin=Math.max(smooth((x-440)/52),smooth((81-y)/33)*smooth((x-201)/70),smooth((y-h*.68)/52));
    if(model==="danio"){
     const field=smooth((x-117)/30);
     const stripe=field*smooth((169-v)/58);
     shade=shade*(1-stripe)+stripe*(.75+v/510);
     if(style==="leopard"){
      mark=spots(x*1.72,y*1.62,seed)*field;
      shade=(1-field)*shade+field*(.65+shade*.33+.14*noise(x/26,y/22,seed));glint*=.82;
     }else mark=stripe;
    }else if(model==="molly"){
     if(style==="dalm")mark=smooth((noise(x/38,y/30,seed)*.52+noise(x/13,y/13,seed+1)*.31+noise(x/6,y/6,seed+2)*.17-.52)*10);
     if(style==="dust")mark=smooth((x/w-.44+(noise(x/45,y/36,seed)-.5)*.51+(noise(x/9,y/9,seed)-.5)*.29)*5);
    }else if(model==="cory"){
     if(style==="bronze")mark=.91*smooth(1.38-((x-290)/162)**2-((y-155)/53)**2);
     else shade=.42+.63*shade;
    }else if(model==="honey"){
     if(style==="wild"&&!female)mark=smooth((y-148-(x-115)*.30)/19)*smooth((412-x)/96);
     else if(female){
      const stripe=smooth(1-Math.abs(y-130+(.02*(x-220)))/14)*smooth((x-110)/30)*smooth((482-x)/40);
      mark=.54*stripe;
      if(style==="wild")fin=.12+fin*.23;
     }
    }
   }
  }else if(model==="tylo"){
   if(r<96||r-g<52||g<a*1.2)continue;
   shade=r/235;glint=Math.max(0,g-125)*1.1;
  }else if(model==="ram"){
   const shell=smooth(1.2-(((x-354)/185)**2+((y-193)/176)**2-1)*6)*smooth((h-y-31)/34);
   if(x<192&&y>224&&r<110)continue;
   fin=shell;
   shade=.15+.85*(r/207)**1.9;
   mark=shell*.70*smooth((159-r)/74);
   glint=Math.max(0,g-97)*.86;
  }else if(model==="horn"||model==="nerite"){
   if(y>h*.7&&g>r*.68&&a>r*.40)continue;
   if(model==="nerite"&&x<158&&y>137)continue;
   const dark=smooth((124-v)/64);
   shade=.58+.47*v/(170-71*dark);
   fin=1;mark=dark;
   glint=Math.max(0,a-79)*.85;
   if(style==="tiger"){
    const u=(x-356)/204,t=(y-174)/147;
    const ring=Math.sqrt(u*u+t*t);
    const arc=Math.atan2(t,u);
    const jitter=noise(x/34,y/31,seed);
    mark=smooth((Math.cos(ring*37+arc*2+2*jitter)-.12)*2)*smooth((noise(x/18,y/21,seed)+.12*Math.sin(arc*25+ring*7)-.38)*8);
    shade=.85+v/760;
   }
  }
  for(let k=0;k<3;k++){
   const body=model==="honey"&&style==="wild"&&female?[184,157,120][k]:b[k];
   const base=body+(f[k]-body)*fin;
   const col=base+(m[k]-base)*mark;
   d[p+k]=col*shade+glint*(1-col/275);
  }
 }
 return image;
}
// Native 480 × 220 plates, each facing right. Coordinates precede any detail crop.
const rigs={
 "guppies-shrimp/0":[[443,100,11,166,107,279,139],[438,100,11,105,109,203,151]],
 "livebearers/0":[[436,109,15,134,115,258,150],[432,111,15,113,113,219,162]],
 "livebearers/4":[[436,113,14,132,129,223,181],[430,110,14,111,120,204,165]],
 "livebearers/6":[[444,119,11,186,122,298,158],[435,109,13,118,116,216,156]]
};
function finCrop(view,side,part){
 const rig=rigs[view.sheet+"/"+view.row]?.[Number(side==="w")];
 if(!rig)return null;
 const [,,,tail,,ax,ay]=rig;
 if(part==="anal")return [ax-86,Math.min(ay-62,108),172,112];
 if(part==="tail")return [0,0,Math.max(238,tail+69),220];
 return null;
}
function livebearer(image,view,side,c){
 const key=view.sheet+"/"+view.row,female=side==="w";
 const {width:w,height:h,data:d}=image;
 const [ex,ey,er,tail,axis]=rigs[key][Number(female)];
 const guppy=key==="guppies-shrimp/0",endler=key==="livebearers/0",platy=key==="livebearers/4",sword=key==="livebearers/6";
 const style=c.pattern,b=rgb(c.body),f=rgb(c.fin),m=rgb(c.mark),eye=rgb(c.eye);
 if(endler&&female||guppy&&female&&style==="wild")return image;
 const seed=female?43:91;
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){
  if(!d[p+3])continue;
  const r=d[p],g=d[p+1],a=d[p+2],v=.29*r+.6*g+.11*a;
  const eyeDist=(x-ex)**2+(y-ey)**2;
  if(eyeDist<er*er){
   if(v<34)for(let k=0;k<3;k++)d[p+k]=eye[k]*v/19;
   continue;
  }
  const u=(x-tail)/(ex-tail),dy=y-axis;
  const caudal=smooth((tail+5-x)/15);
  const back=platy?(female?82:86):sword?(female?78:85):guppy?(female?79:76):79;
  const top=smooth((back-y-14*smooth((u-.05)/.55))/10)*smooth((359-x)/38);
  const low=platy?(female?172:173):sword?(female?150:149):guppy?(female?147:133):143;
  const bottom=smooth((y-low+8)/10)*smooth((333-x)/36);
  const fin=Math.max(caudal,top,bottom);
  let ink=0,accent=0,amount=.96,light=.16+(v/185)**1.56,shine=Math.max(0,v-190)*1.08;
  if(guppy){
   const wings=Math.max(caudal,top);
   amount=female?.19+.53*wings:.52+.45*wings;
   if(style==="full"||style==="metal")amount=female?.53+.32*wings:.98;
   if(style==="metal")ink=smooth((v-160)/95)*.67*(1-caudal);
   if(style==="grass")ink=spots(x*3.1,y*3.1,seed)*wings;
   if(style==="mosaic")ink=marble(x*3.1,y*3.1,seed)*wings;
   if(style==="cobra")ink=smooth((Math.sin(x*.29+Math.sin(y*.33)*2.1)+Math.cos(y*.44+x*.16)-.38)*1.52)*smooth((418-x)/43);
   if(style==="tux")ink=smooth((x-tail)/14)*smooth((.61-u)*17)*(1-fin);
   if(style==="wild"){
    const dots=spots(x*.64,y*.75,seed)*smooth((405-x)/37)*smooth((x-118)/47);
    const wash=marble(x*2.7,y*2.3,seed)*smooth((410-x)/48)*smooth((x-92)/127);
    ink=dots;accent=wash;
    amount=.08+.84*Math.max(dots,accent);
   }
   if(!female)amount=Math.max(amount,.95*ink);
  }else if(endler){
   const flank=smooth((408-x)/35);
   const patch=smooth((96-v)/51);
   const center=smooth((25-Math.abs(dy+4))/10);
   light=.54+v/320;shine*=.52;
   if(style==="bar"||style==="tigre"){
    const bar=smooth((18+6*noise(x/12,y/21,27)-Math.abs(x-262+dy*.18))/11);
    ink=Math.max(bar*(.61+.39*center),patch*.39)*flank;
    accent=style==="bar"?smooth((x-278)/57):center;
   }else if(style==="tiger")ink=Math.max(smooth((Math.sin(.113*x+.6*Math.sin(y*.11))-.14)*2.1),patch*.45)*flank;
   else if(style==="star")ink=(1-smooth(x/370))*.65+patch*.33;
   else if(style==="blue"){ink=.49*patch;accent=smooth((x-287)/74)}
   else ink=patch;
   amount*=.73+.27*flank;
  }else{
   if(platy){
    light+=fin*smooth((133-v)/95)*.52;
    if(style==="mouse"){
     const dx=x-tail-17;
     ink=smooth((18-Math.hypot(dx,dy))/4);
     ink=Math.max(ink,smooth((10-Math.hypot(dx+16,Math.abs(dy)-15))/3));
    }
   }
   if(style==="sunset"||style==="sunwag")ink=(1-fin)*smooth((.88-u)/.83);
   if(style==="tux")ink=smooth((.79-u+.045*Math.sin(y*.11))*13)*smooth((u+.02)*14)*smooth((38-Math.abs(dy+4))/13)*(1-fin);
   if(style==="green")ink=.89*smooth((5-Math.abs(dy+8-u*3))/3)*(1-fin)*smooth((ex-x)/47);
   if(style==="pine")ink=.87*smooth((.66-u)*2.1)*(.44+.56*smooth((153-v)/45))+.17*smooth((154-v)/70);
   if(["calico","bumble","berlin","koi"].includes(style)){
    const scale=style==="bumble"?1.52:style==="berlin"?3.8:style==="koi"?.84:2.6;
    const field=marble(x*scale,y*scale,seed);
    const mask=smooth((ex-x)/48)*(1-fin*.81);
    ink=field*mask;
    if(style==="berlin"||style==="calico")ink*=smooth((noise(x/51,y/38,seed)-.31)*5);
    if(style==="bumble")ink*=.78+.22*field;
    if(style==="koi"||style==="calico"){
     accent=marble(x*.86,y*.83,seed+23);
     if(style==="koi")ink*=smooth((noise(x/54,y/39,seed+7)-.51)*6);
     else accent*=.51;
    }
   }
   if(sword&&!female&&x<tail&&y>146-.19*(x-tail)&&v<100)amount=.25;
  }
  const tint=Math.max(fin,accent);
  for(let k=0;k<3;k++){
   let col=b[k]+(f[k]-b[k])*tint;
   col+=(m[k]-col)*sat(ink);
   d[p+k]=d[p+k]*(1-amount)+(light*col+shine)*amount;
  }
 }
 return image;
}
root.ScaporaPigment=Object.freeze({tint,colorView,shrimp,livebearer,finCrop,caridina,detailCrop});
})(typeof globalThis!=="undefined"?globalThis:this);
