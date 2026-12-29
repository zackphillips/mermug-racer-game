/* ===== the map =====
   Real shorelines in lon/lat, traced by hand and squeezed by K (world meter = K real meters).
   x is east, z is south, same axes as the engine. Boats are drawn full size, so the Bay feels small and fast.

   How time works: a boat doing 7 knots moves 7 kt x VF through a world that is K times too small, so the race
   clock runs K x VF times faster than your watch. That keeps every number on the HUD honest: knots are knots,
   miles are real nautical miles, and PHRF seconds per mile apply without fudging. */
const M_LAT=110950,M_LON=111320*Math.cos(37.83*Math.PI/180),NM=1852,KT=.514444;
const MAPS={
 bay:{K:5,o:[-122.43,37.83],lon:[-122.60,-122.24],lat:[37.70,38.00],vs:.42,cell:20},
 coast:{K:12,o:[-122.70,37.80],lon:[-123.22,-122.24],lat:[37.42,38.10],vs:.26,cell:24}};
const LAND=[
 /* the Peninsula and San Francisco */
 {id:'sf',p:[[-122.503,37.715],[-122.511,37.760],[-122.5145,37.7795],[-122.507,37.7880],[-122.491,37.7888],[-122.4845,37.7930],[-122.4800,37.8020],[-122.4772,37.8108],[-122.4735,37.8090],[-122.466,37.8065],[-122.450,37.8068],[-122.4425,37.8078],[-122.437,37.8072],[-122.4305,37.8088],[-122.4235,37.8072],[-122.4170,37.8100],[-122.4095,37.8108],[-122.4025,37.8072],[-122.3925,37.7955],[-122.3868,37.7850],[-122.3860,37.7760],[-122.3835,37.7680],[-122.3780,37.7570],[-122.3570,37.7290],[-122.3800,37.7110],[-122.380,37.660],[-122.360,37.600],[-122.300,37.575],[-122.240,37.560],[-122.120,37.500],[-122.020,37.450],[-121.700,37.300],[-121.700,36.900],[-122.400,36.900],[-122.440,37.350],[-122.445,37.460],[-122.500,37.495],[-122.519,37.536],[-122.520,37.594],[-122.497,37.600],[-122.502,37.660]]},
 /* Marin, from Point Reyes around to San Pablo Bay */
 {id:'marin',p:[[-122.990,38.350],[-122.985,38.100],[-123.022,37.997],[-122.965,37.992],[-122.950,38.030],[-122.870,38.020],[-122.790,37.945],[-122.730,37.897],[-122.690,37.905],[-122.640,37.893],[-122.577,37.858],[-122.538,37.832],[-122.5295,37.8155],[-122.5150,37.8210],[-122.4995,37.8200],[-122.4900,37.8270],[-122.4788,37.8255],[-122.4755,37.8325],[-122.4705,37.8365],[-122.4785,37.8480],[-122.4800,37.8580],[-122.4950,37.8700],[-122.5120,37.8880],[-122.4980,37.8880],[-122.4900,37.8760],[-122.4760,37.8860],[-122.4690,37.8740],[-122.4615,37.8610],[-122.4555,37.8715],[-122.4370,37.8800],[-122.4400,37.8920],[-122.4750,37.9130],[-122.4980,37.9330],[-122.4760,37.9420],[-122.4850,37.9600],[-122.4460,37.9870],[-122.4850,38.0100],[-122.4850,38.1200],[-122.4200,38.1500],[-122.4000,38.3500]]},
 {id:'east',p:[[-122.4290,37.9645],[-122.4120,37.9330],[-122.3950,37.9080],[-122.3820,37.9060],[-122.3560,37.9120],[-122.3250,37.8980],[-122.3230,37.8850],[-122.3080,37.8790],[-122.3170,37.8660],[-122.3040,37.8520],[-122.3110,37.8390],[-122.3230,37.8270],[-122.3380,37.8100],[-122.3330,37.7880],[-122.3180,37.7720],[-122.2650,37.7560],[-122.2560,37.7250],[-122.1900,37.7000],[-122.1500,37.6200],[-122.1000,37.5000],[-122.0200,37.4600],[-121.6000,37.3000],[-121.6000,38.4000],[-122.2000,38.4000],[-122.2600,38.0600],[-122.3000,38.0100],[-122.3600,37.9850]]},
 /* islands: real shape, blown up a little so they still read as islands at this scale */
 {id:'angel',n:'Angel Island',p:[[-122.4475,37.8610],[-122.4430,37.8680],[-122.4300,37.8725],[-122.4185,37.8670],[-122.4175,37.8580],[-122.4210,37.8500],[-122.4330,37.8545],[-122.4420,37.8565]],ex:1},
 {id:'alcatraz',n:'Alcatraz',p:[[-122.4262,37.8285],[-122.4238,37.8287],[-122.4205,37.8262],[-122.4198,37.8247],[-122.4222,37.8250],[-122.4250,37.8268]],ex:1.7,pk:13},
 {id:'ti',n:'Treasure Island',p:[[-122.3790,37.8295],[-122.3715,37.8330],[-122.3625,37.8240],[-122.3630,37.8160],[-122.3608,37.8118],[-122.3625,37.8072],[-122.3680,37.8068],[-122.3712,37.8105],[-122.3722,37.8165]],ex:1},
 {id:'redrock',n:'Red Rock',p:[[-122.4318,37.9295],[-122.4304,37.9306],[-122.4290,37.9290],[-122.4303,37.9279]],ex:1.6,pk:17},
 {id:'brooks',p:[[-122.362,37.898],[-122.353,37.8995],[-122.349,37.896],[-122.357,37.8945]],ex:1},
 {id:'seal',p:[[-122.5168,37.7788],[-122.5162,37.7793],[-122.5157,37.7787]],ex:2},
 {id:'farallon',n:'Southeast Farallon',p:[[-123.0085,37.6990],[-123.0050,37.7020],[-122.9990,37.7005],[-122.9985,37.6965],[-123.0045,37.6955]],ex:2.4,pk:26,only:'coast'},
 {id:'farnw',p:[[-123.103,37.768],[-123.098,37.771],[-123.095,37.766]],ex:2,only:'coast'}];
/* hills: lon, lat, height in real meters, radius in real meters */
const HILLS=[[-122.4476,37.7530,281,1500],[-122.4560,37.7585,270,1300],[-122.4150,37.7930,100,700],[-122.4060,37.8024,86,330],[-122.4180,37.8015,90,420],[-122.4350,37.7935,115,800],[-122.4730,37.7930,110,900],[-122.5030,37.7830,110,600],[-122.4150,37.7440,130,700],[-122.4330,37.6950,400,2600],[-122.4700,37.5900,350,4200],[-122.4700,37.5200,560,3800],
 [-122.4990,37.8330,281,1100],[-122.5180,37.8270,240,1000],[-122.4860,37.8390,220,900],[-122.5450,37.8480,310,1700],[-122.5000,37.8580,330,1500],[-122.5960,37.9235,784,3800],[-122.5500,37.9000,420,3000],[-122.4600,37.8850,170,900],[-122.4500,37.8960,230,1100],[-122.4760,37.9750,300,1600],[-122.6600,37.9450,480,3000],[-122.8100,38.0300,400,3600],[-123.0000,38.0000,170,900],
 [-122.4300,37.8615,240,620],[-122.3660,37.8100,103,330],[-122.4304,37.9292,55,90],[-122.4230,37.8267,41,150],[-122.2300,37.8800,540,2600],[-122.2100,37.8400,480,3000],[-122.2700,37.9200,300,2500],[-122.4050,37.9450,110,1100],[-122.1900,37.7900,430,2800],[-123.0035,37.6990,109,300],[-123.0990,37.7690,60,250]];
/* shoals: lon, lat, radius m, depth m */
const SHOAL=[[-122.335,37.865,3600,3.6],[-122.350,37.890,2600,3.4],[-122.450,37.945,2400,4],[-122.480,37.870,1500,3.6],[-122.300,37.740,3600,3.6],[-122.340,37.740,2500,4.5],[-122.570,37.795,1900,8]];

let G=null;/* the loaded map */
const wx=lon=>(lon-G.o[0])*M_LON/G.K,wz=lat=>-(lat-G.o[1])*M_LAT/G.K,ll=(lon,lat)=>[wx(lon),wz(lat)];
const toLon=x=>G.o[0]+x*G.K/M_LON,toLat=z=>G.o[1]-z*G.K/M_LAT;
const GEO={};
function loadMap(id){
 if(GEO[id]){G=GEO[id];return G}
 const m=MAPS[id];G={...m,id};
 const x0=wx(m.lon[0]),x1=wx(m.lon[1]),z0=wz(m.lat[1]),z1=wz(m.lat[0]),c=m.cell,nx=Math.ceil((x1-x0)/c)+1,nz=Math.ceil((z1-z0)/c)+1;
 Object.assign(G,{x0,x1,z0,z1,nx,nz});
 G.polys=LAND.filter(l=>!l.only||l.only===id).map(l=>{let p=l.p.map(q=>ll(...q));if(l.ex&&l.ex!==1){const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cz=p.reduce((s,q)=>s+q[1],0)/p.length;p=p.map(q=>[cx+(q[0]-cx)*l.ex,cz+(q[1]-cz)*l.ex])}return{...l,p}});
 G.hills=HILLS.map(h=>[...ll(h[0],h[1]),h[2]*m.vs,h[3]/m.K]).filter(h=>h[0]>x0-900&&h[0]<x1+900&&h[1]>z0-900&&h[1]<z1+900);
 /* rocks too small for the hill table stand up straight out of the water */
 G.rocks=G.polys.filter(l=>l.pk).map(l=>{const c=l.p.reduce((s,q)=>[s[0]+q[0]/l.p.length,s[1]+q[1]/l.p.length],[0,0]);return[...c,Math.max(...l.p.map(q=>Math.hypot(q[0]-c[0],q[1]-c[1]))),l.pk]});
 G.shoal=SHOAL.map(s=>[...ll(s[0],s[1]),s[2]/m.K,s[3]]);
 /* signed distance to shore on a grid. positive on land */
 const S=G.sdf=new Float32Array(nx*nz),I=G.isl=new Int8Array(nx*nz);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*c,z=z0+j*c;let d=1e9,inside=-1;
  G.polys.forEach((l,n)=>{const p=l.p;let inn=false;for(let a=0,b=p.length-1;a<p.length;b=a++){const ax=p[a][0],az=p[a][1],bx=p[b][0],bz=p[b][1];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inn=!inn;const vx=bx-ax,vz=bz-az,t=cl(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1),e=(x-ax-vx*t)**2+(z-az-vz*t)**2;if(e<d)d=e}if(inn)inside=n});
  S[j*nx+i]=(inside>=0?1:-1)*Math.sqrt(d);I[j*nx+i]=inside}
 /* hill heights only, for wind shadows */
 G.hg=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;G.hg[k]=S[k]>0?hillH(x0+i*c,z0+j*c)*sm(0,70,S[k])+8:0}
 solveTide();GEO[id]=G;return G}
function gridAt(A,x,z){const u=cl((x-G.x0)/G.cell,0,G.nx-1.001),v=cl((z-G.z0)/G.cell,0,G.nz-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*G.nx+i;return(A[k]*(1-f)+A[k+1]*f)*(1-g)+(A[k+G.nx]*(1-f)+A[k+G.nx+1]*f)*g}
const shore=(x,z)=>gridAt(G.sdf,x,z);/* world meters to the beach. negative on water */
const landId=(x,z)=>{const i=cl(Math.round((x-G.x0)/G.cell),0,G.nx-1),j=cl(Math.round((z-G.z0)/G.cell),0,G.nz-1),k=G.isl[j*G.nx+i];return k<0?'':G.polys[k].id};
function hillH(x,z){let h=0;for(const q of G.hills){const d=((x-q[0])**2+(z-q[1])**2)/(q[3]*q[3]);if(d<5)h=Math.max(h,q[2]*Math.exp(-d)*1.0)+Math.min(h,q[2]*Math.exp(-d))*.25}return h}
/* deep in the channels, shoaling toward the beach. boats touch bottom when this is shallower than their keel */
function depthAt(x,z,d=shore(x,z)){let dp=Math.min(22,.4+Math.max(0,-d)*.13);for(const s of G.shoal){const q=Math.hypot(x-s[0],z-s[1])/s[2];if(q<1.25)dp=Math.min(dp,mix(s[3],22,sm(.8,1.25,q)))}return dp}
function height(x,z){const d=shore(x,z)+(fbm(x*.021,z*.021)-.5)*9;if(d<0)return -depthAt(x,z,d);
 let up=0;for(const r of G.rocks)if(Math.abs(x-r[0])<r[2]&&Math.abs(z-r[1])<r[2])up=r[3]*sm(1,r[3]*1.5,d)*(.72+.56*fbm(x*.045+3,z*.045));
 const k=sm(4,95,d),rough=hillH(x,z);return up+.5+Math.min(d*.16,2.6)+k*(rough*(.82+.36*fbm(x*.009,z*.009))+rdg(ns(x*.012+7,z*.012))*rough*.16)}
const gnd=(x,z)=>Math.max(0,height(x,z));

/* ===== the tide =====
   Potential flow through the real channel shapes: water goes in one end and has to find its way out the Gate.
   It speeds up in the narrows, splits around the islands and dies on the flats without anyone drawing an arrow. */
function solveTide(){const c=2,nx=G.nx>>1,nz=G.nz>>1,N=nx*nz,phi=new Float32Array(N),con=new Float32Array(N),fix=new Uint8Array(N),src=new Float32Array(N),at=(i,j)=>j*nx+i;
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=G.x0+i*c*G.cell,z=G.z0+j*c*G.cell,d=shore(x,z);con[at(i,j)]=d<-3?Math.pow(depthAt(x,z,d),.9):0}
 const gate=wx(-122.4785);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=at(i,j),x=G.x0+i*c*G.cell,z=G.z0+j*c*G.cell,edge=i===0||j===0||j===nz-1||i===nx-1;if(!con[k])continue;
  if(x<gate-400/G.K*5){if(edge){fix[k]=1;phi[k]=0}}
  else if(G.id==='bay'){if(j===0){fix[k]=1;phi[k]=1}else if(j===nz-1){fix[k]=1;phi[k]=.92}}
  else if(x>gate+20)src[k]=.0006}
 /* relax it */const w=1.86;for(let it=0;it<420;it++)for(let q=0;q<2;q++)for(let j=0;j<nz;j++)for(let i=(j+q)&1;i<nx;i+=2){const k=at(i,j);if(!con[k]||fix[k])continue;let s=0,t=0;const e=(n)=>{if(con[n]){const g=(con[k]+con[n])/2;s+=g*phi[n];t+=g}};if(i)e(k-1);if(i<nx-1)e(k+1);if(j)e(k-nx);if(j<nz-1)e(k+nx);if(t)phi[k]+=w*((s+src[k]*400)/t-phi[k])}
 /* ebb velocity, downhill in phi */const U=new Float32Array(N),V=new Float32Array(N);let top=0;
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=at(i,j);if(!con[k])continue;const g=(a,b)=>{const A=con[a]?phi[a]:phi[k],B=con[b]?phi[b]:phi[k];return A-B},f=.25+.75*Math.min(1,con[k]/12);U[k]=i&&i<nx-1?g(k-1,k+1)*f:0;V[k]=j&&j<nz-1?g(k-nx,k+nx)*f:0}
 /* scale: the middle of the Gate is 1 */const gx=wx(-122.4785),gz=wz(37.8195);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=G.x0+i*c*G.cell,z=G.z0+j*c*G.cell;if(Math.hypot(x-gx,z-gz)<70)top=Math.max(top,Math.hypot(U[at(i,j)],V[at(i,j)]))}
 for(let k=0;k<N;k++){U[k]/=top||1;V[k]/=top||1;const m=Math.hypot(U[k],V[k]);if(m>1.12){U[k]*=1.12/m;V[k]*=1.12/m}}
 G.cu={nx,nz,c:c*G.cell,U,V}}
/* ebb at full strength, in units of the peak at the Gate. close to the beach there is relief, and right on it a little back eddy */
function ebbAt(x,z){const q=G.cu,u=cl((x-G.x0)/q.c,0,q.nx-1.001),v=cl((z-G.z0)/q.c,0,q.nz-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*q.nx+i,s=A=>(A[k]*(1-f)+A[k+1]*f)*(1-g)+(A[k+q.nx]*(1-f)+A[k+q.nx+1]*f)*g,d=-shore(x,z),r=d<=0?0:mix(-.18,1,sm(4,75,d));return[s(q.U)*r,s(q.V)*r]}

/* ===== finding a way around the land ===== */
function pathGrid(){if(G.pg)return G.pg;const c=2*G.cell,nx=Math.ceil((G.x1-G.x0)/c),nz=Math.ceil((G.z1-G.z0)/c),A=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const d=shore(G.x0+(i+.5)*c,G.z0+(j+.5)*c);A[j*nx+i]=d>-26?0:d>-48?2.4:d>-80?1.25:1}return G.pg={c,nx,nz,A}}
const clearLine=(a,b,m=-30)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/14);for(let i=0;i<=n;i++)if(shore(mix(a[0],b[0],i/n||0),mix(a[1],b[1],i/n||0))>m)return false;return true};
/* cheapest way by water. give it a clock and a boat speed and it counts the tide as well as the distance */
function route(a,b,t,kt=6){if(clearLine(a,b))return[b];
 const P=pathGrid(),{c,nx,nz}=P,cell=p=>{let bi=cl(Math.floor((p[0]-G.x0)/c),0,nx-1),bj=cl(Math.floor((p[1]-G.z0)/c),0,nz-1);for(let r=0;r<12;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const x=bi+i,z=bj+j;if(x>=0&&z>=0&&x<nx&&z<nz&&P.A[z*nx+x])return z*nx+x}return bj*nx+bi};
 const s=cell(a),e=cell(b),g=new Float32Array(nx*nz).fill(1e9),from=new Int32Array(nx*nz).fill(-1),ex=e%nx,ez=(e/nx)|0,H=[],h=k=>Math.hypot(k%nx-ex,((k/nx)|0)-ez);
 const push=(k,f)=>{H.push([f,k]);let i=H.length-1;while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let n=2*i+1;if(n>=H.length)break;if(n+1<H.length&&H[n+1][0]<H[n][0])n++;if(H[i][0]<=H[n][0])break;[H[i],H[n]]=[H[n],H[i]];i=n}}return t[1]};
 g[s]=0;push(s,h(s));while(H.length){const k=pop();if(k===e)break;const i=k%nx,j=(k/nx)|0;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){if(!p&&!q)continue;const x=i+p,z=j+q;if(x<0||z<0||x>=nx||z>=nz)continue;const n=z*nx+x;if(!P.A[n]||p&&q&&(!P.A[j*nx+x]||!P.A[z*nx+i]))continue;let v=(p&&q?1.414:1)*P.A[n];if(t!=null){const u=currentAt(G.x0+(x+.5)*c,G.z0+(z+.5)*c,t),L=p&&q?1.414:1;v/=cl(1+(u[0]*p+u[1]*q)/L/kt,.3,1)}v+=g[k];if(v<g[n]-1e-4){g[n]=v;from[n]=k;push(n,v+h(n))}}}
 if(from[e]<0)return[b];const pts=[b];let k=from[e];while(k>=0&&k!==s){pts.push([G.x0+(k%nx+.5)*c,G.z0+(((k/nx)|0)+.5)*c]);k=from[k]}pts.reverse();
 /* pull the string tight */const out=[];let cur=a,i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!clearLine(cur,pts[j],-34))j--;out.push(pts[j]);cur=pts[j];i=j+1}return out}
const pathLen=(a,p)=>{let d=0,c=a;for(const q of p){d+=Math.hypot(q[0]-c[0],q[1]-c[1]);c=q}return d};
