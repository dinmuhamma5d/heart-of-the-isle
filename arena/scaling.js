// Scales and stat definitions. Nothing here knows about characters or the UI.
export const TIERS=['10-C','10-B','10-A','9-C','9-B','9-A','8-C','High 8-C','8-B','8-A','Low 7-C','7-C','High 7-C','Low 7-B','7-B','High 7-B','7-A','High 7-A','6-C','High 6-C','Low 6-B','6-B','High 6-B','6-A','High 6-A','5-C','Low 5-B','5-B','5-A','High 5-A','Low 4-C','4-C','High 4-C','4-B','4-A','3-C','3-B','3-A','High 3-A','Low 2-C','2-C','2-B','2-A','Low 1-C','1-C','High 1-C','1-B','High 1-B','Low 1-A','1-A','High 1-A','0'];
export const LADDER=['Human','Superhuman','Building','City','Mountain','Continental','Planetary','Stellar','Universal','Multiversal','Complex Multiversal','Hyperversal','Outerverse','Boundless'];
const TOP=['10-A','9-A','8-A','High 7-B','High 7-A','High 6-A','High 5-A','3-B','Low 2-C','2-A','High 1-C','High 1-B','High 1-A','0'];
export const rung=code=>{const i=TIERS.indexOf(code);return i<0?-1:TOP.findIndex(t=>TIERS.indexOf(t)>=i)};
const lin=a=>v=>a.indexOf(v);
const SPD=['Human','Superhuman','Subsonic','Supersonic','Hypersonic','Massively Hypersonic','Massively Hypersonic+','Sub-Relativistic','Relativistic','Relativistic+','FTL','FTL+','Massively FTL','Massively FTL+','Infinite','Immeasurable','Irrelevant'];
const STR=['Human','Superhuman','Class 10','Class K','Class M','Class G','Class T','Class P','Class E','Class Z','Class Y','Pre-Stellar','Stellar','Galactic','Universal','Immeasurable','Irrelevant'];
const INT=['Below average','Average','Above average','Gifted','Genius','Extraordinary genius','Supergenius','Nigh-omniscient','Omniscient'];
const BIQ=['Untrained','Skilled','Gifted','Genius','Master'];
const STA=['Average','Superhuman','Extremely high','Infinite','Absolute'];
export const SCALES={tier:{list:TIERS,rank:lin(TIERS)},spd:{list:[...SPD,'Omnipresent'],rank:v=>v==='Omnipresent'?16:SPD.indexOf(v)},str:{list:STR,rank:lin(STR)},int:{list:INT,rank:lin(INT)},biq:{list:BIQ,rank:lin(BIQ)},sta:{list:STA,rank:lin(STA)}};
export const maxRank=s=>s==='spd'?16:SCALES[s].list.length-1;
// k: key in the data, s: scale (null = descriptive, never drawn as a bar)
export const STATS=[
 {k:'ap',n:'Attack Potency',s:'tier',d:'Energy behind an attack, even if little gets destroyed.'},
 {k:'dc',n:'Destructive Capacity',s:'tier',d:'What was actually destroyed on the page or screen.'},
 {k:'dur',n:'Durability',s:'tier',d:'The strongest attack the character can take.'},
 {k:'spd',n:'Speed',s:'spd',d:'Combat or reaction speed.'},
 {k:'str',n:'Strength',s:'str',d:'Lifting strength.'},
 {k:'int',n:'Intelligence',s:'int',d:'Knowledge and reasoning outside a fight.'},
 {k:'biq',n:'Battle IQ',s:'biq',d:'Skill, adaptation and tactics in a fight.'},
 {k:'sta',n:'Stamina',s:'sta',d:'How long peak output lasts.'},
 {k:'hax',n:'Hax / Special Abilities',d:'Abilities that win without raw force.'},
 {k:'res',n:'Resistances',d:'Attack types that are known to fail.'},
 {k:'cos',n:'Cosmology',d:'The size of the setting the character acts in.'},
 {k:'dim',n:'Dimensionality',d:'The most disputed topic in power scaling.'},
 {k:'exi',n:'Existence',d:'What the character is: body, idea, narrative layer.'},
 {k:'rea',n:'Reality Manipulation',d:'How deep changes to reality go.'},
 {k:'feats',n:'Feats',d:'Events used as evidence.'}];
export const KINDS={wiki:'Community rating',feat:'Shown in the work',read:'Our reading',official:'Official',ai:'Found by Claude',user:'Added by you'};
// w: weight when it lands. Categories without w are support or defence.
export const HAX={reality:{n:'reality warping',w:1},plot:{n:'plot manipulation',w:1.2},concept:{n:'concept manipulation',w:1.1},erase:{n:'erasure',w:1},causality:{n:'causality manipulation',w:1},fate:{n:'fate manipulation',w:.8},time:{n:'time manipulation',w:.8},space:{n:'space manipulation',w:.7},mind:{n:'mind control',w:.7},soul:{n:'soul manipulation',w:.8},death:{n:'death manipulation',w:.9},matter:{n:'matter manipulation',w:.7},gravity:{n:'gravity manipulation',w:.5},tk:{n:'telekinesis',w:.4},seal:{n:'sealing',w:.5},absorb:{n:'absorption',w:.6},curse:{n:'curses',w:.5},status:{n:'status effects',w:.4},magic:{n:'magic',w:.4},nullify:{n:'power nullification',w:.6},antiheal:{n:'regeneration negation',w:.3},energy:{n:'energy attacks',w:.2},heat:{n:'heat and cold',w:.15},weapon:{n:'signature weapon',w:.2},
 teleport:{n:'teleportation',m:.3},instinct:{n:'automatic reactions',m:.4},clone:{n:'clones',m:.25},intangible:{n:'intangibility',m:.3},flight:{n:'flight',m:.05},amp:{n:'power boosts',m:.15},barrier:{n:'barriers',m:.25},immortal:{n:'immortality',g:.5},regen:{n:'regeneration',g:.35},acausal:{n:'acausality',g:.4},cold:{n:'cold'},physical:{n:'physical attacks'}};
export const has=v=>v!=null&&v!=='';
export function parse(stat,scale,lens='std'){ // -> {lo,hi,r,label} in ranks, or null if unknown
  if(!stat||!has(stat[0]))return null;const f=SCALES[scale].rank,[a,b]=String(stat[0]).split('~').map(x=>x.trim()),lo=f(a),hi=b?f(b):lo;
  if(lo<0||hi<0)return null;return{lo,hi,r:lens==='low'?lo:lens==='high'?hi:(lo+hi)/2,label:b?a+' to '+b:a}}
