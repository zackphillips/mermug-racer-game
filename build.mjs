// Glues src/ into one index.html. No bundler, no dependencies.
import fs from 'node:fs';
import path from 'node:path';
const src = path.join(import.meta.dirname, 'src');
const parts = ['engine/core.js', 'engine/mesh.js', 'engine/actors.js', 'engine/gl.js', 'engine/sound.js', 'geo.js', 'wind.js', 'boats.js', 'races.js', 'sim.js', 'battle.js', 'rigs.js', 'world.js', 'render.js', 'eggs.js', 'ui.js'];
const js = parts.map(f => `/* ---- ${f} ---- */\n` + fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
if (/<\/script/i.test(js)) throw new Error('script would close early');
fs.writeFileSync(path.join(import.meta.dirname, 'index.html'), fs.readFileSync(path.join(src, 'head.html'), 'utf8') + "'use strict';\n" + js + '\n</script></body></html>\n');
console.log('index.html', (fs.statSync(path.join(import.meta.dirname, 'index.html')).size / 1024).toFixed(0) + ' KB');
