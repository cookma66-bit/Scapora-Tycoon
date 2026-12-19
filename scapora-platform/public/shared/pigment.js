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
root.ScaporaPigment=Object.freeze({tint});
})(typeof globalThis!=="undefined"?globalThis:this);
