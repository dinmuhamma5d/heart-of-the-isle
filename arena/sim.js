// Battle simulator. Pure functions: profile + rules in, verdict out.
import {SCALES,HAX,TIERS,parse,rung,LADDER} from './scaling.js';
export const RULES={mode:'std',canon:false,equal:false,speedEq:false,hax:true,mind:'char',prep:false,know:false,win:'ko',lens:'std'};
const uniq=(l)=>{const m=new Map();for(const h of l)if(!m.has(h[0]+h[1]))m.set(h[0]+h[1],h);return[...m.values()]};
export function profile(ch,si,rules=RULES){ // one state, or every state merged in composite mode
  const mk=s=>{const p={...ch.base,...s};p.weak=[...(s.weak||ch.base.weak||[]),...(s.weakx||[])];return p};
  let p=mk(ch.states[si]||ch.states[0]);
  if(rules.mode==='composite'){const all=ch.states.map(mk);p={...p,v:'Composite',a:'All arcs',f:'Best of every version'};
    for(const[k,s]of[['ap','tier'],['dc','tier'],['dur','tier'],['spd','spd'],['str','str'],['int','int'],['biq','biq'],['sta','sta']]){let b=null,br=-1;for(const q of all){const x=parse(q[k],s,'high');if(x&&x.hi>br){br=x.hi;b=q[k]}}if(b)p[k]=b}
    for(const k of['hax','res','weak'])p[k]=all.some(q=>q[k])?uniq(all.flatMap(q=>q[k]||[])):null;p.feats=[...new Set(all.flatMap(q=>q.feats||[]))]}
  if(rules.canon){const keep=s=>s&&/^(feat|official)$/.test(s[2]||'')?s:null;
    for(const k of['ap','dc','dur','spd','str','int','biq','sta','cos','dim','exi','rea'])p[k]=keep(p[k]);
    if(p.floor){const[t,why,k='ap']=p.floor;p[k]=[t,why+' Used as a minimum, by our reading of the scene.','feat']}}
  p.id=ch.id;p.name=ch.name;return p}
const th=Math.tanh,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),tier=(p,k,l)=>parse(p[k],'tier',l);
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function openHax(A,B,rules,la,lb){ // what lands on B, what does not, and why
  const land=[],stop=[];if(!rules.hax)return{land,stop,w:0};
  const far=la!=null&&lb!=null&&lb-la>=2&&lb>=8;
  for(const[c,n,m]of A.hax||[]){const h=HAX[c];if(!h||!h.w||m===0)continue;const r=(B.res||[]).find(x=>x[0]===c);
    if(far)stop.push([n,`${B.name} is rated ${LADDER[lb]}, too far above it`]);else if(r&&(r[2]??1)>=1)stop.push([n,`${B.name} resists it: ${r[1]}`]);else land.push([n,h.w*(r?1-r[2]:1),c])}
  land.sort((a,b)=>b[1]-a[1]);return{land,stop,w:land.reduce((s,x,i)=>s+x[1]*Math.pow(.6,i),0)}}
function core(A,B,rules,lens){
  const out=[],known=[],missing=[];const F=(key,w,s,text)=>{out.push({key,w,s:cl(s,-1,1),text})};
  const aA=tier(A,'ap',lens),aB=tier(B,'ap',lens),dA=tier(A,'dur',lens),dB=tier(B,'dur',lens),best=s=>s>0?A:B,oth=s=>s>0?B:A;
  const top=(x,y)=>x&&y?Math.max(x.r,y.r):x?x.r:y?y.r:null,rg=r=>r==null?null:rung(TIERS[Math.round(r)]);const la=rules.equal?null:rg(top(aA,dA)),lb=rules.equal?null:rg(top(aB,dB));
  if(!rules.equal){
    if(aA&&aB&&dA&&dB){const g=((aA.r-dB.r)-(aB.r-dA.r))/2,W=best(g),L=oth(g);known.push('power');F('Raw power',1+Math.min(3,Math.abs(g)/4),th(g/3),Math.abs(g)<.6?'Attack and durability cancel out. Neither side can end it with force alone.':Math.abs(g)<3?`${W.name} hits harder than ${L.name} can comfortably take.`:`${L.name} has no shown way to survive a clean hit from ${W.name}, and cannot hurt back by force.`)}
    else{const m=[];if(!aA||!dA)m.push(A.name);if(!aB||!dB)m.push(B.name);missing.push(`Attack potency or durability is unknown for ${list(m)}`)}}
  if(!rules.equal&&!rules.speedEq){const x=parse(A.spd,'spd',lens),y=parse(B.spd,'spd',lens);if(x&&y){const d=x.r-y.r;known.push('speed');F('Speed',.7,th(d/2.2),Math.abs(d)<.6?'Speed is in the same class, so both can react.':`${best(d).name} moves first (${(d>0?x:y).label} against ${(d>0?y:x).label}).`)}else missing.push(`Speed is unknown for ${list([!x&&A.name,!y&&B.name].filter(Boolean))}`)}
  const hA=openHax(A,B,rules,la,lb),hB=openHax(B,A,rules,lb,la);
  if(rules.hax){if(A.hax&&B.hax&&!A.thin&&!B.thin){known.push('hax');const d=hA.w-hB.w,W=d>0?hA:hB;if(hA.w||hB.w)F('Special abilities',1.1,th(d/1.1),Math.abs(d)<.15?'Special abilities balance out.':`${best(d).name} has more that gets through: ${W.land.slice(0,3).map(x=>x[0]).join('; ')}.`)}
    else missing.push(`Special abilities are not sufficiently documented for ${list([(!A.hax||A.thin)&&A.name,(!B.hax||B.thin)&&B.name].filter(Boolean))}`);
    for(const p of[A,B])if(!p.res)missing.push(`No resistances are documented for ${p.name}, so abilities are assumed to work`)}
  const sup=(p,f)=>(rules.hax?p.hax||[]:[]).reduce((s,h)=>s+(HAX[h[0]]?.[f]||0),0),neg=(p,q)=>(p.hax||[]).some(h=>['antiheal','erase','concept','soul'].includes(h[0]))&&(p===A?hA:hB).land.some(x=>['antiheal','erase','concept','soul'].includes(x[2]));
  {const d=sup(A,'m')-sup(B,'m');if(Math.abs(d)>.1)F('Mobility and defence',.35,th(d*1.6),`${best(d).name} is harder to pin down: ${uniq((best(d).hax||[]).filter(h=>HAX[h[0]]?.m)).map(h=>h[1]).slice(0,2).join('; ')}.`)}
  {let x=sup(A,'g')*(neg(B,A)?.3:1),y=sup(B,'g')*(neg(A,B)?.3:1);const d=(x-y)*(rules.win==='kill'?1.6:rules.win==='seal'?.4:1);if(Math.abs(d)>.1)F('Survival',.45,th(d*1.5),`${best(d).name} is hard to put down for good: ${(best(d).hax||[]).filter(h=>HAX[h[0]]?.g).map(h=>h[1]).join('; ')}.`)}
  {const x=parse(A.biq,'biq')||parse(A.int,'int'),y=parse(B.biq,'biq')||parse(B.int,'int');const same=(parse(A.biq,'biq')&&parse(B.biq,'biq'))||(!parse(A.biq,'biq')&&!parse(B.biq,'biq'));if(x&&y&&same){const d=x.r-y.r;if(d)F('Battle IQ',rules.prep?.55:.25,th(d/2),`${best(d).name} reads the fight better${rules.prep?', and preparation time makes that count more':''}.`)}}
  if(!rules.equal){const x=parse(A.sta,'sta'),y=parse(B.sta,'sta');if(x&&y&&x.r!==y.r)F('Stamina',.25,th((x.r-y.r)/2),`${best(x.r-y.r).name} lasts longer if the fight drags on.`)}
  let wk=0;const wt=[];for(const[p,q,s,h]of[[A,B,-1,hB],[B,A,1,hA]])for(const[c,n]of p.weak||[]){
    if(HAX[c]&&(q.hax||[]).some(x=>x[0]===c)&&rules.hax){wk+=s*.7;wt.push(`${q.name} carries ${HAX[c].n}, a listed weakness of ${p.name}`)}
    else if((c==='holds'||c==='bored'||c==='sloppy')&&rules.mind==='char'){wk+=s*.28;wt.push(`${p.name} in character: ${n.charAt(0).toLowerCase()+n.slice(1)}`)}
    else if(rules.know&&!['holds','bored','sloppy'].includes(c)){wk+=s*.22;wt.push(`${q.name} can plan around this: ${n.charAt(0).toLowerCase()+n.slice(1)}`)}}
  if(wt.length)F('Weaknesses',.5,th(wk),wt.join('. ')+'.');
  const tw=out.reduce((s,x)=>s+x.w,0),S=tw?out.reduce((s,x)=>s+x.w*x.s,0)/tw:0;
  const need=(rules.equal?0:1)+(rules.equal||rules.speedEq?0:1)+(rules.hax?1:0),conf=cl(need?known.length/need:.4,0,1)*((rules.hax&&(!A.res||!B.res))?.9:1);
  return{out,S,conf,missing,hA,hB,force:known.includes('power')||rules.equal}}
export function fight(A,B,rules=RULES){
  const c=core(A,B,rules,rules.lens),raw=1/(1+Math.exp(-5*c.S)),p=cl(.5+(raw-.5)*(.45+.55*c.conf),.03,.97);
  const undet=!c.force||c.conf<.5||Math.abs(p-.5)<.06,m=Math.abs(p-.5)*2;
  const spread=.05+.15*(1-c.conf)+.03*(m<.5),r5=x=>Math.round(cl(x,.5,.95)*20)*5,W=p>=.5?A:B,L=p>=.5?B:A,pw=Math.max(p,1-p);
  const why=!c.force?'The evidence does not cover raw power for both fighters, so naming a winner would be a guess.':c.conf<.5?'Too many key values are unknown.':'The advantages cancel out within the margin of error.';
  const diff=m>.86?'No Diff':m>.68?'Low Diff':m>.44?'Mid Diff':m>.22?'High Diff':'Extreme Diff';
  const scen=[...c.out].sort((a,b)=>Math.abs(b.w*b.s)-Math.abs(a.w*a.s)).map(x=>({key:x.key,who:Math.abs(x.s)<.08?null:x.s>0?A.name:B.name,s:Math.abs(x.s),text:x.text}));
  const paths=[[A,B,1,c.hA],[B,A,-1,c.hB]].map(([p_,q,s,h])=>{const o=[];const pf=c.out.find(x=>x.key==='Raw power'),sf=c.out.find(x=>x.key==='Speed');
    if(pf&&pf.s*s>.15)o.push('Win the direct exchange: the attack rating beats the opponent\'s durability.');if(sf&&sf.s*s>.3)o.push('Strike before the opponent can react.');
    for(const x of h.land.slice(0,2))o.push(`Land "${x[0]}": no listed resistance stops it.`);for(const[w,n]of q.weak||[])if(['holds','timer','limit','device','limited','bored'].includes(w)){o.push(`Use the opening: ${q.name}. ${n}.`);break}
    if(!o.length)o.push('No clear path in the documented evidence.');return{name:p_.name,list:o.slice(0,4),stop:h.stop.slice(0,3)}});
  const alt=['low','std','high'].map(l=>{const k=core(A,B,rules,l),q=.5+(1/(1+Math.exp(-5*k.S))-.5)*(.45+.55*k.conf);return{l,who:!k.force||k.conf<.5||Math.abs(q-.5)<.06?null:q>.5?A.name:B.name}});
  return{undet,winner:undet?null:W.name,loser:undet?null:L.name,p,range:[r5(pw-spread),r5(pw+spread)],diff:undet?null:diff,why,scen,paths,missing:[...new Set(c.missing)],conf:c.conf,alt}}
export function standings(list,rules){const t=list.map((p,i)=>({i,name:p.name,w:0,u:0,l:0,pts:0})),grid=[];
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const r=fight(list[i],list[j],rules);grid.push({i,j,r});t[i].pts+=r.undet?.5:r.p;t[j].pts+=r.undet?.5:1-r.p;if(r.undet){t[i].u++;t[j].u++}else{const a=r.p>.5;t[a?i:j].w++;t[a?j:i].l++}}
  return{grid,table:t.sort((a,b)=>b.w-a.w||b.pts-a.pts)}}
