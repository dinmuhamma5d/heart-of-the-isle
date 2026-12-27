// Saved state of this viewer: added characters, pictures, history. One key, safe when storage is off.
const K='isle-arena1',d={chars:[],pics:{},hist:[],last:null};
try{Object.assign(d,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
export const store=d;
export function save(){try{localStorage.setItem(K,JSON.stringify(d));return true}catch(e){return false}}
export function log(entry){d.hist=[entry,...d.hist];const keep=d.hist.filter(h=>h.star),rest=d.hist.filter(h=>!h.star).slice(0,40);d.hist=d.hist.filter(h=>keep.includes(h)||rest.includes(h));save()}
