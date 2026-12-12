'use client';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {CATS,LANGS,LANG_NAMES,Lang,THEMES,Theme,T} from '@/lib/i18n';
import {S,key,useStore} from '@/lib/store';
import {Article,Item,Photo,article,cardPhoto,feed,newest,search} from '@/lib/wiki';
import {FONTS} from '@/lib/fonts';
import {PHOTO_OVERRIDES} from '@/lib/photoConfig';
import {CONFIGURED,Video,parseVideo} from '@/lib/videos';
import {LOCAL_ITEMS,findLocal} from '@/lib/local';
import {countWords,setCachedWords,useWords} from '@/lib/words';

function useAsync<X>(fn:()=>Promise<X>,deps:any[]){
 const[st,set]=useState<{d?:X;e?:boolean;l:boolean}>({l:true});const[n,setN]=useState(0);
 useEffect(()=>{let ok=true;set({l:true});fn().then(d=>ok&&set({d,l:false}),()=>ok&&set({e:true,l:false}));return()=>{ok=false}},[...deps,n]); // eslint-disable-line
 return{...st,retry:()=>setN(x=>x+1)};
}
type TT=(typeof T)['uk'];
const catIcon=(c?:string)=>CATS.find(x=>x.id===c)?.i??'📖';
const thumbCache=new Map<string,string|null>();
function useThumb(i:Item,enabled:boolean){
 const k=key(i);const[u,setU]=useState<string|null|undefined>(thumbCache.get(k));
 useEffect(()=>{if(!enabled||thumbCache.has(k))return;let ok=true;
  cardPhoto(i.lang,i.title).then(x=>{thumbCache.set(k,x);ok&&setU(x)},()=>{thumbCache.set(k,null);ok&&setU(null)});return()=>{ok=false}},[k,enabled]);
 return u??thumbCache.get(k)??null;
}
/** Card image: Wikipedia lead thumbnail; if it is missing or fails to load, the first free Commons image of the article; otherwise the category icon. */
function Img({i}:{i:Item}){
 const ref=useRef<HTMLDivElement>(null);const[seen,setSeen]=useState(false);const[err,setErr]=useState(0);
 const own=!!findLocal(i.lang,i.title);
 const fb=useThumb(i,seen&&!own&&(!i.img||err>0));
 const src=err===0?(i.img||fb):(err===1&&i.img?fb:null);
 useEffect(()=>{const e=ref.current;if(!e||seen)return;if(!('IntersectionObserver' in window)){setSeen(true);return}
  const o=new IntersectionObserver(([x])=>{if(x.isIntersecting){setSeen(true);o.disconnect()}},{rootMargin:'200px'});o.observe(e);return()=>o.disconnect()},[seen,!!src]);
 return src?<img src={src} alt="" loading="lazy" decoding="async" onError={()=>setErr(n=>n+1)}/>:<div className="ph" ref={ref}>{catIcon(i.cat)}</div>;
}

const fmt=(n:number,t:TT)=>`${n.toLocaleString(t.loc)} ${t.words} · ${Math.max(1,Math.round(n/t.wpm))} ${t.readTime}`;
function Meta({i,t}:{i:Item;t:TT}){
 const ref=useRef<HTMLDivElement>(null);const[seen,setSeen]=useState(false);
 useEffect(()=>{const e=ref.current;if(!e)return;if(!('IntersectionObserver' in window)){setSeen(true);return}
  const o=new IntersectionObserver(([x])=>{if(x.isIntersecting){setSeen(true);o.disconnect()}},{rootMargin:'200px'});o.observe(e);return()=>o.disconnect()},[]);
 const n=useWords(i.lang,i.title,seen);
 return <div className="meta" ref={ref}>{n===undefined?<span className="dots">…</span>:n===null?null:fmt(n,t)}</div>;
}
function Load<X>({st,t,children}:{st:ReturnType<typeof useAsync<X>>;t:TT;children:(d:X)=>React.ReactNode}){
 if(st.l)return <div className="sk"/>;
 if(st.e||!st.d)return <div className="muted">{t.err}<br/><button className="btn" onClick={st.retry}>{t.retry}</button></div>;
 return <>{children(st.d)}</>;
}
function HRow({items,open,t}:{items:Item[];open:(i:Item)=>void;t:TT}){
 return <div className="hs">{items.map(i=><button key={key(i)} className="card" onClick={()=>open(i)}><Img i={i}/><div className="pad"><div className="t">{i.title}</div><Meta i={i} t={t}/></div></button>)}</div>;
}
function List({items,open,t}:{items:Item[];open:(i:Item)=>void;t:TT}){
 if(!items.length)return <div className="muted">{t.none}</div>;
 return <>{items.map(i=><button key={key(i)} className="row" onClick={()=>open(i)}><Img i={i}/><div><div className="t">{i.title}</div><div className="ex">{i.extract}</div><Meta i={i} t={t}/></div></button>)}</>;
}

function Home({s,t,open,goCat,goProfile}:{s:S;t:TT;open:(i:Item)=>void;goCat:(c:string)=>void;goProfile:()=>void}){
 const l=s.lang;
 const f=useAsync(()=>feed(l),[l]);
 const nw=useAsync(()=>newest(l),[l]);
 const day=Math.floor(Date.now()/864e5);
 const dig=useAsync(()=>Promise.all([0,1,2].map(k=>{const c=CATS[(day+k*4)%CATS.length];return search(l,c.q[l],c.id,1,day%40)})).then(r=>r.flat()),[l,day]);
 const top=useMemo(()=>{const m:Record<string,number>={};s.history.forEach(h=>h.cat&&(m[h.cat]=(m[h.cat]||0)+1));return Object.entries(m).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);},[s.history]);
 const rc=useMemo(()=>[...new Set([...s.interests,...top])].slice(0,2),[s.interests,top]);
 const rec=useAsync(()=>rc.length?Promise.all(rc.map(c=>search(l,CATS.find(x=>x.id===c)!.q[l],c,8))).then(r=>r.flat().filter(i=>!s.read.includes(key(i)))):Promise.resolve([] as Item[]),[l,rc.join()]);
 return <div className="fade">
  <h1>{s.name?`${t.hello}, ${s.name}`:t.app}</h1>
  <Load st={f} t={t}>{d=><>
   {d.daily&&<><h2 style={{marginTop:0}}>{t.daily}</h2><button className="hero" onClick={()=>open(d.daily!)}><Img i={d.daily}/><div className="pad"><div className="t" style={{fontSize:20}}>{d.daily.title}</div><div className="ex">{d.daily.extract}</div><Meta i={d.daily} t={t}/></div></button></>}
   <h2>{t.forYou}</h2>
   {rc.length?<Load st={rec} t={t}>{r=><HRow items={r} open={open} t={t}/>}</Load>:<div className="box">{t.pickInt}<div className="f"><button className="btn" onClick={goProfile}>{t.pick}</button></div></div>}
   {LOCAL_ITEMS.some(i=>i.lang===l)&&<><h2>{t.own}</h2><HRow items={LOCAL_ITEMS.filter(i=>i.lang===l)} open={open} t={t}/></>}
   <h2>{t.digest}</h2><Load st={dig} t={t}>{r=><List items={r} open={open} t={t}/>}</Load>
   <h2>{t.popular}</h2><HRow items={d.popular} open={open} t={t}/>
  </>}</Load>
  <h2>{t.fresh}</h2><Load st={nw} t={t}>{r=><HRow items={r} open={open} t={t}/>}</Load>
  <h2>{t.cats}</h2><div className="grid">{CATS.map(c=><button key={c.id} className="cat" onClick={()=>goCat(c.id)}><span>{c.i}</span>{t.cat[c.id]}</button>)}</div>
 </div>;
}

function Search({s,t,open,cat,setCat}:{s:S;t:TT;open:(i:Item)=>void;cat:string;setCat:(c:string)=>void}){
 const l=s.lang;const[q,setQ]=useState('');const[dq,setDq]=useState('');
 useEffect(()=>{const h=setTimeout(()=>setDq(q.trim()),400);return()=>clearTimeout(h)},[q]);
 const c=CATS.find(x=>x.id===cat);
 const r=useAsync(()=>dq?search(l,dq,undefined,20):c?search(l,c.q[l],c.id,20):Promise.resolve([] as Item[]),[l,dq,cat]);
 return <div className="fade"><h1>{t.search}</h1>
  <input className="in" value={q} onChange={e=>setQ(e.target.value)} placeholder={t.ph} enterKeyHint="search"/>
  <div className="chips">{CATS.map(x=><button key={x.id} className={'chip'+(cat===x.id&&!dq?' on':'')} onClick={()=>{setQ('');setCat(cat===x.id?'':x.id)}}>{x.i} {t.cat[x.id]}</button>)}</div>
  {(dq||c)?<Load st={r} t={t}>{d=>d.length?<List items={d} open={open} t={t}/>:<div className="muted">{t.empty}</div>}</Load>:<div className="muted">🔎</div>}
 </div>;
}

function Favorites({s,t,open,toggle,goLib}:{s:S;t:TT;open:(i:Item)=>void;toggle:(f:'fav'|'marks',i:Item,force?:boolean)=>void;goLib:()=>void}){
 const[tab,setTab]=useState<'fav'|'marks'|'history'>('fav');const[out,setOut]=useState('');
 const rm=(i:Item)=>{if(out)return;setOut(key(i));setTimeout(()=>{toggle('fav',i,false);setOut('')},220)};
 return <div className="fade"><h1>{t.fav}</h1>
  <div className="f">{(['fav','marks','history'] as const).map(k=><button key={k} className={'chip'+(tab===k?' on':'')} onClick={()=>setTab(k)}>{k==='fav'?`★ ${t.fav}`:k==='marks'?t.marks:t.hist}{k==='fav'&&s.fav.length?` (${s.fav.length})`:''}</button>)}</div>
  {tab==='fav'?(s.fav.length?<div className="fgrid">{s.fav.map(i=><div key={key(i)} className={'fc'+(out===key(i)?' out':'')}>
     <button className="open" onClick={()=>open(i)}><Img i={i}/><div className="pad"><span className="tag">{(i.cat&&t.cat[i.cat])||t.general}</span><div className="t">{i.title}</div><Meta i={i} t={t}/></div></button>
     <button className="rm" onClick={()=>rm(i)} aria-label={t.remove}>✕ {t.remove}</button></div>)}</div>
   :<div className="muted"><div style={{fontSize:44}}>☆</div><p>{t.favEmpty}</p><button className="btn" onClick={goLib}>{t.toLib}</button></div>)
  :<List items={s[tab]} open={open} t={t}/>}</div>;
}

const SW:Record<Theme,string>={auto:'linear-gradient(90deg,#faf8f5 50%,#15181a 50%)',light:'#faf8f5',dark:'#15181a',pink:'hsl(335 55% 24%)',blue:'hsl(205 60% 22%)',green:'hsl(155 50% 20%)',red:'hsl(352 62% 24%)'};
const HUE:Record<string,[number,number]>={pink:[335,55],blue:[205,60],green:[155,50],red:[352,62]};
const COLORED:Theme[]=['pink','blue','green','red'];
function hsl2hex(h:number,s:number,l:number){s/=100;l/=100;const a=s*Math.min(l,1-l);const f=(n:number)=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
function metaColor(theme:Theme,depth:number){
 if(HUE[theme])return hsl2hex(HUE[theme][0],HUE[theme][1],20-0.13*depth);
 if(theme==='dark')return '#15181a';if(theme==='light')return '#faf8f5';
 return matchMedia('(prefers-color-scheme: dark)').matches?'#15181a':'#faf8f5';
}
function Profile({s,up,reset,t}:{s:S;up:(p:Partial<S>)=>void;reset:()=>void;t:TT}){
 const Seg=<V extends string>({v,o,set}:{v:V;o:[V,string][];set:(x:V)=>void})=><div className="f">{o.map(([k,n])=><button key={k} className={'chip'+(v===k?' on':'')} onClick={()=>set(k)}>{n}</button>)}</div>;
 return <div className="fade"><h1>{t.me}</h1>
  <div className="lbl">{t.name}</div><input className="in" value={s.name} onChange={e=>up({name:e.target.value})}/>
  {LANGS.length>1&&<><div className="lbl">{t.lang}</div><Seg v={s.lang} o={LANGS.map(l=>[l,LANG_NAMES[l]] as [Lang,string])} set={(x:Lang)=>up({lang:x})}/></>}
  <div className="lbl">{t.theme}</div><div className="f">{THEMES.map(k=><button key={k} className={'chip'+(s.theme===k?' on':'')} onClick={()=>up({theme:k})}><span className="sw" style={{background:SW[k]}}/>{t[k]}</button>)}</div>
  {COLORED.includes(s.theme)&&<><div className="lbl">{t.depth}: {s.depth}%</div><input type="range" min={0} max={100} value={s.depth} onChange={e=>up({depth:+e.target.value})} style={{width:'100%'}} aria-label={t.depth}/>
   <div className="f" style={{justifyContent:'space-between',fontSize:12,color:'var(--mu)',margin:0}}><span>{t.depthLo}</span><span>{t.depthHi}</span></div></>}
  <div className="lbl">{t.font}</div><div className="f">{FONTS.map(f=><button key={f.id} className={'chip'+(s.font===f.id?' on':'')} style={f.css?{fontFamily:`${f.css},sans-serif`}:undefined} onClick={()=>up({font:f.id})}>{f.id==='sys'?t.fontSys:f.name}</button>)}</div>
  <div className="lbl">{t.size}: {s.size}px</div><input type="range" min={15} max={26} value={s.size} onChange={e=>up({size:+e.target.value})} style={{width:'100%'}}/>
  <div className="lbl">{t.interests}</div><div className="f">{CATS.map(c=><button key={c.id} className={'chip'+(s.interests.includes(c.id)?' on':'')} onClick={()=>up({interests:s.interests.includes(c.id)?s.interests.filter(x=>x!==c.id):[...s.interests,c.id]})}>{c.i} {t.cat[c.id]}</button>)}</div>
  <div className="lbl">{t.stats}: {s.read.length}</div>
  <div className="f" style={{marginTop:24}}><button className="btn g" onClick={()=>confirm(t.sure)&&reset()}>{t.clear}</button></div>
  <p className="muted" style={{fontSize:12}}>{t.src}</p></div>;
}

function Fig({p,alt}:{p:Photo;alt:string}){
 const[ok,setOk]=useState(true);if(!ok)return null;
 return <figure className="fig"><img src={p.url} alt={alt} width={p.w} height={p.h} loading="lazy" decoding="async" onError={()=>setOk(false)}/>
  <figcaption><a href={p.page} target="_blank" rel="noreferrer">{p.credit}</a> · {p.license}</figcaption></figure>;
}

function Reader({it,s,up,toggle,t,close}:{it:Item;s:S;up:(p:Partial<S>)=>void;toggle:(f:'fav'|'marks',i:Item,force?:boolean)=>void;t:TT;close:()=>void}){
 const a=useAsync(()=>article(it.lang,it.title),[key(it)]);
 const[rd,setRd]=useState(false);const[sum,setSum]=useState(false);const[qs,setQs]=useState('');const[ans,setAns]=useState<string[]|null>(null);
 const ref=useRef<HTMLDivElement>(null);const k=key(it);
 const has=(L:Item[])=>L.some(x=>key(x)===k);

 useEffect(()=>{up({history:[{...it,extract:undefined},...s.history.filter(x=>key(x)!==k)].slice(0,100)})},[k]); // eslint-disable-line
 const markRead=()=>!s.read.includes(k)&&up({read:[...s.read,k]});
 const onScroll=()=>{const e=ref.current!;if(e.scrollTop+e.clientHeight>=e.scrollHeight-80&&a.d)markRead()};
 const blocks=useMemo(()=>(a.d?.text??'').split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(={2,})\s*(.+?)\s*=+$/);return m?{h:m[2],n:m[1].length}:{p:x}}),[a.d]);
 const paras=blocks.filter(b=>'p' in b).map(b=>(b as any).p as string);
 const summary=paras.slice(0,2).join(' ').split(/(?<=[.!?])\s+/).slice(0,4).join(' ');
 const ask=()=>{const w=qs.toLowerCase().split(/[^\p{L}\d]+/u).filter(x=>x.length>3).map(x=>x.slice(0,Math.max(4,x.length-2)));
  const sc=paras.map(p=>({p,n:w.filter(x=>p.toLowerCase().includes(x)).length})).filter(x=>x.n>0).sort((x,y)=>y.n-x.n).slice(0,2);setAns(sc.map(x=>x.p.length>420?x.p.slice(0,420)+'…':x.p))};
 const share=async()=>{const u=a.d?.url||location.origin;try{if(navigator.share)await navigator.share({title:it.title,url:u});else{await navigator.clipboard.writeText(u);alert(t.copied)}}catch{}};

 const ov=PHOTO_OVERRIDES[k];
 const start=ov?ov.start:a.d?.photos[0];
 const end=ov?ov.end:a.d?.photos[1];
 const wc=useMemo(()=>a.d?countWords(a.d.text,it.lang):0,[a.d]);
 useEffect(()=>{if(a.d)setCachedWords(it.lang,it.title,wc)},[a.d,wc]); // eslint-disable-line
 return <div className={'art'+(rd?' reader':'')} ref={ref} onScroll={onScroll}>
  <div className="bar"><button className="ib" onClick={close} aria-label={t.back}>‹</button><div className="sp"/>
   <button className={'ib'+(rd?' on':'')} onClick={()=>setRd(!rd)} title={t.reader}>👓</button>
   <button className={'fv'+(has(s.fav)?' on':'')} onClick={()=>toggle('fav',it)} aria-pressed={has(s.fav)}><b key={String(has(s.fav))}>{has(s.fav)?'★':'☆'}</b>{has(s.fav)?t.inFav:t.addFav}</button>
   <button className={'ib'+(has(s.marks)?' on':'')} onClick={()=>toggle('marks',it)} title={t.marks}>🔖</button>
   <button className="ib" onClick={share} title={t.share}>⎋</button></div>
  <div className="body" style={{fontSize:s.size}}>
   <Load st={a} t={t}>{d=><>
    {start?<Fig p={start} alt={d.title}/>:d.local?<div className="cover" aria-hidden="true">{catIcon(it.cat)}</div>:null}<h1>{d.title}</h1>
    {!rd&&<div className="box">{fmt(wc,t)} · {d.local?t.srcLocal:<a href={d.url} style={{color:'var(--ac)'}}>{t.src}</a>}
     <div className="f">
      <button className="btn g" onClick={()=>setSum(!sum)}>{t.summary}</button>
     </div>
     {sum&&<p>{summary}</p>}
     {d.local&&<p>{t.localNote}</p>}
     <div className="f"><input className="in" style={{fontSize:14,padding:'9px 12px'}} value={qs} placeholder={t.ask} onChange={e=>setQs(e.target.value)} onKeyDown={e=>e.key==='Enter'&&ask()}/><button className="btn" onClick={ask}>{t.askBtn}</button></div>
     {ans&&(ans.length?<><b>{t.ans}:</b>{ans.map((x,i)=><p key={i}>{x}</p>)}</>:<p>{t.noAns}</p>)}
    </div>}
    {blocks.map((b,i)=>'h' in b?(b.n===2?<h3 key={i} style={{fontSize:'1.2em'}}>{b.h}</h3>:<h4 key={i}>{b.h}</h4>):<p key={i}>{b.p}</p>)}
    {end&&<Fig p={end} alt={d.title}/>}
    <div className="f"><button className={'btn'+(s.read.includes(k)?' g':'')} onClick={markRead}>{s.read.includes(k)?'✓ ':''}{s.read.includes(k)?t.read:t.markRead}</button></div>
   </>}</Load>
  </div></div>;
}

const VKEY='iqmaxx-videos-v1';
function VItem({v,on,t,onRemove}:{v:Video;on:boolean;t:TT;onRemove?:()=>void}){
 const ref=useRef<HTMLIFrameElement>(null);const box=useRef<HTMLDivElement>(null);
 const[playing,setPlaying]=useState(true);const[muted,setMuted]=useState(false);const[fs,setFs]=useState(false);
 useEffect(()=>{setPlaying(true);setMuted(false)},[on]);
 useEffect(()=>{const d:any=document;setFs(!!(d.fullscreenEnabled||d.webkitFullscreenEnabled))},[]);
 useEffect(()=>{if(!on)return;
  const h=(e:MessageEvent)=>{if(e.source!==ref.current?.contentWindow)return;const d=e.data as any;if(!d||!d['x-tiktok-player']||d.type!=='onStateChange')return;
   const x=String(d.value).toLowerCase();if(x.includes('paus'))setPlaying(false);else if(x.includes('play'))setPlaying(true)};
  window.addEventListener('message',h);return()=>window.removeEventListener('message',h)},[on]);
 const send=(type:string)=>ref.current?.contentWindow?.postMessage({type,'x-tiktok-player':true},'*');
 const togglePlay=()=>{send(playing?'pause':'play');setPlaying(!playing)};
 const toggleMute=()=>{send(muted?'unMute':'mute');setMuted(!muted)};
 const full=()=>{const e:any=box.current;(e?.requestFullscreen||e?.webkitRequestFullscreen)?.call(e)};
 const src=`https://www.tiktok.com/player/v1/${v.id}?autoplay=1&loop=1&play_button=0&volume_control=0&fullscreen_button=0&progress_bar=1&music_info=0&description=0&rel=0&native_context_menu=0`;
 return <section className="vitem">
  <div className="vcol">
   <div className="vbox" ref={box}>{on?<iframe ref={ref} src={src} title={'@'+v.author} allow="autoplay; fullscreen; encrypted-media" allowFullScreen/>:<div className="vph"><b>@{v.author}</b><span>▶</span></div>}</div>
   <div className="vbar"><a className="au" href={v.url} target="_blank" rel="noreferrer">@{v.author}</a>
    <button className="ib" onClick={togglePlay} disabled={!on} aria-label={playing?t.vPause:t.vPlay} title={playing?t.vPause:t.vPlay}>{playing?'⏸':'▶'}</button>
    <button className="ib" onClick={toggleMute} disabled={!on} aria-label={t.vSound} title={muted?t.vSound:t.vMute}>{muted?'🔇':'🔊'}</button>
    {fs&&<button className="ib" onClick={full} disabled={!on} aria-label={t.vFull} title={t.vFull}>⛶</button>}
    <a className="ib" href={v.url} target="_blank" rel="noreferrer" aria-label={t.vOpen} title={t.vOpen}>↗</a>
    {onRemove&&<button className="ib" onClick={onRemove} aria-label={t.vRemove} title={t.vRemove}>✕</button>}
   </div>
  </div></section>;
}
function Videos({t}:{t:TT}){
 const[extra,setExtra]=useState<string[]>([]);const[ready,setReady]=useState(false);
 const[adding,setAdding]=useState(false);const[val,setVal]=useState('');const[bad,setBad]=useState(false);const[active,setActive]=useState(0);
 const feed=useRef<HTMLDivElement>(null);
 useEffect(()=>{try{const r=JSON.parse(localStorage.getItem(VKEY)||'[]');if(Array.isArray(r))setExtra(r.filter((x:any)=>typeof x==='string'&&parseVideo(x)))}catch{}setReady(true)},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem(VKEY,JSON.stringify(extra))}catch{}},[extra,ready]);
 const extraV=useMemo(()=>extra.map(parseVideo).filter((v):v is Video=>!!v),[extra]);
 const list=useMemo(()=>{const seen=new Set<string>();return[...extraV,...CONFIGURED].filter(v=>!seen.has(v.id)&&!!seen.add(v.id))},[extraV]);
 const mine=useMemo(()=>new Set(extraV.map(v=>v.id)),[extraV]);
 useEffect(()=>{const root=feed.current;if(!root)return;
  const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)setActive(Number((e.target as HTMLElement).dataset.i))}),{root,threshold:0.6});
  root.querySelectorAll('[data-i]').forEach(n=>o.observe(n));return()=>o.disconnect()},[list.length]);
 const add=()=>{const v=parseVideo(val);if(!v){setBad(true);return}
  setBad(false);setVal('');setAdding(false);setExtra(x=>[v.url,...x.filter(u=>parseVideo(u)?.id!==v.id)]);setActive(0);feed.current?.scrollTo({top:0})};
 return <div className="vwrap fade">
  <div className="vhead"><h1>{t.videos}</h1><button className="ib on" onClick={()=>setAdding(!adding)} aria-label={t.vAdd} title={t.vAdd}>{adding?'✕':'＋'}</button></div>
  {adding&&<div className="vadd"><input className="in" value={val} onChange={e=>{setVal(e.target.value);setBad(false)}} placeholder={t.vPh} onKeyDown={e=>e.key==='Enter'&&add()} inputMode="url" autoCapitalize="off" autoCorrect="off"/>
   <button className="btn" onClick={add}>{t.vSave}</button>{bad&&<div className="ex" style={{flexBasis:'100%'}}>{t.vBad}</div>}</div>}
  {list.length?<div className="vfeed" ref={feed} tabIndex={0}>{list.map((v,i)=><div key={v.id} data-i={i} className="vslot"><VItem v={v} on={i===active} t={t} onRemove={mine.has(v.id)?()=>setExtra(x=>x.filter(u=>parseVideo(u)?.id!==v.id)):undefined}/></div>)}</div>
   :<div className="muted"><div style={{fontSize:44}}>▶</div><p>{t.vEmpty}</p></div>}
 </div>;
}

export default function Page(){
 const{s,up,reset,toggle,ready}=useStore();const t=T[s.lang];
 const[tab,setTab]=useState<'home'|'search'|'videos'|'saved'|'me'>('home');const[cat,setCat]=useState('');
 const[stack,setStack]=useState<Item[]>([]);const cur=stack[stack.length-1];
 useEffect(()=>{const d=document.documentElement;d.dataset.theme=s.theme;d.dataset.font=s.font;d.style.setProperty('--depth',String(s.depth));d.lang=s.lang==='zh'?'zh-Hans':s.lang;document.title=t.app;
  const c=metaColor(s.theme,s.depth);document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content',c))},[s.theme,s.font,s.depth,s.lang,t.app]);
 useEffect(()=>{if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})},[]);
 const open=useCallback((i:Item)=>setStack(x=>[...x,i]),[]);
 const withCat=(i:Item)=>i.cat||!cat?i:{...i,cat};
 if(!ready)return null;
 const tabs:[typeof tab,string,string][]=[['home','🏠',t.home],['search','🔍',t.search],['videos','▶',t.videos],['saved','★',t.fav],['me','👤',t.me]];
 return <>
  {tab==='videos'?<Videos t={t}/>:<main className="app">
   {tab==='home'&&<Home s={s} t={t} open={open} goCat={c=>{setCat(c);setTab('search')}} goProfile={()=>setTab('me')}/>}
   {tab==='search'&&<Search s={s} t={t} open={i=>open(withCat(i))} cat={cat} setCat={setCat}/>}
   {tab==='saved'&&<Favorites s={s} t={t} open={open} toggle={toggle} goLib={()=>{setCat('');setTab('search')}}/>}
   {tab==='me'&&<Profile s={s} up={up} reset={reset} t={t}/>}
  </main>}
  <nav className="tabs">{tabs.map(([k,i,n])=><button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}><i>{i}</i>{n}</button>)}</nav>
  {cur&&<Reader key={cur.lang+cur.title+stack.length} it={cur} s={s} up={up} toggle={toggle} t={t} close={()=>setStack(x=>x.slice(0,-1))}/>}
 </>;
}
