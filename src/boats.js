/* ===== boats: numbers =====
   MERMUG is the yardstick. Her table is the real one the boat runs on (mermug.com, First 42s7), knots by true wind angle and
   true wind speed. Every other displacement boat is that table bent to its type, then scaled until its average seconds per mile
   over a third beat, a third reach and a third run in 12 knots differs from hers by exactly the difference in PHRF rating. */
const TWS_=[4,6,8,10,12,14,16,20,24],TWA_=[40,50,60,75,90,110,120,135,150,165,180];
const MERMUG_POL=[
 [1.55,2.46,3.27,4.23,4.85,5.18,5.32,5.32,5.00],[3.24,4.83,5.96,6.70,7.13,7.35,7.45,7.50,7.46],[4.07,5.54,6.55,7.18,7.54,7.75,7.83,7.94,7.96],
 [4.33,5.79,6.79,7.38,7.73,7.96,8.14,8.32,8.42],[4.21,5.70,6.76,7.42,7.79,8.06,8.28,8.65,8.88],[4.05,5.63,6.84,7.58,8.00,8.34,8.63,9.05,9.41],
 [3.88,5.46,6.69,7.48,7.96,8.34,8.68,9.38,9.89],[3.37,4.90,6.12,7.08,7.67,8.09,8.46,9.26,10.17],[2.79,4.12,5.28,6.29,7.08,7.62,8.00,8.70,9.50],
 [2.47,3.59,4.48,5.18,5.61,5.92,6.19,6.78,7.44],[2.37,3.39,4.10,4.57,4.69,4.80,4.99,5.52,6.12]];
function tab(T,a,w){a=cl(a,0,180);let k=1;if(w<4){k=Math.pow(Math.max(0,w)/4,1.15);w=4}w=Math.min(w,24);
 let j=0;while(j<TWS_.length-2&&w>TWS_[j+1])j++;const g=(w-TWS_[j])/(TWS_[j+1]-TWS_[j]),at=i=>mix(T[i][j],T[i][j+1],g);
 if(a<40)return k*at(0)*Math.pow(sm(20,41,a),1.3);let i=0;while(i<TWA_.length-2&&a>TWA_[i+1])i++;return k*mix(at(i),at(i+1),(a-TWA_[i])/(TWA_[i+1]-TWA_[i]))}
/* how each kind of boat differs from a cruiser-racer. pt: points that many degrees closer. */
const KIND={
 cruiser:{pt:0,f:(a,w)=>1},
 full:{pt:-2,f:(a,w)=>w>16?.96:1.02-.02*(a>120)},
 sport:{pt:5,f:(a,w)=>1+sm(100,140,a)*sm(12,20,w)*.42},           /* gets up and planes */
 uldb:{pt:4,f:(a,w)=>1+sm(105,150,a)*sm(11,20,w)*.30},           /* Santa Cruz sleds surf */
 tri:{pt:1,f:(a,w)=>.93+sm(65,105,a)*(.22+.18*sm(8,16,w))},      /* flies on a reach, gives it back upwind */
 scow:{pt:-14,f:(a,w)=>.9+sm(70,110,a)*.25}};

/* ===== sails =====
   c: drive by true wind angle, relative to the best sail there is. lo/hi: the breeze it likes. bust: the breeze that breaks it. */
const lut=(p,x)=>{if(x<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(x<=p[i][0])return mix(p[i-1][1],p[i][1],(x-p[i-1][0])/(p[i][0]-p[i-1][0]));return p[p.length-1][1]};
const SAILS={
 genoa:{n:'Genoa',s:'120%',d:'Upwind and close reaching, light to 17 knots',c:[[0,1],[95,1],[120,.88],[150,.73],[180,.66]],lo:0,hi:17,bust:34,set:'jib',ov:1.2},
 jib:{n:'Jib',s:'100%',d:'Working jib for 16 knots and up',c:[[0,1],[90,.98],[120,.84],[150,.68],[180,.60]],lo:15,hi:34,bust:60,set:'jib',ov:.98},
 genn:{n:'Gennaker',s:'A-sail',d:'Beam to broad reach, 80 to 150 degrees',c:[[0,.05],[58,.12],[72,.62],[86,1],[140,1.03],[155,.93],[180,.78]],lo:0,hi:21,bust:27,set:'genn',ov:1.7,min:66},
 spin:{n:'Spinnaker',s:'S-sail',d:'Broad reach to dead downwind',c:[[0,.03],[85,.08],[100,.55],[122,.98],[142,1.06],[180,1.08]],lo:0,hi:23,bust:29,set:'spin',ov:1.9,min:94},
 /* foilers change size, not shape */
 f1:{n:'Light wing',s:'29 m',d:'Under 11 knots',c:[[0,1],[180,1]],lo:0,hi:12,bust:26,set:'rig',k:1.1},
 f2:{n:'All-round',s:'24 m',d:'11 to 19 knots',c:[[0,1],[180,1]],lo:10,hi:19,bust:34,set:'rig',k:1},
 f3:{n:'Heavy wing',s:'18 m',d:'19 knots and up',c:[[0,1],[180,1]],lo:18,hi:40,bust:60,set:'rig',k:.86}};
const FOILN={moth:[['Big rig','8.25 m²'],['Mid rig','7.8 m²'],['Small rig','7 m²']],wing:[['6 m wing','light'],['5 m wing','medium'],['4 m wing','nuking']]};
const windFit=(s,w)=>{let k=1;if(w<s.lo)k-=Math.min(.16,(s.lo-w)*.012);if(w>s.hi)k-=Math.min(.45,(w-s.hi)*.034);return k};
const drive=(id,a,w)=>{const s=SAILS[id];return Math.max(.02,lut(s.c,a)*windFit(s,w))};
function bestSail(b,a,w){let r=b.sails[0],q=0;for(const id of b.sails){const s=SAILS[id];if(s.min&&a<s.min+4||w>s.bust-2)continue;const e=drive(id,a,w);if(e>q){q=e;r=id}}return r}

/* ===== the fleet ===== */
const mono=['genoa','jib','genn','spin'],FT=.3048;
const BOATS=[
 {id:'mermug',n:'MERMUG',k:'Beneteau First 42s7',kind:'cruiser',phrf:72,L:12.95,B:4.11,T:2.3,disp:18220,mast:17.7,turn:.50,own:1,
  d:'1994 Bruce Farr hull, fin keel, spade rudder. The boat this game is named for. Sails to her own measured polars.',col:[.97,.97,.96],st:[.08,.20,.46],bot:[.10,.14,.30],kite:[[.05,.62,.66],[1,.78,.24],[1,.46,.32]]},
 {id:'exp27',n:'Express 27',k:'Carl Schumacher ULDB',kind:'sport',phrf:129,L:8.31,B:2.48,T:1.37,disp:2450,mast:11.6,turn:.80,
  d:'Bay Area classic. Light, twitchy, and it takes off downwind once the breeze is over 15.',col:[.95,.95,.93],st:[.75,.12,.14],bot:[.12,.12,.13],kite:[[.95,.2,.25],[1,1,1]]},
 {id:'j105',n:'J/105',k:'One-design sportboat',kind:'cruiser',pt:4,phrf:84,L:10.52,B:3.35,T:1.98,disp:7750,mast:15.4,turn:.62,
  d:'Points high and never surprises you. The biggest one-design keelboat fleet on the Bay.',col:[.96,.96,.95],st:[.08,.10,.14],bot:[.45,.08,.08],kite:[[.2,.45,.9],[1,1,1]]},
 {id:'olson30',n:'Olson 30',k:'Pacific Boats ULDB',kind:'uldb',phrf:99,L:9.14,B:2.84,T:1.55,disp:3600,mast:12.8,turn:.74,
  d:'Built in Santa Cruz, where they measure boats by how they surf.',col:[.20,.55,.75],st:[1,1,1],bot:[.9,.9,.88],kite:[[1,.85,.2],[.1,.3,.6]]},
 {id:'sc50',n:'Santa Cruz 50',k:'Bill Lee sled',kind:'uldb',phrf:0,L:15.24,B:3.66,T:2.44,disp:16500,mast:19.6,turn:.44,
  d:'Fast is fun. Scratch boat: owes everybody time.',col:[.96,.93,.84],st:[.85,.30,.10],bot:[.10,.25,.45],kite:[[1,.5,.1],[1,.8,.2],[.85,.15,.1]]},
 {id:'isl36',n:'Islander 36',k:'Alan Gurney sloop',kind:'cruiser',phrf:144,L:10.99,B:3.40,T:1.85,disp:13450,mast:15.0,turn:.54,
  d:'Heavy, stiff and dry. Happy in 28 knots off Alcatraz with one reef in.',col:[.95,.93,.86],st:[.12,.35,.24],bot:[.12,.25,.18],kite:[[.12,.45,.3],[1,1,.95]]},
 {id:'folk',n:'Nordic Folkboat',k:'Clinker long keel',kind:'full',phrf:234,L:7.68,B:2.20,T:1.20,disp:4250,mast:10.2,turn:.66,
  d:'Slow, pretty, and starts the pursuit race before everyone else has finished breakfast.',col:[.60,.34,.15],st:[.97,.95,.88],bot:[.55,.14,.10],kite:[[1,.3,.2],[1,1,1]],wood:1},
 {id:'f27',n:'F-27',k:'Corsair trimaran',kind:'tri',phrf:72,L:8.23,B:5.82,T:.40,disp:2600,mast:12.2,turn:.62,tri:1,
  d:'Same rating as MERMUG, opposite boat. Loves a beam reach, hates a beat, floats over the Berkeley flats.',col:[.96,.96,.95],st:[.95,.45,.05],bot:[.95,.95,.95],kite:[[.95,.35,.6],[.3,.2,.6]]},
 {id:'alma',n:'Alma',k:'1891 scow schooner',kind:'scow',phrf:312,L:18.0,B:6.9,T:.75,disp:120000,mast:16.2,turn:.26,lock:'alma',
  d:'Flat-bottomed hay hauler. Carries cannons it never had in real life.',col:[.20,.36,.30],st:[.90,.84,.68],bot:[.28,.14,.10],kite:[[.9,.85,.7],[.6,.2,.15]],schooner:1,wood:1},
 /* foilers race each other. nobody has a PHRF number for these, so theirs is worked out from the polar */
 {id:'f50',n:'F50',k:'Foiling catamaran, 50 ft',foil:'f50',L:15.0,B:8.8,T:1.6,disp:5300,mast:26,turn:.42,vf:.98,vmax:46,fly:1.35,up0:15.5,start:6.5,
  d:'Wing sail, T-foils, 40 knots. Stay up on the foils or watch the fleet leave.',col:[.10,.11,.14],st:[.05,.72,.74],bot:[.10,.11,.14]},
 {id:'moth',n:'International Moth',k:'11 ft hydrofoil dinghy',foil:'moth',L:3.35,B:2.25,T:.95,disp:250,mast:5.4,turn:.90,vf:1.62,vmax:30,fly:.62,up0:8.5,start:7.5,
  d:'One person, 30 kilos of carbon, no brakes. Swims a lot.',col:[.96,.96,.97],st:[1,.35,.25],bot:[.9,.9,.9]},
 {id:'wing',n:'Wing foil',k:'Board, wing, wetsuit',foil:'wing',L:1.55,B:.62,T:.7,disp:200,mast:2.9,turn:1.25,vf:2.0,vmax:25,fly:.55,up0:7,start:9.5,
  d:'The Crissy Field commute. Tiny turning circle. Fits under everything and over nothing.',col:[.96,.60,.12],st:[.1,.1,.12],bot:[.2,.2,.22]}];
const boatBy=id=>BOATS.find(b=>b.id===id);
/* foiler polar: fraction of vmax by angle, and what the breeze gives you */
const FSH=[[0,0],[30,0],[38,.40],[45,.56],[55,.66],[75,.82],[95,.95],[115,1],[135,.96],[148,.82],[160,.55],[180,.34]];
function foilKt(b,a,w){return b.vmax*lut(FSH,a)*lut([[0,0],[b.start*.7,.22],[b.start,.46],[b.start*1.5,.70],[b.start*2.1,.90],[b.start*3,1],[40,1]],w)}
const dispKt=(b,a,w)=>Math.min(b.up0*.62,w*.62)*Math.pow(sm(20,48,a),1.2)*(1-.25*sm(140,180,a));
/* target boat speed in knots with the right sail and good trim */
function polar(b,a,w,up=1){a=Math.abs(a);if(b.foil){const f=foilKt(b,a,w);return up&&f>b.up0*.8?f:Math.max(dispKt(b,a,w),0)}
 const K=KIND[b.kind];return b.f*tab(MERMUG_POL,a<90?a+(b.pt??K.pt)*sm(95,55,a):a,w)*K.f(a,w)}
/* best angles to work up and down wind */
function vmg(b,w){w=cl(Math.round(w*2)/2,1,40);const m=b.vm||(b.vm={});if(m[w])return m[w];let u=[45,0],d=[150,0];for(let a=28;a<=178;a+=1){const v=polar(b,a,w)*Math.cos(a*D2R);if(v>u[1])u=[a,v];if(-v>d[1])d=[a,-v]}return m[w]={up:u,dn:d}}
/* seconds per nautical mile, a third each way, in w knots */
const spm=(b,w=12)=>{const g=vmg(b,w),r=(polar(b,70,w)+polar(b,90,w)+polar(b,110,w))/3;return(3600/g.up[1]+3600/g.dn[1]+3600/r)/3};
{const M=BOATS[0];M.f=1;const s0=spm(M);for(const b of BOATS){b.sails=b.foil?['f1','f2','f3']:mono;
 if(b.foil){b.phrf=Math.round((M.phrf+spm(b,15)-spm(M,15))/3)*3;continue}
 let lo=.3,hi=2.5;for(let i=0;i<40;i++){b.f=(lo+hi)/2;b.vm=null;spm(b)-s0>b.phrf-M.phrf?lo=b.f:hi=b.f}}}
const sailName=(b,id)=>b.foil&&FOILN[b.foil]?FOILN[b.foil][['f1','f2','f3'].indexOf(id)]:[SAILS[id].n,SAILS[id].s];
const rate=r=>r<0?'+'+-r:''+r;/* a negative rating is written plus: it owes time to scratch */
