/* ===== the season ===== */
const MK={/* lon, lat, radius in real meters, n */
 blackaller:{n:'Blackaller Buoy',p:[-122.4685,37.8140],r:20},harding:{n:'Harding Rock',p:[-122.4470,37.8397],r:20},blossom:{n:'Blossom Rock',p:[-122.4035,37.8183],r:20},
 yellow:{n:'Yellow Bluff',p:[-122.4630,37.8392],r:20},berkeley:{n:'Olympic Circle',p:[-122.3520,37.8500],r:20},southampton:{n:'Southampton Shoal',p:[-122.4005,37.8835],r:20},
 crissy:{n:'Crissy Buoy',p:[-122.4555,37.8118],r:20},ybuoy:{n:'South Tower mark',p:[-122.3795,37.7925],r:20},anchor9:{n:'Anchorage 9',p:[-122.3600,37.7760],r:20},
 alcatraz:{n:'Alcatraz',p:[-122.4228,37.8267],r:480,isl:1},angel:{n:'Angel Island',p:[-122.4318,37.8615],r:1480,isl:1},
 ti:{n:'Treasure Island',p:[-122.3690,37.8195],r:1700,isl:1},redrock:{n:'Red Rock',p:[-122.4304,37.9292],r:330,isl:1},
 lightbucket:{n:'SF Lightship buoy',p:[-122.6927,37.7500],r:20},farallon:{n:'Southeast Farallon',p:[-123.0030,37.6989],r:1500,isl:1}};
/* wx: wind and tide. ph: 0 slack before ebb, .25 max ebb, .5 slack before flood, .75 max flood. tk: time of day for the engine's sky, start and end. */
const RACES=[
 {id:'friday',n:'Friday Night Cityfront',sub:'Two laps of the cityfront before dinner',map:'bay',line:[-122.4425,37.8135],c:['blackaller','blossom','harding','blackaller','blossom'],
  wx:{from:258,kt:15,gust:.45,osc:6,tide:2.6,ph:.10},tk:[2.7,3.75],tip:'The tide is ebbing. It helps you up to Blackaller and it hides from you along the beach on the way back.'},
 {id:'rocks',n:'Round the Rocks',sub:'Angel Island, then Alcatraz',map:'bay',line:[-122.4425,37.8135],c:['harding','angel:S','alcatraz:S','crissy','blossom'],
  wx:{from:250,kt:17,gust:.55,osc:7,tide:2.7,ph:.56},tk:[2,2.6],tip:'Ride the flood through Raccoon Strait, then stay out of the hole behind Angel Island.'},
 {id:'south',n:'South Beach Bridge Run',sub:'Under the Bay Bridge and around Treasure Island',map:'bay',line:[-122.3790,37.7835],c:['ti:P','harding','ti:S'],
  wx:{from:262,kt:12,gust:.6,osc:12,tide:2.4,ph:.02},tk:[1.1,2],tip:'South Beach is light and shifty until you clear the bridge. The breeze fills in as you go north.'},
 {id:'slot',n:'The Slot',sub:'Twenty-plus knots down to Berkeley and back into a big ebb',map:'bay',line:[-122.4425,37.8135],c:['berkeley','yellow','blossom'],
  wx:{from:252,kt:20,gust:.6,osc:5,tide:4.6,ph:.13},tk:[2.3,3],tip:'Wind against tide. Reef early, and think hard about that spinnaker.'},
 {id:'fiasco',n:'Three Bridge Fiasco',sub:'Three marks, three bridges. Any order, any direction. Slow boats leave first.',map:'bay',line:[-122.4425,37.8135],any:['blackaller','redrock','ti'],pursuit:1,vf:4.8,
  wx:{from:266,kt:14,gust:.6,osc:12,tide:3.1,ph:.38},tk:[1,2.3],tip:'First home wins, no math. The ebb is dying and the flood will carry you up to Red Rock. Decide which bridge comes first.'},
 {id:'farallones',n:'The Farallones',sub:'Season finale. Out the Gate, around the island, home.',map:'coast',line:[-122.4660,37.8150],c:['farallon:P'],end:[-122.4660,37.8150],
  wx:{from:292,kt:18,gust:.6,osc:6,tide:3.4,ph:.06},tk:[.75,3.9],tip:'Fifty miles of ocean. Leave on the ebb. Get clear of the Potato Patch, round the rock, and set the kite for home.'}];
const PTS=n=>n;/* low point scoring: first is one point */

const BUOY_R=2.2,rad=k=>(MK[k].r||20)/G.K,brg=(a,b)=>Math.atan2(b[0]-a[0],-(b[1]-a[1])),turn2=a=>{a%=2*Math.PI;return a<=1e-6?a+2*Math.PI:a};
const polar2=(c,a,r)=>[c[0]+Math.sin(a)*r,c[1]-Math.cos(a)*r];
/* turn a race into marks, a start line and an honest course length */
function layCourse(def,n=10){const line=ll(...def.line),end=def.end?ll(...def.end):line,mk=(s)=>{const[id,side]=s.split(':'),m=MK[id],p=ll(...m.p);return{id,n:m.n,p,r:m.isl?m.r/G.K:4,isl:m.isl,dir:side==='P'?-1:side==='S'?1:0,need:0}};
 const C={line,def,any:!!def.any,marks:(def.any||def.c).map(mk)},M=C.marks;
 if(!C.any)M.forEach((m,i)=>{const a=i?M[i-1].p:line,b=i<M.length-1?M[i+1].p:end;let bi=brg(m.p,a),bo=brg(m.p,b);if(!m.dir)m.dir=Math.sin(brg(a,m.p)-brg(m.p,b))>0?-1:1;m.sweep=turn2(m.dir*(bo-bi));if(m.sweep<Math.PI*.5)m.sweep+=2*Math.PI;m.in=bi;m.need=m.sweep/2+(m.isl?.35:.12)});
 else M.forEach(m=>{m.need=m.isl?(m.id==='ti'?3.5:2.9):2.5});
 /* the line sits square to the wind if the first leg is a beat, square to the leg if not */
 const w=AIR.from*D2R,f=C.any?line&&w:brg(line,M[0].p),up=!C.any&&Math.abs(wrap(f-w))<.95,ax=C.any?null:up?w:f,len=44+n*8;C.up=up;
 C.dir=C.any?brg(line,ll(-122.4425,37.83)):ax;const A=polar2(line,C.dir+Math.PI/2,len/2),B=polar2(line,C.dir-Math.PI/2,len/2);C.A=A;C.B=B;C.len=len;
 /* how far it really is */
 const wp=(m,k,d)=>polar2(m.p,(m.in??0)+d*m.sweep*k,m.r+(m.isl?34:8)),pts=[line];
 if(!C.any)for(const m of M)for(const k of m.isl?[.2,.35,.5,.65,.8]:[.5])pts.push(wp(m,k,m.dir));
 else{/* shortest tour */const P=[[0,1,2],[2,1,0]].map(o=>[line,...o.flatMap(i=>{const m=M[i];if(!m.isl)return[polar2(m.p,-Math.PI/2,12)];return(m.id==='ti'?[0,1,2,3]:[0,1,2]).map(q=>polar2(m.p,m.id==='ti'?(o[0]===0?Math.PI*.1+q*1.5:Math.PI*1.1-q*1.5):Math.PI*(o[0]===0?-.5+q*.5:.5-q*.5),m.r+30))}),line]);pts.length=0;pts.push(...P[0]);pts.pop()}
 pts.push(end);C.pts=pts;let d=0;C.path=[pts[0]];for(let i=1;i<pts.length;i++){const r=route(pts[i-1],pts[i]);d+=pathLen(pts[i-1],r);C.path.push(...r)}C.nm=d*G.K/NM;C.end=end;return C}

/* ===== solid things in the water ===== lon, lat, real radius */
const BR={gate:[[-122.4778,37.8135],[-122.4785,37.8252]],west:[[-122.3885,37.7875],[-122.3690,37.8078]],east:[[-122.3612,37.8128],[-122.3180,37.8255]],rich:[[-122.4775,37.9420],[-122.4110,37.9330]]};
function piers(){if(G.obs)return G.obs;const o=[],on=(b,t,r)=>{const p=ll(mix(b[0][0],b[1][0],t),mix(b[0][1],b[1][1],t));o.push([p[0],p[1],r])};
 on(BR.gate,.04,13);on(BR.gate,.96,11);if(G.id==='bay'){for(const t of[.14,.32,.5,.68,.86])on(BR.west,t,t===.5?13:9);for(let k=1;k<9;k++)on(BR.east,k/9,k===2?8:5);for(let k=1;k<15;k++)on(BR.rich,k/15,5)}
 return G.obs=o}
/* ships own the channel. rule 9, and also physics */
const LANES={ship:{n:'container ship',L:112,B:17,kt:13,p:[[-122.560,37.7950],[-122.4900,37.8175],[-122.4450,37.8240],[-122.4080,37.8230],[-122.3905,37.8060],[-122.3800,37.7960],[-122.3600,37.7830],[-122.3300,37.7700]]},
 ferry:{n:'ferry',L:32,B:9,kt:24,p:[[-122.3905,37.7975],[-122.3980,37.8120],[-122.4150,37.8360],[-122.4560,37.8520],[-122.4740,37.8560]]},
 tanker:{n:'tanker',L:95,B:15,kt:12,p:[[-122.62,37.7850],[-122.86,37.7350],[-123.16,37.6100]]}};
