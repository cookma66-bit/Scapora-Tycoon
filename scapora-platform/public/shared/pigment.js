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
function colorView(image,model,side,c){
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
root.ScaporaPigment=Object.freeze({tint,colorView,shrimp});
})(typeof globalThis!=="undefined"?globalThis:this);
