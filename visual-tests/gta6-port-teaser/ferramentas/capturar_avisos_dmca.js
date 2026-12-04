const { chromium } = require('playwright');
const fs = require('fs');
const jobs = [
  ['dmca-leonida', '2026/11/2026-11-24-take-two.md', ['network of 3,007 repositories', 'Leonida Is A Native PC Recompilation Of The Xbox Version Of Grand Theft Auto 6', 'On November 20, 2026, stolen game files from an Xbox Series build of Grand Theft Auto VI were publicly distributed', 'https://github.com/ItsNotRexed/Leonida']],
  ['dmca-scarlettport', '2026/12/2026-12-01-take-two-9.md', ['network of 282 repositories', 'https://github.com/ZigZagBoi1/ScarlettPort', 'recompile these leaked console binaries into an unauthorized, functioning PC build']],
  ['dmca-kelvaroq', '2026/12/2026-12-03-take-two.md', ['network of 141 repositories', 'https://github.com/stellarr-studio/kelvaroq', 'recompile these leaked console binaries into an unauthorized, functioning PC build']],
];
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const ctx = await b.newContext({ viewport: { width: 300, height: 900 }, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  const meta = { capturedAt: new Date().toISOString(), viewport: { width: 300, deviceScaleFactor: 3 }, files: {} };
  for (const [name, path, phrases] of jobs) {
    const url = 'https://raw.githubusercontent.com/github/dmca/master/' + path;
    const r = await p.goto(url, { waitUntil: 'load', timeout: 60000 });
    const info = await p.evaluate((phrases) => {
      const pre = document.querySelector('pre') || document.body;
      const node = pre.firstChild; const txt = node.textContent;
      const out = {};
      for (const ph of phrases) {
        const i = txt.indexOf(ph); if (i < 0) { out[ph] = null; continue; }
        const range = document.createRange(); range.setStart(node, i); range.setEnd(node, i + ph.length);
        out[ph] = [...range.getClientRects()].map(r => ({ x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }));
      }
      return { rects: out, height: document.documentElement.scrollHeight };
    }, phrases);
    await p.screenshot({ path: `caps3/${name}.png`, fullPage: true });
    meta.files[name] = { url, status: r.status(), pageHeightCss: info.height, highlights: info.rects };
    console.log(name, r.status(), info.height, Object.values(info.rects).map(v => v ? v.length : 'MISSING').join(','));
  }
  fs.writeFileSync('caps3/captures.json', JSON.stringify(meta, null, 2));
  await b.close();
})();
