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
function colorView(image,model,side,c){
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
root.ScaporaPigment=Object.freeze({tint,colorView});
})(typeof globalThis!=="undefined"?globalThis:this);
