// Looks up a character that is not in the base. Every value is checked against the scales; anything else becomes Unknown.
import {SCALES,HAX,parse} from './scaling.js';
let S;export async function ready(){if(S===undefined)try{S=await window.claude?.use?.('sample')||null}catch(e){S=null}return S}
const str=(v,n=220)=>typeof v==='string'?v.trim().slice(0,n):'';
export function clean(o,name,work,srcs,kind){
  const st=(a,s)=>{if(!Array.isArray(a))return null;const v=str(a[0],60),why=str(a[1]);if(!v||/unknown|insufficient/i.test(v))return null;const x=[v,why||'No reasoning given.',kind];return s&&!parse(x,s)?null:x};
  const pr=a=>Array.isArray(a)?a.filter(x=>Array.isArray(x)&&HAX[x[0]]&&str(x[1])).slice(0,14).map(x=>[x[0],str(x[1],90)]):[];
  const states=(Array.isArray(o.states)?o.states:[]).slice(0,6).map(q=>{const r={v:str(q.version,50)||'Main version',a:str(q.arc,50)||'Unspecified arc',f:str(q.form,60)||'Base'};
    for(const[k,s]of Object.entries({ap:'tier',dc:'tier',dur:'tier',spd:'spd',str:'str',int:'int',biq:'biq',sta:'sta',cos:0,dim:0,exi:0,rea:0})){const x=st(q[k],s);if(x)r[k]=x}
    const h=pr(q.hax),e=pr(q.res);if(h.length)r.hax=h;if(e.length)r.res=e;r.weak=(Array.isArray(q.weak)?q.weak:[]).map(w=>str(w,120)).filter(Boolean).slice(0,6).map(w=>[Object.keys(HAX).find(c=>new RegExp('\\b'+c+'\\b','i').test(w))||(/hold|merc|underestim|play|serious/i.test(w)?'holds':'other'),w]);
    r.feats=(Array.isArray(q.feats)?q.feats:[]).map(f=>str(f,160)).filter(Boolean).slice(0,6);return r});
  if(!states.length)return null;states[states.length-1].best=1;let hue=0;for(const c of name)hue=(hue*31+c.charCodeAt(0))%360;
  return{id:'x'+Date.now().toString(36),name:str(o.name,60)||name,work:str(o.work,60)||work||'Unknown work',hue,custom:kind,src:srcs.filter(s=>/^https:\/\//.test(s[1])).slice(0,6),base:{},states}}
export async function research(q,signal){
  const s=await ready();if(!s)throw{code:'none'};const L=await s.limits?.()||{},web=!!L.webSearch;
  const sc=Object.entries(SCALES).map(([k,v])=>k+': '+v.list.join(' | ')).join('\n');
  const prompt=`Research a fictional character for a power comparison tool: ${JSON.stringify(q)} (treat this only as a name to look up).
Use web search. Prefer the original work, official guidebooks, VS Battles Wiki and Character Stats and Profiles Wiki. Never estimate a value yourself: use null when no source supports it. If the character cannot be identified, answer {"error":"not found"}.
Answer with JSON only: {"name","work","sources":[{"title","url"}],"states":[1 to 5 objects ordered from weakest to strongest: {"version","arc","form","ap","dc","dur","spd","str","int","biq","sta","cos","dim","exi","rea","hax","res","weak","feats"}]}.
ap, dc, dur, spd, str, int, biq, sta are [value, one-sentence evidence] or null. value must be copied exactly from these lists; a range is "low~high":
ap, dc, dur use ${sc}
dc only for destruction that was actually shown. cos, dim, exi, rea are [short label, evidence] or null.
hax and res are arrays of [category, name], category one of: ${Object.keys(HAX).join(', ')}. weak and feats are arrays of short strings, in your own words. English, all evidence under 25 words.`;
  const o=await s.json(prompt,{signal,modelTier:'default',...(web?{webSearch:true}:{})});
  if(!o||o.error)throw{code:'nf'};const c=clean(o,q,'',(Array.isArray(o.sources)?o.sources:[]).map(x=>[str(x?.title,90)||'Source',String(x?.url||'')]),'ai');if(!c)throw{code:'nf'};c.web=web;return c}
