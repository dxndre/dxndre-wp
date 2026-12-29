const LIMIT=200, COLLECTIONS=30;
const empty=()=>({schemaVersion:1,saved:[],recent:[],collections:[],settings:{appearance:'system',history:true,motion:'system',start:'',recommendations:true},labels:{},activity:{},last:{}});
const text=(s,max=80)=>typeof s==='string'&&s.length<=max?s:'';
export function validate(raw,valid){
 if(!raw||raw.schemaVersion!==1||typeof raw!=='object')throw Error('Unsupported export format.');
 const clean=empty(),ids=values=>[...new Set((Array.isArray(values)?values:[]).filter(id=>valid.has(String(id))).map(String))].slice(0,LIMIT);
 clean.saved=ids(raw.saved);
 clean.recent=(Array.isArray(raw.recent)?raw.recent:[]).filter(x=>x&&valid.has(String(x.id))&&Number.isFinite(x.at)&&x.at>0&&x.at<=Date.now()+86400000).slice(0,40).map(x=>({id:String(x.id),at:x.at}));
 clean.collections=(Array.isArray(raw.collections)?raw.collections:[]).slice(0,COLLECTIONS).filter(x=>x&&text(x.name)).map((x,i)=>({id:text(x.id,60)||'import-'+i,name:text(x.name),items:ids(x.items)}));
 const settings=raw.settings||{};clean.settings={appearance:['system','dark','light'].includes(settings.appearance)?settings.appearance:'system',history:settings.history!==false,motion:['system','reduce'].includes(settings.motion)?settings.motion:'system',start:['','saved','nearby'].includes(settings.start)?settings.start:'',recommendations:settings.recommendations!==false,criteria:Array.isArray(settings.criteria)?settings.criteria.filter(x=>['gym','swim','spa','cafe','clean','parking'].includes(x)).slice(0,6):[]};
 Object.entries(raw.labels||{}).slice(0,LIMIT).forEach(([id,label])=>{if(valid.has(id)&&text(label,60))clean.labels[id]=text(label,60)});
 Object.entries(raw.activity||{}).slice(0,LIMIT).forEach(([id,count])=>{if(valid.has(id)&&Number.isInteger(count)&&count>=0&&count<=100000)clean.activity[id]=count});
 if(raw.last&&typeof raw.last==='object')Object.entries(raw.last).slice(0,8).forEach(([key,value])=>{if(['view','direction','hash','comparison'].includes(key)&&text(value,1024))clean.last[key]=value;});
 return clean;
}
export function preferences(app,valid){const key='dx.'+app+'.preferences.v1';let state=empty(),available=true;try{const value=localStorage.getItem(key);if(value)state=validate(JSON.parse(value),valid);}catch{try{localStorage.removeItem(key)}catch{available=false}}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));return true}catch{available=false;return false}};
 return{get state(){return state},get available(){return available},save,reset(){state=empty();save()},merge(raw){const next=validate(raw,valid);state.saved=[...new Set([...state.saved,...next.saved])].slice(0,LIMIT);for(const collection of next.collections){const old=state.collections.find(x=>x.name===collection.name);if(old)old.items=[...new Set([...old.items,...collection.items])].slice(0,LIMIT);else if(state.collections.length<COLLECTIONS)state.collections.push({...collection,id:crypto.randomUUID?.()||String(Date.now())});}save()},visit(id){if(!state.settings.history)return;state.recent=[{id,at:Date.now()},...state.recent.filter(x=>x.id!==id)].slice(0,40);state.activity[id]=Math.min(100000,(state.activity[id]||0)+1);save()}};
}
export const distanceMiles=(a,b)=>{const rad=x=>x*Math.PI/180,dlat=rad(b.lat-a.lat),dlon=rad(b.lng-a.lng);return 3958.7613*2*Math.atan2(Math.sqrt(Math.sin(dlat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dlon/2)**2),Math.sqrt(1-(Math.sin(dlat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dlon/2)**2)));};
