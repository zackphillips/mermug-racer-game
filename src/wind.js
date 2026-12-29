/* ===== wind =====
   conditions: {from: degrees the wind blows from, kt, gust 0..1, osc: degrees it swings, tide: peak knots at the Gate, ph: where in the tide the race starts} */
let AIR={from:250,kt:14,gust:.5,osc:7,tide:3,ph:0,wv:[0,0],shade:null};
const D2R=Math.PI/180,wrap=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI};
/* the same noise the water shader uses, so the dark patches you see on the water are the puffs you get */
const fr_=v=>v-Math.floor(v),gh=(x,y)=>{let a=fr_(x*.1031),b=fr_(y*.1031),c=a;const d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33);a+=d;b+=d;c+=d;return fr_((a+b)*c)};
const gn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return mix(mix(gh(i,j),gh(i+1,j),f),mix(gh(i,j+1),gh(i+1,j+1),f),g)};
const gustAt=(x,z,t)=>gn(x*.0052-AIR.wd[0]*t*.030,z*.0052-AIR.wd[1]*t*.030);
function setAir(c){AIR={gust:.5,osc:7,tide:3,ph:0,...c};const a=AIR.from*D2R;AIR.wd=[-Math.sin(a),Math.cos(a)];AIR.wv=[AIR.wd[0]*AIR.kt*KT,AIR.wd[1]*AIR.kt*KT];
 /* wind shadows: walk upwind from every bit of water and see what is in the way */
 const S=AIR.shade=new Float32Array(G.nx*G.nz);for(let j=0;j<G.nz;j++)for(let i=0;i<G.nx;i++){const k=j*G.nx+i;if(G.sdf[k]>30){S[k]=.6;continue}const x=G.x0+i*G.cell,z=G.z0+j*G.cell;let b=0;for(let q=1;q<=14;q++){const r=q*G.cell*1.3,h=gridAt(G.hg,x-AIR.wd[0]*r,z-AIR.wd[1]*r);if(h>4)b=Math.max(b,(h-r*.055)/42)}S[k]=1-Math.min(.6,Math.max(0,b)*.55)}
 /* the slot: the sea breeze funnels through the Gate and keeps going toward Berkeley */
 AIR.slot=[ll(-122.500,37.818),ll(-122.335,37.850)]}
function slotK(x,z){const[a,b]=AIR.slot,vx=b[0]-a[0],vz=b[1]-a[1],l=Math.hypot(vx,vz),t=((x-a[0])*vx+(z-a[1])*vz)/l/l,d=Math.abs((x-a[0])*vz-(z-a[1])*vx)/l;return t<-.05?0:sm(1900/G.K,300/G.K,d)*sm(-.05,.1,t)*sm(1.3,.7,t)}
/* wind over the ground at a spot: [knots, radians it comes from] */
function windAt(x,z,t){const g=gustAt(x,z,t),k=gridAt(AIR.shade,x,z)*(1+.16*slotK(x,z))*(1+AIR.gust*(sm(.30,.72,g)-.42)*.72),
 o=AIR.osc*D2R*(Math.sin(t*.031+x*.0011)*.6+Math.sin(t*.0117+z*.0009+2)*.6)+(g-.5)*.16*AIR.gust;return[AIR.kt*k,AIR.from*D2R+o,g]}
/* + is ebb, - is flood, in knots at the Gate. s is the race clock in seconds, 12.42 hours for the whole cycle */
const tideNow=s=>AIR.tide*Math.sin((s/44712+AIR.ph)*2*Math.PI);
function currentAt(x,z,s){const e=ebbAt(x,z),k=tideNow(s);return[e[0]*k,e[1]*k]}
/* swell: the same two waves the water shader moves its vertices with */
function seaAt(x,z,t,sea){const w=AIR.wd,w2=[w[0]*.82-w[1]*.57,w[0]*.57+w[1]*.82],d=-shore(x,z),k=sm(2.5,8,depthAt(x,z,-d))*expo(x,z)*sea*sea;return k*(1.15*Math.sin((w[0]*x+w[1]*z)*.0483-.688*t)+.75*Math.sin((w2[0]*x+w2[1]*z)*.0785-.877*t+1.7))}
/* how open to the ocean swell a spot is */
const expo=(x,z)=>{const l=toLon(x);return mix(.42,1,sm(-122.470,-122.520,l))*mix(.6,1,sm(0,60,-shore(x,z)))};
const seaState=()=>cl(.13+AIR.kt*.022+AIR.gust*.08+(G.id==='coast'?.22:0),.12,1.15);
