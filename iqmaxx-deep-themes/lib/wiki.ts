import {Lang} from './i18n';
import {isBlocked} from './filter';
import {LOCAL,LOCAL_ITEMS,findLocal} from './local';
export interface Item{title:string;lang:Lang;extract?:string;img?:string;cat?:string}
export interface Photo{url:string;w:number;h:number;credit:string;license:string;page:string;file?:string}
export interface Article{title:string;lang:Lang;text:string;url:string;photos:Photo[];local?:boolean}
async function q(l:Lang,p:Record<string,string|number>){
 const u=new URL(`https://${l}.wikipedia.org/w/api.php`);
 Object.entries({format:'json',origin:'*',...(l==='zh'?{variant:'zh-hans'}:{}),...p}).forEach(([k,v])=>u.searchParams.set(k,String(v)));
 const r=await fetch(u.toString());if(!r.ok)throw new Error('http '+r.status);return r.json();
}
const PROPS={prop:'extracts|pageimages',exintro:1,explaintext:1,exchars:220,exlimit:'max',piprop:'thumbnail',pithumbsize:500,pilicense:'free'};
function items(l:Lang,d:any,cat?:string):Item[]{
 const pages=Object.values(d?.query?.pages??{}) as any[];
 return pages.sort((a,b)=>(a.index??0)-(b.index??0)).map(p=>({title:p.title,lang:l,extract:p.extract,img:p.thumbnail?.source,cat})).filter(i=>!isBlocked(i));
}
function localHits(text:string,cat?:string):Item[]{
 if(cat)return LOCAL_ITEMS.filter(i=>i.cat===cat);
 const w=text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>1);
 if(!w.length)return[];
 return LOCAL.filter(a=>{const h=(a.title+' '+a.aliases.join(' ')+' '+a.text).toLowerCase();return w.every(x=>h.includes(x))}).map(a=>LOCAL_ITEMS.find(i=>i.title===a.title)!);
}
export async function search(l:Lang,text:string,cat?:string,limit=12,offset=0){
 const loc=offset===0&&l==='uk'?localHits(text,cat):[];
 const wiki=items(l,await q(l,{action:'query',generator:'search',gsrsearch:text,gsrlimit:limit,gsroffset:offset,gsrnamespace:0,...PROPS}),cat);
 return[...loc,...wiki.filter(w=>!loc.some(x=>x.title===w.title))].slice(0,Math.max(limit,loc.length));
}
export async function newest(l:Lang){
 const r=items(l,await q(l,{action:'query',generator:'recentchanges',grctype:'new',grcnamespace:0,grclimit:40,...PROPS}));
 return r.filter(x=>(x.extract?.length??0)>120).slice(0,8);
}
export async function feed(l:Lang){
 for(let b=0;b<3;b++){
  const d=new Date(Date.now()-b*864e5);
  const p=`${d.getUTCFullYear()}/${String(d.getUTCMonth()+1).padStart(2,'0')}/${String(d.getUTCDate()).padStart(2,'0')}`;
  try{
   const r=await fetch(`https://${l}.wikipedia.org/api/rest_v1/feed/featured/${p}`);if(!r.ok)continue;
   const j=await r.json();
   const map=(a:any):Item=>({title:a.titles?.normalized??String(a.title).replace(/_/g,' '),lang:l,extract:a.extract,img:a.thumbnail?.source});
   const popular=(j.mostread?.articles??[]).filter((a:any)=>a.extract&&!String(a.title).includes(':')&&!/^Головна/.test(a.title)).map(map).filter((i:Item)=>!isBlocked(i)).slice(0,10);
   const tfa:Item|undefined=j.tfa?map(j.tfa):undefined;
   const daily:Item|undefined=tfa&&!isBlocked(tfa)?tfa:popular[0];
   if(daily||popular.length)return{daily,popular};
  }catch{}
 }
 return{daily:undefined,popular:[] as Item[]};
}
// Match whole name parts only (e.g. "Map_of_X" or "Flag.svg"), not substrings of real words such as "Silicon" or "Technology".
const BAD=/(?:^|[^a-z])(?:flag|logo|icon|map|coat|blank|symbol|commons|stub|ambox|padlock|wikidata|portal|disambig|folder|ribbon)(?:[^a-z]|$)/i;
const strip=(x?:string)=>(x??'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
/** Only files hosted on Wikimedia Commons (free licences) — never local fair-use uploads. */
export async function photos(l:Lang,title:string,width=900):Promise<Photo[]>{
 const d=await q(l,{action:'query',generator:'images',titles:title,redirects:1,gimlimit:50,prop:'imageinfo',iiprop:'url|size|mime|extmetadata',iiurlwidth:width,iiextmetadatafilter:'LicenseShortName|Artist|Credit'});
 const pages=Object.values(d?.query?.pages??{}) as any[];
 const out:Photo[]=[];
 for(const p of pages.sort((a,b)=>(a.index??0)-(b.index??0))){
  const i=p.imageinfo?.[0];const m=i?.extmetadata??{};const lic=strip(m.LicenseShortName?.value);
  if(p.imagerepository!=='shared'||!i||!lic||/fair|non-?free/i.test(lic))continue;
  if(!/^image\/(jpeg|png)$/.test(i.mime)||i.width<300||i.height<200||BAD.test(String(p.title).replace(/^[^:]+:/,'')))continue;
  out.push({url:i.thumburl||i.url,w:i.thumbwidth||i.width,h:i.thumbheight||i.height,credit:strip(m.Artist?.value)||strip(m.Credit?.value)||'Wikimedia Commons',license:lic,page:i.descriptionurl,file:String(p.title).replace(/^[^:]+:/,'').replace(/ /g,'_')});
 }
 return out;
}
/** Small thumbnail for list cards whose Wikipedia lead image is missing or non-free: first free Commons image of the article. */
let busy=0;const wait:(()=>void)[]=[];
const slot=<T,>(f:()=>Promise<T>)=>new Promise<T>((res,rej)=>{const go=()=>{busy++;f().then(res,rej).finally(()=>{busy--;wait.shift()?.()})};busy<3?go():wait.push(go)});
export const cardPhoto=(l:Lang,title:string)=>slot(async()=>(await photos(l,title,420))[0]?.url??null);
async function leadPhoto(l:Lang,file:string,url:string,w:number,h:number):Promise<Photo>{
 const base:Photo={url,w,h,credit:'Wikipedia',license:'free licence',page:`https://${l}.wikipedia.org/wiki/File:${encodeURIComponent(file)}`,file};
 try{
  const d=await q(l,{action:'query',titles:'File:'+file,prop:'imageinfo',iiprop:'url|extmetadata',iiextmetadatafilter:'LicenseShortName|Artist|Credit'});
  const i=(Object.values(d?.query?.pages??{})[0] as any)?.imageinfo?.[0];const m=i?.extmetadata??{};
  return{...base,credit:strip(m.Artist?.value)||strip(m.Credit?.value)||base.credit,license:strip(m.LicenseShortName?.value)||base.license,page:i?.descriptionurl||base.page};
 }catch{return base}
}
export async function article(l:Lang,title:string):Promise<Article>{
 const loc=findLocal(l,title);
 if(loc)return{title:loc.title,lang:l,text:loc.text,url:'',photos:[],local:true};
 const [d,ph]=await Promise.all([
  q(l,{action:'query',titles:title,redirects:1,prop:'extracts|pageimages',explaintext:1,exsectionformat:'wiki',piprop:'name|thumbnail',pithumbsize:900,pilicense:'free'}),
  photos(l,title).catch(()=>[] as Photo[])]);
 const p=Object.values(d.query.pages)[0] as any;
 if(!p||p.missing!==undefined)throw new Error('missing');
 const lead=p.pageimage as string|undefined;const th=p.thumbnail;
 const rest=ph.filter(x=>x.file!==lead);
 const all=lead&&th?.source?[await leadPhoto(l,lead,th.source,th.width,th.height),...rest]:ph;
 return{title:p.title,lang:l,text:p.extract??'',photos:all,url:`https://${l}.wikipedia.org/wiki/${encodeURIComponent(String(p.title).replace(/ /g,'_'))}`};
}
