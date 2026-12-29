/* node test/sim.mjs : sails every race headless, one process per job, and checks the promises the game makes.
   Race lengths are real seconds at the wheel, not the race clock. */
import { load } from './load.mjs';
import { spawn } from 'node:child_process';
import os from 'node:os';
const jobs = ['polars', 'helm', ...['friday', 'rocks', 'south', 'slot', 'fiasco', 'farallones'].map(r => 'race:' + r + ':mermug'), 'race:friday:f50', 'race:farallones:moth', 'race:rocks:folk', 'battle:mermug', 'battle:wing'];
const want = process.argv[2];
if (!want) {
  let bad = 0; const q = [...jobs];
  const run = async () => { while (q.length) { const j = q.shift(); await new Promise(r => { const c = spawn(process.execPath, [process.argv[1], j], { stdio: ['ignore', 'pipe', 'pipe'] }); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', k => { if (k) bad++; console.log((k ? 'FAIL ' : 'ok   ') + j.padEnd(26) + o.trim()); r(); }); }); } };
  await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, run));
  if (bad) { console.log(bad + ' failed'); process.exit(1); }
  process.exit(0);
}
const g = load('{RACES,BOATS,newRace,step,standings,boatBy,polar,vmg,spm,bestSail,drive,newBattle,battleStep,autoTack,setSail,fire,layCourse,loadMap}');
const ok = (c, m) => { if (!c) { console.log('✗ ' + m); process.exitCode = 1; } };
const [kind, id, boat] = want.split(':');
if (kind === 'polars') {
  const m = g.boatBy('mermug');
  for (const b of g.BOATS) {
    if (!b.foil) { const d = g.spm(b, 12) - g.spm(m, 12); ok(Math.abs(d - (b.phrf - m.phrf)) < 3, `${b.id} is ${d.toFixed(0)} s/nm off Mermug, rating says ${b.phrf - m.phrf}`); }
    const v = g.vmg(b, 14); ok(v.up[0] > 32 && v.up[0] < 70 && v.dn[0] > 125, b.id + ' has odd best angles ' + v.up[0] + '/' + v.dn[0]);
    ok(g.polar(b, 0, 14) < 1, b.id + ' sails dead upwind');
  }
  ok(g.bestSail(m, 45, 12) === 'genoa' && g.bestSail(m, 45, 24) === 'jib', 'upwind sails'); ok(g.bestSail(m, 110, 12) === 'genn', 'reaching sail'); ok(g.bestSail(m, 165, 12) === 'spin', 'running sail');
  console.log(g.BOATS.length + ' boats match their ratings');
}
if (kind === 'helm') for (const b of ['mermug', 'folk', 'f50', 'moth', 'wing']) {
  const R = g.newRace({ def: g.RACES[0], boat: b }), o = R.me, go = (s, rud = 0) => { for (let i = 0; i < s * 60; i++) g.step(1 / 60, { rud, trim: 0, hustle: 0 }); };
  let h = o.ps; go(1, 1); ok(Math.sin(o.ps - h) > .08, b + ' does not answer the helm to starboard'); h = o.ps; go(1.5, -1); ok(Math.sin(o.ps - h) < -.08, b + ' does not answer the helm to port');
  o.ps = o.twd - .9; go(6); const s = Math.sign(o.twa); g.autoTack(o); go(9); ok(Math.sign(o.twa) === -s, b + ' did not tack'); ok(o.v > 2, b + ' stopped dead in the tack');
  if (!o.b.foil) { g.setSail(o, 'spin'); go(9); ok(o.sail === 'spin', b + ' never set the kite'); }
}
if (kind === 'race') {
  const d = g.RACES.find(r => r.id === id), T = [];
  for (const seed of [3, 11]) {
    const R = g.newRace({ def: d, boat, seed }); R.me.auto = 1;
    while (!R.fleet.every(o => o.done) && R.clock < 1700) g.step(.05);
    for (const o of R.fleet) { ok(o.done, `${o.n} (${o.b.id}) never finished, leg ${o.leg}`); ok(isFinite(o.x + o.z + o.v), o.n + ' is NaN'); }
    /* the wait for a pursuit start is skipped in the game */
    T.push(R.me.done / R.rate - Math.max(0, R.me.start / R.rate - 14));
    /* nobody may get lost out there: a stuck boat shows up as a corrected time far off the winner's */
    const p = R.fleet.map(o => o.cor).sort((a, b) => a - b), w = p[p.length - 2] / p[0]; if (!g.boatBy(boat).foil) ok(w < 1.6, 'second to last took ' + w.toFixed(2) + ' times as long as the winner');
  }
  for (const t of T) ok(t > 400 && t < 900, 'took ' + (t | 0) + ' s'); console.log(T.map(t => (t / 60).toFixed(1) + ' min').join(', '));
}
if (kind === 'battle') {
  const R = g.newBattle({ boat: id }), B = R.battle; let boss = 0;
  while (!R.over && R.clock < 420) {
    const me = R.me; let T = null, b = 1e9; for (const q of [...R.fleet, B.boss]) if (q && !q.me && !q.sunk && !q.gone) { const d = Math.hypot(q.x - me.x, q.z - me.z); if (d < b) { b = d; T = q; } }
    let rud = 0; if (T) { const a = Math.atan2(T.x - me.x, -(T.z - me.z)), r = ((a - me.ps + Math.PI * 3) % (2 * Math.PI)) - Math.PI, w = b > 110 ? 0 : 1.5 * Math.sign(r); rud = Math.max(-1, Math.min(1, (r - w) * 2)); if (b < 140 && Math.abs(Math.abs(r) - 1.57) < .25) g.fire(me, r > 0 ? 1 : -1); }
    g.battleStep(.05, { rud, trim: 0, hustle: 0 }); if (B.boss) boss = 1; R.ev = [];
  }
  ok(B.kills >= 3, 'only ' + B.kills + ' sunk'); console.log(`wave ${B.wave}, ${B.kills} sunk, ${B.score} points${boss ? ', met Betsy' : ''}`);
}
