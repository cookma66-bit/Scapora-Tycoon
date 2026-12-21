// Shared read-only source for Scapora and Scapora Tycoon. Load species-client.js first.
(function(root){
 "use strict";
 const url="https://raw.githubusercontent.com/cookma66-bit/Scapora-Tycoon/refs/heads/atlas/live/scapora-platform/public/species/v1/catalog.json";
 async function sync({snapshot,storage=null,signal}={}){
  const api=root.ScaporaSpecies,key="scapora.species.v1";
  const cache=storage&&api.readCached(storage,key);
  const local=snapshot&&api.validate(snapshot);
  const current=cache&&(!local||cache.revision>=local.revision)?cache:local;
  return api.refresh(url,{storage,key,current,signal});
 }
 function lookup(catalog,id){
  const x=catalog.species.find(s=>s.id===id);
  if(!x)return null;
  return {id:x.id,name:x.name,aliases:x.aliases,scientificName:x.scientificName,category:x.category,
   morphs:x.morphs,illustration:x.illustration||null,portrait:x.portrait||null,colorView:root.ScaporaSpecies.colorView(x)||null,pigmentation:x.pigmentation||null,screening:x.screening||null,status:x.review.status,
   url:"https://ceoka.de/apps/scapora-atlas/#"+x.id,
   planningCare:x.review.status==="verified"?x.care:null};
 }
 function tycoon(catalog,mapping,gameKey){
  return Object.prototype.hasOwnProperty.call(mapping.species,gameKey)?lookup(catalog,mapping.species[gameKey]):null;
 }
 root.ScaporaAtlas=Object.freeze({url,sync,lookup,tycoon,screen:root.ScaporaSpecies.screen});
})(globalThis);
