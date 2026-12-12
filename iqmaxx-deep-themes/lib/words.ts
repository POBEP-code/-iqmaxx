'use client';
import {useEffect,useState} from 'react';
import {Lang} from './i18n';
import {findLocal} from './local';
const KEY='znannya-wc-v1',TTL=7*864e5;
const mem=new Map<string,{n:number;t:number}>();let loaded=false;
const k=(l:Lang,title:string)=>l+':'+title;
function load(){if(loaded||typeof localStorage==='undefined')return;loaded=true;try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');Object.keys(o).forEach(x=>mem.set(x,o[x]))}catch{}}
let tm:any;function persist(){clearTimeout(tm);tm=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(mem)))}catch{}},400)}
export function getCachedWords(l:Lang,title:string){load();const e=mem.get(k(l,title));return e&&Date.now()-e.t<TTL?e.n:undefined}
export function setCachedWords(l:Lang,title:string,n:number){load();mem.set(k(l,title),{n,t:Date.now()});persist()}

/** Exact word count of the article body: no HTML tags, no section-heading lines, no punctuation-only tokens.
 *  Numbers (1\u00a0250, 3,14), hyphenated words (по-українськи) and apostrophes (м’який, п'ять) count as one word. */
const WORD=/\p{N}+(?:[.,\u00a0\u202f]\p{N}+)*(?:[’'ʼ\-][\p{L}\p{N}]+)*|[\p{L}\p{N}]+(?:[’'ʼ\-][\p{L}\p{N}]+)*/gu;
export function countWords(raw:string,lang:Lang='uk'):number{
 const txt=raw.replace(/<[^>]*>/g,' ').split('\n').filter(l=>!/^\s*=+.*=+\s*$/.test(l)).join(' ');
 if(lang==='zh'){ // Chinese has no spaces: count every Han character plus Latin words and numbers
  const han=(txt.match(/\p{Script=Han}/gu)||[]).length;
  return han+(txt.replace(/\p{Script=Han}/gu,' ').match(WORD)||[]).length;
 }
 return (txt.match(WORD)||[]).length;
}

let active=0;const waiting:(()=>void)[]=[];const inflight=new Map<string,Promise<number>>();
function queue<T>(f:()=>Promise<T>){return new Promise<T>((res,rej)=>{const go=()=>{active++;f().then(res,rej).finally(()=>{active--;const n=waiting.shift();n&&n()})};active<4?go():waiting.push(go)})}
export function fetchWords(l:Lang,title:string):Promise<number>{
 const loc=findLocal(l,title);if(loc)return Promise.resolve(countWords(loc.text));
 const c=getCachedWords(l,title);if(c!==undefined)return Promise.resolve(c);
 const id=k(l,title);let p=inflight.get(id);
 if(!p){
  p=queue(async()=>{
   const u=new URL(`https://${l}.wikipedia.org/w/api.php`);
   Object.entries({action:'query',format:'json',origin:'*',titles:title,redirects:'1',prop:'extracts',explaintext:'1',exsectionformat:'wiki'}).forEach(([a,b])=>u.searchParams.set(a,b));
   const r=await fetch(u.toString());if(!r.ok)throw new Error('http');
   const d=await r.json();const pg=Object.values(d.query.pages)[0] as any;
   if(!pg||pg.missing!==undefined)throw new Error('missing');
   const n=countWords(pg.extract??'',l);setCachedWords(l,title,n);return n;
  }).finally(()=>inflight.delete(id));
  inflight.set(id,p);
 }
 return p;
}
/** undefined = loading, null = failed, number = exact count */
export function useWords(l:Lang,title:string,enabled:boolean){
 const[n,setN]=useState<number|undefined|null>(undefined);
 useEffect(()=>{
  const loc=findLocal(l,title);if(loc){setN(countWords(loc.text));return}
  const c=getCachedWords(l,title);if(c!==undefined){setN(c);return}
  setN(undefined);if(!enabled)return;let ok=true;
  fetchWords(l,title).then(v=>ok&&setN(v),()=>ok&&setN(null));
  return()=>{ok=false};
 },[l,title,enabled]);
 return n;
}
