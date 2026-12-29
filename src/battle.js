/* ===== broadsides =====
   Same boats, same wind, same tide. Guns fire square off the beam, so you aim with the helm, and heel changes your range:
   the leeward battery shoots short, the windward one shoots long. */
const GUN={v:64,g:15,reload:3.4,range:165};
const WAVES=[['exp27','exp27'],['olson30','j105','exp27'],['alma','folk','folk'],['f27','sc50','olson30','j105'],['BETSY','isl36','isl36']];
const FOE=['Johnny G','Steph','JimDawg','Dwayne','Doug','Steve','Gary','Dave','Biscuit'];
function newBattle(o){const b=boatBy(o.boat);loadMap('bay');setAir({from:255,kt:15,gust:.4,osc:8,tide:2.2,ph:.2,...o.wx});const c=ll(-122.4450,37.8230);
 R={def:{id:'battle',n:'Broadside Bay',map:'bay',tk:[3.05,3.75]},b,vf:b.foil?(b.vf*.85):2.7,rate:60,clock:0,t:3000,pre:0,phase:'race',fleet:[],ev:[],ships:[],obs:piers(),lvl:o.lvl??1,C:{line:c,marks:[]},
  battle:{wave:0,score:0,balls:[],pick:[],next:3,boss:null,shot:0,triple:0,kills:0}};
 const s=R.me=newBoat(b,c[0],c[1],AIR.from*D2R-1.2);s.me=1;s.n='You';s.i=0;s.v=5;s.off=1;s.skill=1.04;arm(s,b.L>12?4:b.L>8?3:2,120);R.fleet.push(s);return R}
function arm(s,n,hp){s.guns=n;s.hp=s.mhp=hp;s.rig=100;s.rl=[0,0];s.swp=[];s.off=1}
function spawnWave(){const B=R.battle,w=WAVES[B.wave%WAVES.length],loop=Math.floor(B.wave/WAVES.length);B.wave++;R.fleet=R.fleet.filter(q=>q.me||!q.gone);
 w.forEach((id,i)=>{const a=(i/w.length)*6.283+B.wave;let p=null;for(let t=0;t<40;t++){const q=polar2([R.me.x,R.me.z],a+t*.4,190+t*4);if(shore(...q)<-55){p=q;break}}if(!p)return;
  if(id==='BETSY'){B.boss={x:p[0],z:p[1],ps:0,hp:320+loop*120,mhp:320+loop*120,t:0,cd:3,sunk:0};R.ev.push({t:'BETSY',k:'boss'});return}
  const s=newBoat(boatBy(id),p[0],p[1],brg(p,[R.me.x,R.me.z]));s.i=i+1+B.wave*7;s.n=id==='alma'?'Lobster Kyle':FOE[(i+B.wave*2)%FOE.length];s.skill=.86;s.v=4;arm(s,id==='alma'?5:s.b.L>10?3:2,(id==='alma'?170:s.b.L*5.4)*(1+loop*.35));s.pal=s.i;R.fleet.push(s)});
 R.ev.push({t:'Wave '+B.wave,k:'wave'})}
/* side: -1 port, 1 starboard */
function fire(o,side){const B=R.battle,k=side<0?0:1;if(o.rl[k]>0||o.sunk||o.hp<=0)return false;o.rl[k]=GUN.reload*(o.me?1:1.7);
 const h=o.ps+side*Math.PI/2,vk=KT*R.vf,fx=Math.sin(h),fz=-Math.cos(h);
 /* gunner lays the elevation for the nearest thing in the arc */
 let T=null,bd=GUN.range*1.15;const list=o.me?[...R.fleet.filter(q=>!q.me&&!q.sunk&&!q.gone),...(B.boss&&!B.boss.sunk?[B.boss]:[])]:[R.me];
 for(const q of list){const dx=q.x-o.x,dz=q.z-o.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx+dz*fz)/d>.80){bd=d;T=q}}
 const d=T?bd:95,lx=T&&T.gv?(T.gv[0]-o.gv[0]*.3)*vk:0,lz=T&&T.gv?(T.gv[1]-o.gv[1]*.3)*vk:0,el=.5*Math.asin(cl(d*GUN.g/(GUN.v*GUN.v),0,.98))+side*o.heel*(o.me?.05:.02)*-1,n=o.guns*(o.me&&B.triple>0?2:1);
 for(let i=0;i<n;i++){const u=n>1?i/(n-1)-.5:0,sp=(o.me?.020:.055)*(Math.random()+Math.random()-1)*2,yaw=h+sp+(T&&o.me?cl(wrap(brg([o.x,o.z],[T.x+lx*d/GUN.v,T.z+lz*d/GUN.v])-h),-.24,.24):0),e=el+(o.me?.012:.03)*(Math.random()*2-1),V=GUN.v*(.97+Math.random()*.06),off=u*o.b.L*.55;
  B.balls.push({x:o.x+Math.sin(o.ps)*off+fx*o.b.B*.5,y:1.7,z:o.z-Math.cos(o.ps)*off+fz*o.b.B*.5,vx:Math.sin(yaw)*Math.cos(e)*V+o.gv[0]*vk*.3,vy:Math.sin(e)*V+.5,vz:-Math.cos(yaw)*Math.cos(e)*V+o.gv[1]*vk*.3,o,ch:o.me?B.shot:0,d:-i*.05})}
 R.ev.push({t:'',k:'fire',o,side});o.r+=side*.05;return true}
function hurt(q,n,ch,by){if(q===R.battle.boss){q.hp-=n;if(q.hp<=0&&!q.sunk){q.sunk=.01;R.battle.score+=2000;R.battle.kills++;R.ev.push({t:'BETSY',k:'bosskill'})}return}
 if(ch){q.rig=Math.max(12,q.rig-n*2.1);q.hp-=n*.3}else q.hp-=n;if(q.me)R.ev.push({t:'',k:'hurt',o:q});if(q.hp<=0&&!q.sunk){q.sunk=.01;if(!q.me){R.battle.score+=Math.round(200+q.b.L*25);R.battle.kills++;R.ev.push({t:q.n+' is going down',k:'sunk',o:q});R.battle.pick.push({x:q.x,z:q.z,k:pick(['fix','fix','powder','fish']),t:0})}else R.ev.push({t:'',k:'dead',o:q})}}
function battleStep(dt,inp){const B=R.battle,me=R.me;step(dt,inp);B.triple=Math.max(0,B.triple-dt);
 for(const o of R.fleet){o.rl[0]-=dt;o.rl[1]-=dt;if(o.sunk){o.sunk+=dt;o.v*=Math.exp(-dt);if(o.sunk>7&&!o.me)o.gone=1;continue}
  o.skill=(o.me?1.04:.86)*mix(.35,1,o.rig/100);
  if(!o.me){const dx=me.x-o.x,dz=me.z-o.z,d=Math.hypot(dx,dz),s=(dx*Math.cos(o.ps)+dz*Math.sin(o.ps))/d;if(d<GUN.range*.85&&Math.abs(s)>.955&&!me.sunk&&R.clock>5)fire(o,s>0?1:-1)}}
 for(const b of B.balls){b.d+=dt;if(b.d<0)continue;b.px=b.x;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vy-=GUN.g*dt;
  for(const q of R.fleet){if(q===b.o||q.sunk||q.gone||!b.o.me&&!q.me)continue;const dx=b.x-q.x,dz=b.z-q.z,al=dx*Math.sin(q.ps)-dz*Math.cos(q.ps),ac=dx*Math.cos(q.ps)+dz*Math.sin(q.ps);if(Math.abs(al)<q.b.L*.55&&Math.abs(ac)<q.b.B*.6+1&&b.y<(b.ch?q.b.mast:3.4)&&b.y>-.6){b.dead=1;hurt(q,b.o.me?13:6.5,b.ch,b.o);R.ev.push({t:'',k:'hit',x:b.x,y:b.y,z:b.z});break}}
  const K=B.boss;if(!b.dead&&K&&!K.sunk&&b.o.me&&Math.hypot(b.x-K.x,b.z-K.z)<13&&b.y<13){b.dead=1;hurt(K,13,0);R.ev.push({t:'',k:'hit',x:b.x,y:b.y,z:b.z})}
  if(!b.dead&&b.y<0){b.dead=1;R.ev.push({t:'',k:'splash',x:b.x,z:b.z,land:shore(b.x,b.z)>0})}}
 B.balls=B.balls.filter(b=>!b.dead);
 for(const p of B.pick){p.t+=dt;const c=currentAt(p.x,p.z,R.t);p.x+=c[0]*KT*R.vf*dt;p.z+=c[1]*KT*R.vf*dt;if(Math.hypot(p.x-me.x,p.z-me.z)<me.b.L*.5+5&&!me.sunk){p.got=1;if(p.k==='fix'){me.hp=Math.min(me.mhp,me.hp+40);me.rig=Math.min(100,me.rig+50)}else if(p.k==='powder')B.triple=14;else B.score+=300;R.ev.push({t:p.k==='fix'?'Patched up':p.k==='powder'?'Double-shotted!':'Fresh catch! +300',k:'pick'})}}
 B.pick=B.pick.filter(p=>!p.got&&p.t<60);
 const K=B.boss;if(K){K.t+=dt;if(K.sunk){K.sunk+=dt;if(K.sunk>6)B.boss=null}else{const want=brg([K.x,K.z],[me.x,me.z]),d=Math.hypot(K.x-me.x,K.z-me.z);K.ps+=cl(wrap(want-K.ps),-dt*.45,dt*.45);const v=d>120?12:K.t%11<3.2?19:7;const nx=K.x+Math.sin(K.ps)*v*dt,nz=K.z-Math.cos(K.ps)*v*dt;if(shore(nx,nz)<-18){K.x=nx;K.z=nz}else K.ps+=dt*1.2;K.cd-=dt;
   if(d<15&&!(K.bite>R.clock)){K.bite=R.clock+2.5;hurt(me,18,0);me.v*=.5;me.r+=.8;R.ev.push({t:'*claw noises*',k:'claw'})}
   if(K.cd<=0&&d<150&&d>22){K.cd=4.2;for(let i=-1;i<=1;i++){const a=want+i*.10,e=.5*Math.asin(cl(d*GUN.g/(46*46),0,.95));B.balls.push({x:K.x,y:8,z:K.z,vx:Math.sin(a)*Math.cos(e)*46,vy:Math.sin(e)*46-3,vz:-Math.cos(a)*Math.cos(e)*46,o:K,ch:0,d:0,shrimp:1})}R.ev.push({t:'',k:'spit'})}}}
 if(!R.fleet.some(o=>!o.me&&!o.sunk&&!o.gone)&&!(B.boss&&!B.boss.sunk)&&!me.sunk){B.next-=dt;if(B.next<=0){if(B.wave){B.score+=B.wave*150;me.hp=Math.min(me.mhp,me.hp+25)}spawnWave();B.next=4.5}}
 if(me.sunk>4)R.over=1}
/* the other skippers: get abeam at pistol shot, or run for it if the hull is shot through */
function huntAim(o){const m=R.me,dx=m.x-o.x,dz=m.z-o.z,d=Math.hypot(dx,dz)||1,vk=KT*R.vf,lead=cl(d/40,0,3),tx=m.x+m.gv[0]*vk*lead,tz=m.z+m.gv[1]*vk*lead;
 if(o.hp<o.mhp*.25)return[o.x-dx/d*160,o.z-dz/d*160];if(d>105)return[tx,tz];const s=hs(o.i,3)<.5?-1:1,a=brg([o.x,o.z],[tx,tz])+s*(d<48?1.9:1.45);return polar2([o.x,o.z],a,140)}
