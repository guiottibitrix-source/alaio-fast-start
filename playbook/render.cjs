// node playbook/render.js <pasta_saida> [lang...]  → <pasta>/pdf/<arquivo>.pdf e png de conferência
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const out = path.resolve(process.argv[2]);
const FILES = { en: 'Alaio_Partner_Services_Playbook_EN.pdf', 'pt-BR': 'Alaio_Partner_Services_Playbook_PT-BR.pdf', de: 'Alaio_Partner_Services_Playbook_DE.pdf', es: 'Alaio_Partner_Services_Playbook_ES.pdf', pl: 'Alaio_Partner_Services_Playbook_PL.pdf' };
const langs = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(FILES);
(async () => {
  const b = await chromium.launch();
  fs.mkdirSync(path.join(out, 'pdf'), { recursive: true });
  for (const l of langs) {
    const p = await b.newPage();
    await p.goto('file://' + path.join(out, 'html', l + '.html'));
    await p.waitForSelector('body[data-ready="1"]');
    await p.waitForTimeout(300);
    await p.pdf({ path: path.join(out, 'pdf', FILES[l]), width: '210mm', height: '297mm', printBackground: true, preferCSSPageSize: true });
    console.log(l, 'ok');
    await p.close();
  }
  await b.close();
})();
