/* ===== the race itself =====
   No drawing in here, so it runs in node: `node test/sim.mjs`.
   dt is real seconds. R.t is race seconds, which run G.K x R.vf times faster. */
let R=null;
const SKIP=[['Kyle','exp27'],['Johnny G','j105'],['Steph','olson30'],['JimDawg','isl36'],['Dwayne','sc50'],['Doug','folk'],['Steve','f27'],['Bob','isl36'],['Gary','j105'],['Dave','exp27'],['Maggie','olson30']];
const newBoat=(b,x,z,ps)=>({b,x,z,ps,v:2,r:0,rud:0,sail:b.sails[0],to:null,chg:0,trim:.3,man:0,reef:0,heel:0,pit:0,fly:0,air:false,hs:1,use:0,broach:0,pen:0,gnd:0,bot:0,swp:[],leg:0,done:0,start:0,skill:1,des:ps,tk:0,path:null,side:1,lee:0,msg:null,
 tws:10,twa:1,aws:10,awa:1,cu:[0,0],w:[10,0,.5],gv:[0,0],hp:100});
function newRace(o){const d=o.def,b=boatBy(o.boat);loadMap(d.map);setAir({...d.wx,...o.wx});
 const foil=!!b.foil,vf=o.vf||(b.vf??(d.vf??(d.map==='coast'?3.9:3.6))*(foil?1:cl(spm(b,12)/spm(boatBy('mermug'),12),.9,1.35))),N=o.n??9;
 R={def:d,b,vf,rate:G.K*vf,clock:0,t:0,pre:o.pre??16,phase:'pre',fleet:[],ev:[],ships:[],obs:piers(),lvl:o.lvl??1,place:0};
 const C=R.C=layCourse(d,N+1);R.C.nm*=1;
 /* foilers sail one-design. everybody else gets a mixed fleet around the player's rating */
 let field=[];if(foil)for(let i=0;i<N;i++)field.push([SKIP[i][0],b.id]);else{const near=BOATS.filter(q=>!q.foil&&!q.lock&&q.id!=='mermug').sort((p,q)=>Math.abs(p.phrf-b.phrf)-Math.abs(q.phrf-b.phrf));for(let i=0;i<N;i++)field.push([SKIP[i][0],(o.fleet||(i%3===2?near[rnd(near.length)].id:near[i%5].id))]);if(b.id!=='mermug'&&N>5)field[4]=['MERMUG','mermug']}
 if(o.field)field=o.field.slice(0,N);
 const all=[['You',b.id],...field],back=C.dir+Math.PI;
 all.forEach(([n,id],i)=>{const q=boatBy(id),sl=(i*7+5)%all.length,k=(sl+.5)/all.length-.5,side=polar2(C.line,C.dir+Math.PI/2,k*C.len*.8),u=vmg(q,AIR.kt),up=C.up,hd=up?AIR.from*D2R+(k<0?-1:1)*0-u.up[0]*D2R:C.dir,
  sp=polar(q,up?u.up[0]:Math.abs(wrap(AIR.from*D2R-hd))/D2R,AIR.kt)*KT*vf,dist=cl(sp*(R.pre)*.62,26,120)+(i?rnd(3)*4:6)+sl%2*22;
  const p=polar2(side,hd+Math.PI,dist);for(const w of R.fleet){const g=Math.hypot(w.x-p[0],w.z-p[1]),m=(w.b.L+q.L)*.55+3;if(g<m){p[0]-=Math.sin(hd)*(m-g+4);p[1]+=Math.cos(hd)*(m-g+4)}}for(let t=0;t<30&&shore(...p)>-26;t++){p[0]+=Math.sin(C.dir)*8;p[1]-=Math.cos(C.dir)*8}
  const s=newBoat(q,p[0],p[1],hd);s.n=n;s.i=i;s.me=i===0;s.v=sp/KT/vf*.55;s.skill=i?mix(.915,.985,hs(i*7+(o.seed||0),d.id.length))*(1+(R.lvl-1)*.045):1;s.swp=C.marks.map(()=>({a:0,b:null,ok:0}));s.rtg=q.phrf;if(i===0)s.assist=o.assist;s.sail=bestSail(q,up?45:110,AIR.kt);s.pal=i;R.fleet.push(s)});
 R.me=R.fleet[0];
 /* pursuit: the slowest rating leaves at zero, everyone else waits out their handicap */
 if(d.pursuit){const mx=Math.max(...R.fleet.map(s=>s.rtg));for(const s of R.fleet)s.start=foil?0:(mx-s.rtg)*C.nm}
 for(const s of R.fleet)planTour(s);
 if(d.map==='bay'&&!o.quiet){R.ships.push(ship('ship',.10+.2*hs(o.seed||0,31)),ship('ferry',hs(o.seed||0,37)*.4))}else if(!o.quiet)R.ships.push(ship('tanker',.3));
 return R}
const ship=(k,t)=>{const l=LANES[k],p=l.p.map(q=>ll(...q)),s={k,...l,p,d:0,dir:1,len:pathLen(p[0],p.slice(1))};s.d=t*s.len;posShip(s);return s};
function posShip(s){let d=s.d,i=0;for(;i<s.p.length-2;i++){const l=Math.hypot(s.p[i+1][0]-s.p[i][0],s.p[i+1][1]-s.p[i][1]);if(d<l)break;d-=l}const a=s.p[i],b=s.p[i+1],t=brg(a,b),h=t+(s.dir<0?Math.PI:0);s.ps=s.ps==null?h:s.ps+wrap(h-s.ps)*.02;s.x=a[0]+Math.sin(t)*d;s.z=a[1]-Math.cos(t)*d}
const say=(o,t,k='')=>{if(R&&(o.me||k==='all'))R.ev.push({t,k,o})};

/* ===== wind on the boat ===== */
function airOn(o){const w=windAt(o.x,o.z,R.clock);let k=1;
 for(const q of R.fleet){if(q===o||q.gone)continue;const dx=o.x-q.x,dz=o.z-q.z,al=dx*AIR.wd[0]+dz*AIR.wd[1];if(al<2||al>q.b.mast*5.5)continue;const ac=Math.abs(dx*AIR.wd[1]-dz*AIR.wd[0]),wd=5+q.b.L*.35+al*.10;if(ac<wd)k=Math.min(k,1-.30*(1-al/(q.b.mast*5.5))*(1-ac/wd))}
 for(const s of R.ships){const dx=o.x-s.x,dz=o.z-s.z,al=dx*AIR.wd[0]+dz*AIR.wd[1];if(al>0&&al<120&&Math.abs(dx*AIR.wd[1]-dz*AIR.wd[0])<s.L*.4)k=Math.min(k,.45+.55*al/120)}
 o.shade=k;w[0]*=k;return w}
function sense(o){const w=o.w=airOn(o),c=o.cu=currentAt(o.x,o.z,R.t),f=w[1],rx=-Math.sin(f)*w[0]-c[0],rz=Math.cos(f)*w[0]-c[1];
 o.tws=Math.hypot(rx,rz);o.twd=Math.atan2(-rx,rz);o.twa=wrap(o.twd-o.ps);const ax=rx-Math.sin(o.ps)*o.v,az=rz+Math.cos(o.ps)*o.v;o.aws=Math.hypot(ax,az);o.awa=wrap(Math.atan2(-ax,az)-o.ps)}
const idealTrim=a=>cl((Math.abs(a)/D2R-24)/125,0,1);
function setSail(o,id){if(!o.b.sails.includes(id)||(o.to||o.sail)===id||o.broach>0)return false;const kite=s=>SAILS[s].set==='genn'||SAILS[s].set==='spin',t=kite(id)&&kite(o.sail)?7:kite(id)||kite(o.sail)?5.5:o.b.foil?4:6;o.to=id;o.chg=o.chgT=t*(o.b.L<10?.75:1);return true}

/* ===== one boat, one step ===== */
function sail(o,dt){const b=o.b,vk=KT*R.vf;sense(o);const at=Math.abs(o.twa)/D2R,w=o.tws,sg=o.twa>0?1:-1;
 if(o.chg>0){o.chg-=dt*(o.use?1.5:1);if(o.chg<=0){o.sail=o.to;o.to=null;o.chg=0;say(o,sailName(b,o.sail)[0]+' set','sail')}}
 /* how much of the polar are we getting */
 let best=0;for(const id of b.sails)best=Math.max(best,drive(id,at,w));let e=drive(o.sail,at,w)/best;const S=SAILS[o.sail];o.fit=e;
 if(o.chg>0)e=Math.min(e,b.foil?.75:.62);
 if(o.man){const d=o.trim-idealTrim(o.awa);o.terr=d;e*=Math.abs(d)<.05?1.012:Math.max(.35,1-Math.pow(Math.abs(d)-.05,1.4)*2.1)}else{o.trim+=(idealTrim(o.awa)-o.trim)*Math.min(1,dt*3);o.terr=0;e*=.985}
 const over=Math.max(0,w-(b.foil?26:20.5));if(o.reef)e*=w<18?mix(.86,.98,sm(8,18,w)):1;else e*=1-Math.min(.16,over*.018);
 e*=o.skill;if(o.pen>0){o.pen-=dt;e*=.42}if(o.use)e*=1.07;
 let T=b.foil?0:polar(b,at,w)*e;
 if(b.foil){const f=foilKt(b,at,w)*e;if(o.air){T=f;if(o.v<b.up0*.76){o.air=false;say(o,'Off the foils','bad')}}else{T=f>b.up0*1.04?b.up0*1.12:dispKt(b,at,w)*e;if(o.v>b.up0){o.air=true;say(o,'Flying','good')}}}
 o.fly+=((o.air?1:0)-o.fly)*Math.min(1,dt*2.2);
 /* knockdowns: too much sail for too long */
 const kite=S.set==='genn'||S.set==='spin',big=b.foil?0:cl((o.aws*o.aws*Math.sin(Math.min(Math.abs(o.awa),1.5708))*(kite?1.25:1)*(o.reef?.72:1)*(o.sail==='jib'?.82:1))/(b.tri?900:560),0,2.4),ht=b.foil?(b.foil==='f50'?.05:-.16)*sg*sm(35,60,at):sg*Math.min(b.tri?.16:.62,big*.40)*(b.kind==='scow'?.4:1);
 if(!b.foil&&o.me&&o.broach<=0&&(big>1.55&&at>45||w>S.bust)&&!o.pen){o.risk=(o.risk||0)+dt*(o.man&&o.terr>.18?.0:1);if(o.risk>2.4){o.broach=3.4;o.risk=0;say(o,kite?'Broach! Too much kite':'Rounded up. Reef or change down','bad')}}else o.risk=Math.max(0,(o.risk||0)-dt);
 if(o.broach>0){o.broach-=dt;T*=.25;o.rud=mix(o.rud,sg,.8)}
 /* gybing in a breeze */
 if(o.ls&&o.ls!==sg){if(at>120){if(o.me)say(o,'Gybe','man');if(w>19&&Math.abs(o.r)>b.turn*.8&&!b.foil){o.v*=.72;if(o.me)say(o,'Crash gybe','bad')}}else if(at<70&&o.me)say(o,'Tacking','man');o.side=sg}o.ls=sg;
 /* the bottom */
 const sd=shore(o.x,o.z),dp=depthAt(o.x,o.z,sd),dr=b.T*(1-.6*o.fly);o.dp=dp;if(dp<dr&&!o.done){o.v-=o.v*Math.min(1,dt*mix(.6,2.6,cl((dr-dp)/1.2,0,1)));if(!o.bot){o.bot=1;say(o,'Touching bottom','bad')}if(T>1.4)T=1.4}else o.bot=0;
 if(o.done)T*=.6;
 const up=T>o.v,ka=b.foil?(up?(o.air?.22:.20):.30):(up?.30*Math.sqrt(8000/(b.disp+6000)+.45):.24);o.v+=(T-o.v)*Math.min(1,ka*(up&&o.use?1.7:1)*dt);
 /* helm */
 const rt=o.rud*b.turn*(.30+.70*sm(0,b.foil?9:3.6,o.v))*(o.use?1.2:1);o.r+=(rt-o.r)*Math.min(1,dt*4.2);o.ps=wrap(o.ps+o.r*dt);o.v-=o.v*Math.abs(o.r)*(b.foil?.055:.15)*dt;if(o.v<.05)o.v=.05;
 /* leeway, then the river it is all floating on */
 o.lee=(b.foil&&o.air?1.5:4.2*Math.sqrt(w/12)*(b.kind==='scow'?2:1))*D2R*sm(115,45,at);const h=o.ps-sg*o.lee;o.gv=[Math.sin(h)*o.v+o.cu[0],-Math.cos(h)*o.v+o.cu[1]];o.x+=o.gv[0]*vk*dt;o.z+=o.gv[1]*vk*dt;
 o.sog=Math.hypot(...o.gv);o.heel+=((o.broach>0?sg*.95:ht)-o.r*.10*(b.foil?1:.6)-o.heel)*Math.min(1,dt*(b.foil?3:1.7));
 /* land */
 if(shore(o.x,o.z)>-3-b.B*.3){const g=[shore(o.x+12,o.z)-shore(o.x-12,o.z),shore(o.x,o.z+12)-shore(o.x,o.z-12)],l=Math.hypot(...g)||1,p=(shore(o.x,o.z)+3+b.B*.3);o.x-=g[0]/l*p;o.z-=g[1]/l*p;o.v*=Math.exp(-dt*4);if(!o.gnd){o.gnd=1;say(o,'Aground! Turn for deep water','bad');o.hit=1}}else if(sd<-14)o.gnd=0;
 for(const q of R.obs)bump(o,q[0],q[1],q[2]+b.B*.5,'Hit the bridge pier');
 o.hs=cl(o.hs+(o.use?-.30:.045)*dt,0,1);if(o.hs<=0)o.use=0}
function bump(o,x,z,r,t){const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz);if(d>=r)return false;const l=d||1;o.x=x+dx/l*r;o.z=z+dz/l*r;o.v*=.35;if(t&&!(o.bt>R.clock)){say(o,t,'bad');o.bt=R.clock+3;o.hit=1}return true}

/* ===== right of way ===== */
function rules(){const F=R.fleet;for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const a=F[i],b=F[j];if(a.gone||b.gone||R.battle&&(a.sunk||b.sunk)||a.wait||b.wait)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),m=(a.b.L+b.b.L)*.27+1;if(d>=m)continue;
  const l=d||1,p=(m-d)/2;a.x-=dx/l*p;a.z-=dz/l*p;b.x+=dx/l*p;b.z+=dz/l*p;if(R.battle){a.v*=.96;b.v*=.96;continue}
  if(a.ct>R.clock||b.ct>R.clock||a.done||b.done||R.phase==='pre'||R.def.pursuit&&(!a.off||!b.off))continue;a.ct=b.ct=R.clock+5;
  /* wind over the starboard side is starboard tack, and has rights. same tack: the leeward boat does */
  let w,why;const sa=a.twa>0,sb=b.twa>0;if(sa!==sb){w=sa?b:a;why='Port gives way to starboard'}else{const al=dx*AIR.wd[0]+dz*AIR.wd[1];w=al>0?a:b;why='Windward boat keeps clear'}
  w.v*=.6;if(w.me){w.pen=5;say(w,'Foul. '+why,'bad');w.fouls=(w.fouls||0)+1}else{w.pen=3;const o=w===a?b:a;if(o.me){o.v*=.88;say(o,w.n+' fouled you','good')}}}}

/* ===== marks ===== */
function rounding(o,i){const m=R.C.marks[i],s=o.swp[i];if(s.ok)return;const a=brg(m.p,[o.x,o.z]);if(s.b!=null)s.a+=wrap(a-s.b);s.b=a;const got=m.dir?s.a*m.dir:Math.abs(s.a);s.k=cl(got/m.need,0,1);
 if(got>=m.need){s.ok=1;o.path=null;if(o.me){o.split=R.t;say(o,m.n+(R.C.any?' done':' rounded'),'mark')}if(!R.C.any){o.leg++;const n=o.swp[o.leg];if(n){n.a=0;n.b=null}}else o.leg=o.swp.filter(q=>q.ok).length}}
const seg=(a,b,c,d)=>{const x=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return x(a,b,c)*x(a,b,d)<0&&x(c,d,a)*x(c,d,b)<0};
function progress(o,px,pz){const C=R.C;if(o.done)return;if(!o.off){/* waiting to start */
  const cross=seg([px,pz],[o.x,o.z],C.A,C.B),out=(o.x-C.line[0])*Math.sin(C.dir)-(o.z-C.line[1])*Math.cos(C.dir)>0;
  if(cross&&(out||C.any)){if(R.t<o.start){if(!o.ocs){o.ocs=1;o.pen=4;say(o,'Over early! Penalty','bad')}o.off=1}else{o.off=1;say(o,o.start&&R.t-o.start<60||!o.start&&R.t<50?'Clean start!':'Started','good')}o.t0=o.start}
  return}
 if(C.any)for(let i=0;i<C.marks.length;i++)rounding(o,i);else if(o.leg<C.marks.length)rounding(o,o.leg);
 for(const m of C.marks)if(!m.isl&&bump(o,m.p[0],m.p[1],BUOY_R+o.b.B*.4,'You touched the mark'))if(o.me)o.pen=Math.max(o.pen,3);
 if(o.leg>=C.marks.length&&seg([px,pz],[o.x,o.z],C.A,C.B)){o.done=R.t;o.el=R.t-o.start*(R.def.pursuit?1:0);o.cor=o.el-o.rtg*C.nm;R.place++;o.fin=R.place;say(o,'Finished','fin')}}
/* where things stand: live corrected order from distance still to sail */
function toGo(o){const C=R.C;if(o.done)return 0;const pts=[];if(C.any){let c=[o.x,o.z],d=0,left=(o.tour||[0,1,2]).filter(i=>!o.swp[i].ok);for(const i of left){const m=C.marks[i];d+=Math.max(0,Math.hypot(m.p[0]-c[0],m.p[1]-c[1])-m.r)+m.r*2.6*(1-(o.swp[i].k||0));c=m.p}return d+Math.hypot(C.line[0]-c[0],C.line[1]-c[1])}
 let c=[o.x,o.z],d=0;for(let i=o.leg;i<C.marks.length;i++){const m=C.marks[i];d+=Math.hypot(m.p[0]-c[0],m.p[1]-c[1])+(m.isl?m.r*m.sweep*.5*(i===o.leg?1-(o.swp[i].k||0)*.7:1):0);c=m.p}return d+Math.hypot(C.end[0]-c[0],C.end[1]-c[1])}
function standings(){const T=R.C.nm*NM/G.K,a=R.fleet.filter(o=>!o.gone||o.done).map(o=>{if(o.done)return{o,c:R.def.pursuit?o.done:o.cor,f:1};const d=toGo(o)*G.K/NM,s=o.b._spm||(o.b._spm=spm(o.b,cl(AIR.kt,6,20))),el=Math.max(0,R.t-o.start*(R.def.pursuit?1:0))+d*s*1.0;return{o,c:R.def.pursuit?Math.max(R.t,o.start)+d*s:el-o.rtg*R.C.nm}});return a.sort((p,q)=>p.c-q.c)}

/* ===== the other skippers ===== */
const PERM=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
function planTour(o){const C=R.C;o.tdir=C.marks.map(m=>m.dir);if(!C.any)return;
 /* which way around? every skipper does the tide math, and nobody agrees */
 let best=1e9;for(const p of PERM)for(const s of[-1,1]){let c=C.line,t=o.start,f=0;for(const i of[...p,-1]){const e=i<0?C.line:C.marks[i].p;const l=Math.hypot(e[0]-c[0],e[1]-c[1]);let tt=0;for(let k=0;k<6;k++){const u=(k+.5)/6,x=mix(c[0],e[0],u),z=mix(c[1],e[1],u),w=windAt(x,z,0),cu=currentAt(x,z,t+tt),h=brg(c,e),a=Math.abs(wrap(w[1]-h))/D2R,g=vmg(o.b,w[0]);let v=a<g.up[0]?g.up[1]/Math.max(.62,Math.cos(a*D2R)):a>g.dn[0]?g.dn[1]/Math.max(.8,-Math.cos(a*D2R)):polar(o.b,a,w[0]);v+=cu[0]*Math.sin(h)-cu[1]*Math.cos(h);tt+=l/6*G.K/KT/Math.max(1,v)}t+=tt;c=e}f=t*(1+(o.me?0:hs(o.i*13+p[0]*3+p[1],s+AIR.from|0)*.10));if(f<best){best=f;o.tour=p;/* keep turning the same way */const th=[C.line,...p.map(i=>C.marks[i].p),C.line];p.forEach((i,k)=>{const a=th[k],b=C.marks[i].p,c2=th[k+2];o.tdir[i]=Math.sin(brg(a,b)-brg(b,c2))>0?-1:1})}}}
function aimAt(o){o.nr=0;if(R.battle)return huntAim(o);const C=R.C,me=[o.x,o.z];if(!o.off&&!R.battle){const over=(o.x-C.line[0])*Math.sin(C.dir)-(o.z-C.line[1])*Math.cos(C.dir)>2;if(over){const sd=polar2(C.line,C.dir+Math.PI/2,(((o.x-C.line[0])*Math.cos(C.dir)+(o.z-C.line[1])*Math.sin(C.dir))>0?1:-1)*C.len*.62);return polar2(sd,C.dir+Math.PI,30)}const k=((o.i*2.63+.5)%R.fleet.length)/R.fleet.length-.5;return polar2(polar2(C.line,C.dir+Math.PI/2,k*C.len*.72),C.dir,16)}
 let i=C.any?(o.tour||[0,1,2]).find(q=>!o.swp[q].ok):o.leg<C.marks.length?o.leg:null;if(i==null)return polar2(C.end,brg(me,C.end),14);
 const m=C.marks[i],d=Math.hypot(o.x-m.p[0],o.z-m.p[1]),dir=m.dir||o.tdir[i]||1,r=m.r+(m.isl?26:9+o.b.L*.55),b=brg(m.p,me);
 if(C.any&&!m.dir){/* the sweep already banked counts either way, so go the way that finishes it */const s=o.swp[i].a;if(Math.abs(s)>.9&&Math.sign(s)!==dir&&d<m.r+120)o.tdir[i]=Math.sign(s)}
 /* close to an island: walk the shore the right way around, as far ahead as there is a clear line. the router would happily go back the other way */
 if(m.isl&&d<m.r+95){let q=null;for(const s of[1.7,1.4,1.15,.9,.7,.5,.3]){const h=b+dir*s;let l=m.r*.4;while(l<m.r+150&&shore(m.p[0]+Math.sin(h)*l,m.p[1]-Math.cos(h)*l)>-34)l+=8;q=polar2(m.p,h,l);if(clearLine(me,q,-o.b.B-8))break}o.nr=1;return q}
 /* aim at the tangent, and keep walking it around the mark */
 const tan=d>r?Math.acos(cl(r/d,-1,1)):.0;return polar2(m.p,b+dir*(tan+(d<r*1.9?(m.isl?.95:.62):.12)),r)}
function steerTo(o,tx,tz){const b=o.b,dx=tx-o.x,dz=tz-o.z,D=Math.hypot(dx,dz)||1,ux=dx/D,uz=dz/D,g=vmg(b,o.tws),cur=o.twa>0?1:-1,md=Math.max(3,b.L*.8);let bs=-1e9,bh=o.ps;
 const L=b._cand||(b._cand=[]);L.length=0;for(let a=-180;a<180;a+=12)L.push(a);L.push(g.up[0],-g.up[0],g.dn[0],-g.dn[0],g.up[0]+7,-g.up[0]-7,Math.atan2(ux,-uz)/D2R*-1+o.twd/D2R);
 const look=[b.L+8,32,60,100,150,210];
 for(const q of L){if(Math.abs(wrap(q*D2R))/D2R<g.up[0]-6)continue;const ta=wrap(q*D2R),h=wrap(o.twd-ta),v=polar(b,Math.abs(ta)/D2R,o.tws)+.02,hh=h-(ta>0?1:-1)*o.lee,/* the tide here, and the tide where this heading leads */ca=D>90?currentAt(o.x+Math.sin(hh)*95,o.z-Math.cos(hh)*95,R.t):o.cu,gx=Math.sin(hh)*v+o.cu[0]*.5+ca[0]*.5,gz=-Math.cos(hh)*v+o.cu[1]*.5+ca[1]*.5;let s=gx*ux+gz*uz;const ref=Math.max(3,g.dn[1]);{const r=Math.min(130,D),q=gridAt(AIR.shade,o.x+gx/(Math.hypot(gx,gz)||1)*r,o.z+gz/(Math.hypot(gx,gz)||1)*r);s-=ref*(1-q)*.55*sm(30,140,D)}
  if((ta>0?1:-1)!==cur&&Math.abs(ta)>.25)s-=ref*(Math.abs(ta)<1.4?.15:.07)*(b.foil?1.4:1)*(R.clock-(o.tkAt||-9)<9?3.4:R.clock<o.cmt?2.6:1)*Math.max(.5,sm(12,60,D));
  s-=Math.abs(wrap(h-o.ps))*ref*.018;const gl=Math.hypot(gx,gz)||1;
  for(const r of look){if(r>D+20)break;const x=o.x+gx/gl*r,z=o.z+gz/gl*r,sh=shore(x,z),dpp=sh>-60?depthAt(x,z,sh):20;if(sh>-md-6||dpp<b.T+.35){s-=ref*(r<70?3.2:r<120?1.5:.7);break}for(const p of R.obs){if(Math.abs(p[0]-x)<30&&Math.abs(p[1]-z)<30&&Math.hypot(p[0]-x,p[1]-z)<p[2]+b.B+7){s-=ref*(r<70?2:.6);break}}}
  /* traffic */
  for(const k of R.ships){const kx=Math.sin(k.ps)*k.dir,kz=-Math.cos(k.ps)*k.dir;for(const r of[30,70,120]){const T=r/(gl*KT*R.vf),x=o.x+gx/gl*r-k.x-Math.sin(k.ps)*k.sp*T,z=o.z+gz/gl*r-k.z+Math.cos(k.ps)*k.sp*T,al=x*Math.sin(k.ps)-z*Math.cos(k.ps),ac=Math.abs(x*Math.cos(k.ps)+z*Math.sin(k.ps));if(Math.abs(al)<k.L*.62&&ac<k.B+12)s-=ref*1.5}}
  for(const k of R.fleet){if(k===o||k.gone)continue;const X=k.x-o.x,Z=k.z-o.z,d=Math.hypot(X,Z);if(d>46)continue;const t=1.6,x=X+(k.gv[0]-gx)*KT*R.vf*t,z=Z+(k.gv[1]-gz)*KT*R.vf*t,m=(b.L+k.b.L)*.42+2;const give=(k.twa>0)!==(ta>0)?ta<0:X*AIR.wd[0]+Z*AIR.wd[1]>0;if(Math.hypot(x,z)<m||Math.hypot(X+x,Z+z)/2<m)s-=ref*(give?.55:.12)}
  if(s>bs){bs=s;bh=h}}
 if((wrap(o.twd-bh)>0?1:-1)!==cur)o.tkAt=R.clock;o.vmc=bs;return bh}
function think(o,dt){
 /* not getting anywhere? stop short tacking and take a long board out of the worst of it */
 if(R.clock>(o.ck||0)){const g=o.off&&!R.battle?toGo(o):0;if(o.off&&o.tg&&o.tg-g<28)o.cmt=R.clock+26;o.tg=g;o.ck=R.clock+22}
o.tk-=dt;if(o.tk<=0){o.tk=.32+hs(o.i,R.clock*3|0)*.2;let a=aimAt(o);
  /* stick with a route once chosen: picking the shortest again on every tack sends you round the other side of the island */
  if(!o.nr&&!clearLine([o.x,o.z],a,-o.b.B-9)){const me=[o.x,o.z],see=p=>clearLine(me,p,-o.b.B-7);let P=o.path;if(P&&(o.pl!==o.leg||R.clock-o.pt>40))P=null;
   if(P){let k=-1;for(let i=0;i<P.length;i++)if(see(P[i]))k=i;if(k>=0){P=P.slice(k);if(P.length>1&&Math.hypot(P[0][0]-o.x,P[0][1]-o.z)<16)P=P.slice(1);o.seen=R.clock}else if(R.clock-(o.seen||0)>5)P=null}
   if(!P){P=route(me,a,R.t,Math.max(3.5,vmg(o.b,AIR.kt).up[1]*1.15));o.pt=o.seen=R.clock;o.pl=o.leg}o.path=P;a=P[0]}
  o.aim=a;o.des=steerTo(o,a[0],a[1])}
 o.rud=cl(wrap(o.des-o.ps)*2.6-o.r*.5,-1,1);
 /* hold back at the line */
 if(!o.off&&R.t<o.start){const C=R.C,d=-((o.x-C.line[0])*Math.sin(C.dir)-(o.z-C.line[1])*Math.cos(C.dir)),left=(o.start-R.t)/R.rate,vk=KT*R.vf;if(d/(Math.max(1,o.v)*vk*.72)<left+.8||d<5)o.v-=o.v*Math.min(1,dt*(d<14?2.2:1.0));if(d<9&&d>-12)o.v*=Math.exp(-dt*3)}
 o.st=(o.st||0)-dt;if(o.st<=0&&!o.to){o.st=2.5+hs(o.i,9);const at=Math.abs(wrap(o.twd-o.des))/D2R,s=bestSail(o.b,at,o.tws);if(s!==o.sail&&drive(s,at,o.tws)>drive(o.sail,at,o.tws)*1.07)setSail(o,s);o.reef=o.tws>21&&!o.b.foil?1:o.tws<19?0:o.reef}
 o.use=o.hs>.6&&hs(o.i,R.clock/9|0)<.4&&o.off?1:o.use&&o.hs>.1?1:0}

/* ===== everyone, one step ===== */
function step(dt,inp){R.clock+=dt;const race=dt*R.rate;
 if(R.phase==='pre'){R.pre-=dt;R.t=-Math.max(0,R.pre)*R.rate;if(R.pre<=0){R.phase='race';R.t=0;R.ev.push({t:'Start!',k:'gun'})}}else R.t+=race;
 for(const s of R.ships){s.sp=s.kt*KT*R.vf*(R.vf<2?1.6:1);s.d+=s.sp*dt*s.dir;if(s.d>s.len||s.d<0){s.dir*=-1;s.d=cl(s.d,0,s.len);s.ps=null}posShip(s)}
 for(const o of R.fleet){if(o.gone)continue;const px=o.x,pz=o.z;o.wait=!!R.def.pursuit&&!o.off&&R.t<o.start-13*R.rate;if(o.wait){sense(o);continue}if(o.me&&!o.auto&&inp)helm(o,dt,inp);else think(o,dt);sail(o,dt);if(!R.battle)progress(o,px,pz);
  for(const s of R.ships){const dx=o.x-s.x,dz=o.z-s.z,al=dx*Math.sin(s.ps)-dz*Math.cos(s.ps),ac=dx*Math.cos(s.ps)+dz*Math.sin(s.ps);if(Math.abs(al)<s.L/2+2&&Math.abs(ac)<s.B/2+2){const q=Math.sign(ac)||1;o.x+=Math.cos(s.ps)*q*(s.B/2+3-Math.abs(ac));o.z+=Math.sin(s.ps)*q*(s.B/2+3-Math.abs(ac));o.v*=.5;if(o.me&&!(o.bt>R.clock)){o.bt=R.clock+5;o.pen=6;o.hit=1;say(o,'You hit a '+s.n,'bad')}}else if(o.me&&al>0&&al<s.L/2+190&&Math.abs(ac)<s.B+34&&!(s.hn>R.clock)){s.hn=R.clock+9;R.ev.push({t:'Five short blasts. Get out of the channel',k:'horn'})}}
  if(o.done&&!o.me&&(o.after=(o.after||0)+dt)>14)o.gone=1}
 rules()}
/* the player's hands. no input for a moment: the helm finds the groove, or holds a tack you asked for */
function helm(o,dt,i){const g=vmg(o.b,o.tws),at=Math.abs(o.twa)/D2R;
 if(i.rud){o.rud=mix(o.rud,i.rud,Math.min(1,dt*7));o.idle=0;o.hold=null}
 else{o.idle=(o.idle||0)+dt;let want=0;if(o.hold!=null){const e=wrap(o.twd-o.hold*D2R-o.ps);want=cl(e*2.4-o.r*.5,-1,1);if(Math.abs(e)<.05&&(o.hold>0)===(o.twa>0))o.hold=null}
  else if(o.assist!==0&&o.idle>.35){const t=[g.up[0]+1,g.dn[0]].find(q=>Math.abs(at-q)<9);if(t)want=cl(wrap(o.twd-Math.sign(o.twa)*t*D2R-o.ps)*2,-.55,.55)}o.rud=mix(o.rud,want,Math.min(1,dt*6))}
 if(i.trim){o.man=1;o.trim=cl(o.trim+i.trim*dt*.55,0,1)}o.use=i.hustle&&o.hs>.02?1:0}
function autoTack(o){const at=Math.abs(o.twa)/D2R,g=vmg(o.b,o.tws),s=o.twa>0?-1:1;o.hold=s*(at<80?g.up[0]+1:Math.max(at,g.dn[0]));o.idle=1}
/* run the clock out for whoever is still sailing */
function fastFinish(ms){const e=Date.now()+ms;while(Date.now()<e){if(R.fleet.every(o=>o.done)||R.t>R.me.done+14400)return true;step(.1,null)}return false}
