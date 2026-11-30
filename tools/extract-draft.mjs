// One-off: extracts content from the Draft V12 HTML into content/ + public/assets.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path';
const src = process.argv[2];
const lines = fs.readFileSync(src, 'utf8').split('\n');
const code = lines.slice(395, 931).join('\n') + `
;globalThis.OUT={IMG,ICON,FIG,LESSONS,CALC_DATA,PLAN_USERS,CALC_DEFAULT,TEAM,MENTORS,REGIONS,RULES,BR};`;
const ctx = { globalThis: null, console }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(code, ctx);
const O = ctx.OUT;
for (const [k, v] of Object.entries(O.IMG)) {
  const m = /^data:image\/(\w+);base64,(.*)$/.exec(v); if (!m) { console.log('skip', k); continue; }
  fs.writeFileSync(`public/assets/${k}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`, Buffer.from(m[2], 'base64'));
}
const imgExt = Object.fromEntries(Object.entries(O.IMG).map(([k, v]) => [k, /image\/(\w+)/.exec(v)[1].replace('jpeg','jpg')]));
fs.writeFileSync('content/en/lessons.json', JSON.stringify(O.LESSONS, null, 1));
fs.writeFileSync('content/en/ui-data.json', JSON.stringify({TEAM:O.TEAM,MENTORS:O.MENTORS,REGIONS:O.REGIONS,RULES:O.RULES}, null, 1));
fs.writeFileSync('content/shared.json', JSON.stringify({CALC_DATA:O.CALC_DATA,PLAN_USERS:O.PLAN_USERS,CALC_DEFAULT:O.CALC_DEFAULT,FIG:O.FIG,ICON:O.ICON,imgExt}, null, 1));
console.log('lessons', O.LESSONS.length, 'images', Object.keys(O.IMG).length);
console.log(Object.keys(O.LESSONS[0]), Object.keys(O.LESSONS[0].sections[0]));
