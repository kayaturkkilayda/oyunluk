// Kim Nerede? için basit insan mantığı (tahmin yok): aday kümeleri + satır/sütun tekliği + gizli tekler + ikili ipuçlarında tutarlılık.
require(require('path').join(__dirname, '../games/kim-nerede/levels.js'));
const D=globalThis.KimNeredeData;
function human(L, clues){
  const n=L.grid.length, P=L.people.length, V=P-1;
  let cand=[...Array(P)].map(()=>{const s=new Set();for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(D.canStand(L,r,c))s.add(r*n+c);return s;});
  const rc=i=>[Math.floor(i/n),i%n];
  const unary=['room','notRoom','on','side','row','col'];
  // tekli ipuçları
  for(const cl of clues) if(unary.includes(cl[0])){ for(const i of [...cand[cl[1]]]){ const pos=[];pos[cl[1]]=rc(i); if(!D.test(L,pos,cl)) cand[cl[1]].delete(i);} }
  let changed=true, steps=0;
  while(changed){ changed=false; steps++;
    const del=(p,i)=>{ if(cand[p].delete(i)) changed=true; };
    // yerleşmiş kişinin satır/sütunu
    for(let p=0;p<P;p++) if(cand[p].size===1){ const [r,c]=rc([...cand[p]][0]); for(let q=0;q<P;q++) if(q!==p) for(const i of [...cand[q]]){const [r2,c2]=rc(i); if(r2===r||c2===c) del(q,i);} }
    // bir kişinin tüm adayları aynı satırda -> o satır başkasına kapalı (ve sütun)
    for(let p=0;p<P;p++){ const rs=new Set([...cand[p]].map(i=>rc(i)[0])), cs=new Set([...cand[p]].map(i=>rc(i)[1]));
      if(rs.size===1){const r=[...rs][0]; for(let q=0;q<P;q++) if(q!==p) for(const i of [...cand[q]]) if(rc(i)[0]===r) del(q,i);}
      if(cs.size===1){const c=[...cs][0]; for(let q=0;q<P;q++) if(q!==p) for(const i of [...cand[q]]) if(rc(i)[1]===c) del(q,i);} }
    // gizli tek: bir satıra sadece bir kişi girebiliyorsa o kişi o satırda
    for(let r=0;r<n;r++){ const who=[...Array(P).keys()].filter(p=>[...cand[p]].some(i=>rc(i)[0]===r)); if(who.length===1) for(const i of [...cand[who[0]]]) if(rc(i)[0]!==r) del(who[0],i); }
    for(let c=0;c<n;c++){ const who=[...Array(P).keys()].filter(p=>[...cand[p]].some(i=>rc(i)[1]===c)); if(who.length===1) for(const i of [...cand[who[0]]]) if(rc(i)[1]!==c) del(who[0],i); }
    // ikili ipuçları: destek yoksa sil
    for(const cl of clues) if(['above','left','same','diff'].includes(cl[0])){ const [t,a,b]=cl;
      for(const [x,y] of [[a,b],[b,a]]) for(const i of [...cand[x]]){ const ok=[...cand[y]].some(j=>{if(i===j)return false;const pos=[];pos[x]=rc(i);pos[y]=rc(j);return D.test(L,pos,cl);}); if(!ok) del(x,i);} }
    // tekli oda/alone/emptyRoom
    for(const cl of clues){ if(cl[0]==='emptyRoom') for(let p=0;p<P;p++) for(const i of [...cand[p]]) if(D.roomAt(L,...rc(i))===cl[1]) del(p,i);
      if(cl[0]==='alone'){ const a=cl[1]; if(cand[a].size===1){const R=D.roomAt(L,...rc([...cand[a]][0])); for(let p=0;p<P;p++) if(p!==a) for(const i of [...cand[p]]) if(D.roomAt(L,...rc(i))===R) del(p,i);}
        // a, kesin birinin bulunduğu odada olamaz
        for(let p=0;p<P;p++) if(p!==a&&cand[p].size===1){const R=D.roomAt(L,...rc([...cand[p]][0])); for(const i of [...cand[a]]) if(D.roomAt(L,...rc(i))===R) del(a,i);} } }
  }
  return {solved:cand.every(s=>s.size===1), sizes:cand.map(s=>s.size)};
}
module.exports={human};
