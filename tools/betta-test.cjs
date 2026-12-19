const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const code=html.slice(html.indexOf('// 0.14.14 — Betta module:'),html.indexOf('\nbettaSetup1414();init04();'));
const c=vm.createContext({console,assert,createCanvas,loadImage});
vm.runInContext(`
${html.match(/^function ease13\(v\).*$/m)[0]}
const raster11=createCanvas,clamp=(v,l,h)=>Math.max(l,Math.min(v,h)),seed=id=>{let h=0;for(let ch of id)h=(h*31+ch.charCodeAt(0))>>>0;return h/4294967295;};
const colors={},species={betta:{name:'Kampffisch',colors:['Rubin','Royal Blue','Koi'],mature:120}},shopItems=[];
const mature=a=>a.age>=120, safe=t=>!t.bad,health=t=>t.bad?50:100,fits=t=>!t.bad, rnd=(l,h)=>l,esc=x=>String(x),log=()=>{},done=()=>{},note=()=>{},confirm=()=>true;
const ell11=(c,x,y,w,h,style)=>{c.fillStyle=style;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();};
let uid=0;const animal=(type,color,sex,age=150)=>({type,color,sex:sex||'m',age,id:'b'+(++uid),generation:0,parents:[],origin:'Kauf'});
const snapshot138=a=>({id:a.id,type:a.type,color:a.color,generation:a.generation}),validParent138=(a,type)=>a?.type===type&&species[type].colors.includes(a.color);
let s={day:1,tanks:[]};let T=()=>s.tanks[2];let select={};let document={getElementById:id=>select[id]};
const inventoryTankName133=(t,i)=>'Becken '+i;
`,c);
vm.runInContext(code,c);
vm.runInContext(`
bettaSetup1414();
assert.equal(species.betta.colors.length,17);
const m=bettaApply1414(animal('betta','Royal Blue','m'),bettaFounder1414('Royal Blue','half'));
const f=bettaApply1414(animal('betta','Royal Blue','w'),bettaFounder1414('Royal Blue','hmpk',true));
assert.equal(JSON.stringify(bettaBlueOdds1414(m,f)),JSON.stringify({'Steel Blue':25,'Royal Blue':50,Turquoise:25}));
const gametes=[0,.75],offspring=new Map();
for(const a of gametes)for(const b of gametes){let j=0;const g=bettaCross1414(m,f,()=>j++%2===0?a:b),child=bettaApply1414(animal('betta','Royal Blue','m'),g);offspring.set(child.color,(offspring.get(child.color)||0)+1);assert.equal(bettaPhenotype1414(child).short,false);assert.equal(bettaPhenotype1414(child).dumbo,true);assert(g.length.includes('l'));}
assert.equal(offspring.get('Royal Blue'),2);assert.equal(offspring.get('Steel Blue'),1);assert.equal(offspring.get('Turquoise'),1);
for(const [fin] of Object.entries(bettaFinOptions1414)){for(const color of species.betta.colors){const a=bettaApply1414(animal('betta',color,'m'),bettaFounder1414(color,fin));assert.equal(bettaPhenotype1414(a).fin,fin);assert.equal(a.color,color);assert(bettaValid1414(a.betta1414));}}
const old=animal('betta','Koi','w');const tank=(i,animals=[])=>({rackSlot:i,animals,liters:54,role09:'breed',plants:3,bettaBed139:true,hunger:20,temp:26,ph:7,gh:8});
s.tanks=[tank(0,[m]),tank(1,[f]),tank(2),tank(3,[old])];bettaInit1414();assert.equal(old.color,'Koi');assert.equal(bettaPhenotype1414(old).fin,'plakat');assert(bettaValid1414(old.betta1414));
select={bettaMale1414:{value:m.id},bettaFemale1414:{value:f.id}};assert.equal(bettaPairReason1414(T(),...bettaSelected1414(T())), '');
startBetta1414();assert.equal(s.tanks[0].animals.length,0);assert.equal(s.tanks[1].animals[0],f);assert.equal(T().animals[0],m);assert(bettaReserved1414(s.tanks[0]));assert(bettaGuard1414(T(),m));
assert.equal(bettaTick1414(),0);assert.equal(T().bettaNest1414.stage,'eggs');assert.equal(bettaTick1414(),0);assert.equal(bettaTick1414(),0);assert.equal(T().bettaNest1414.stage,'larvae');assert.equal(bettaTick1414(),0);assert.equal(bettaTick1414(),5);assert.equal(s.tanks[0].animals[0],m);assert.equal(T().animals.length,5);assert.equal(T().role09,'grow');assert(!bettaReserved1414(s.tanks[0]));assert(T().animals.every(a=>a.age===0&&a.parents.includes(m.id)&&a.parents.includes(f.id)&&bettaValid1414(a.betta1414)));assert(bettaJuvenileGroup1414(T()));
// Save/reload preserves valid inherited values and existing colors.
const oldSave=JSON.stringify(s);s=JSON.parse(oldSave);bettaInit1414();assert.equal(JSON.stringify(s),oldSave);
console.log('PASS: 136 founder combinations, blue allele odds, concealed carriers, controlled breeding and save migration');
`,c);
(async()=>{
 for (const kind of ['short','long']) {
  const window={};vm.runInNewContext(fs.readFileSync('app/src/main/assets/betta-'+kind+'-18.js','utf8'),{window});
  const page=vm.runInContext('naturePages1413.'+kind,c);page.img=await loadImage(window['bettaAtlas18_'+kind]);page.state='ready';
 }
 c.out=createCanvas(1000,880);
 vm.runInContext(`
 natureRefresh1413();const ctx=out.getContext('2d');ctx.fillStyle='#153a35';ctx.fillRect(0,0,1000,880);
 const variants=Object.keys(bettaFinOptions1414).map((fin,i)=>bettaApply1414(animal('betta', ['Rubin','Royal Blue','Turquoise','Copper','Yellow','Koi','Galaxy','Dragon Scale'][i],i%2?'w':'m'),bettaFounder1414(['Rubin','Royal Blue','Turquoise','Copper','Yellow','Koi','Galaxy','Dragon Scale'][i],fin,i===5)));
 natureTintBudget149=12;
 for(let i=0;i<variants.length;i++){const a=variants[i],cv=natureTint149(a);assert(cv);ctx.drawImage(cv,10+i%2*500,Math.floor(i/2)*220,310,142);ctx.save();ctx.translate(406+i%2*500,Math.floor(i/2)*220+76);ctx.scale(1.7,1.7);drawBetta1414(ctx,a,0,true);ctx.restore();ctx.font='16px sans-serif';ctx.fillStyle='#e3f4e3';ctx.fillText(bettaLabel1414(a),14+i%2*500,Math.floor(i/2)*220+180);}
 assert.equal(natureCache149.size,8);console.log('PASS: eight morph textures and detail paths on actual Canvas; independent cache keys');
 `,c);
 if(process.env.BETTA_PREVIEW)fs.writeFileSync(process.env.BETTA_PREVIEW,c.out.toBuffer('image/png'));
})().catch(err=>{console.error(err);process.exit(1);});
