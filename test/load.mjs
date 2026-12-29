/* loads the pure parts of the game (no DOM, no GL) into one scope */
import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
export const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
export function load(tail,files=['engine/core.js','geo.js','wind.js','boats.js','races.js','sim.js','battle.js']){let s="'use strict';const W={X:{gray:0},dir:1};";
 for(const f of files){const p=path.join(root,'src',f);if(fs.existsSync(p))s+=fs.readFileSync(p,'utf8')+'\n'}
 return new Function('localStorage','console',s+'\nreturn '+tail)({getItem:()=>null,setItem(){}},console)}
