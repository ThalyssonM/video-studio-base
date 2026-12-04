// Captura real dos avisos DMCA (texto puro, raw.githubusercontent.com) e das páginas
// dos repositórios no GitHub. Sem edição: só recorte. Mede os trechos citados no
// próprio navegador (Range.getClientRects) para o marca-texto.
//
// Uso: node capturar.js <capturas.config.json> <pasta_png> <saida.json>
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const [cfgPath, outDir, outJson] = process.argv.slice(2);
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined,
  });
  const ctx = await browser.newContext({
    viewport: { width: cfg.viewport.width, height: 900 },
    deviceScaleFactor: cfg.viewport.deviceScaleFactor,
    colorScheme: "light",
  });
  const page = await ctx.newPage();
  const out = { capturadoEm: new Date().toISOString(), viewport: cfg.viewport, avisos: {}, status: [] };

  for (const aviso of cfg.avisos) {
    const url = cfg.base + aviso.arquivo;
    const res = await page.goto(url, { waitUntil: "load", timeout: 60000 });
    const info = await page.evaluate((trechos) => {
      const node = (document.querySelector("pre") || document.body).firstChild;
      const txt = node.textContent;
      const found = {};
      for (const [key, phrase] of Object.entries(trechos)) {
        const i = txt.indexOf(phrase);
        if (i < 0) { found[key] = null; continue; }
        const r = document.createRange();
        r.setStart(node, i);
        r.setEnd(node, i + phrase.length);
        // Agrupa os retângulos por linha.
        const rows = {};
        for (const b of r.getClientRects()) {
          const y = Math.round(b.y + scrollY);
          const row = rows[y] || (rows[y] = { x0: b.x, x1: b.x + b.width, h: b.height });
          row.x0 = Math.min(row.x0, b.x);
          row.x1 = Math.max(row.x1, b.x + b.width);
        }
        found[key] = Object.entries(rows).map(([y, v]) => [
          Math.round(v.x0), Number(y), Math.round(v.x1 - v.x0), Math.round(v.h),
        ]);
      }
      return { found, height: document.documentElement.scrollHeight };
    }, aviso.trechos);

    const missing = Object.entries(info.found).filter(([, v]) => !v).map(([k]) => k);
    if (missing.length) throw new Error(`${aviso.id}: trechos não encontrados: ${missing}`);
    const maxY = Math.max(...Object.values(info.found).flat().map((r) => r[1] + r[3]));
    const cropCss = Math.min(info.height, Math.max(900, Math.ceil(maxY + 260)));
    const file = path.join(outDir, `dmca-${aviso.id}.png`);
    await page.screenshot({
      path: file,
      clip: { x: 0, y: 0, width: cfg.viewport.width, height: cropCss },
      fullPage: true,
    });
    out.avisos[aviso.id] = {
      url,
      pagina: `https://github.com/github/dmca/blob/master/${aviso.arquivo}`,
      status: res.status(),
      data: aviso.data,
      repo: aviso.repo,
      imagem: path.basename(file),
      larguraCss: cfg.viewport.width,
      alturaCss: cropCss,
      escala: cfg.viewport.deviceScaleFactor,
      trechos: Object.fromEntries(
        Object.entries(aviso.trechos).map(([k, q]) => [k, { citacao: q, linhas: info.found[k] }]),
      ),
    };
    console.log(aviso.id, res.status(), `${cropCss}px`, Object.keys(aviso.trechos).length, "trechos");
  }

  // Páginas dos repositórios: código HTTP + mensagem exibida + captura do bloco principal.
  const ctxRepo = await browser.newContext({ viewport: { width: 760, height: 900 }, deviceScaleFactor: 2, colorScheme: "light" });
  const p2 = await ctxRepo.newPage();
  for (const repo of cfg.status) {
    const url = `https://github.com/${repo}`;
    const res = await p2.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    const msg = await p2.evaluate(() => {
      const m = document.querySelector("main") || document.body;
      return m.innerText.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 2).join(" ");
    });
    let imagem = null;
    if (res.status() === 451) {
      const main = await p2.$("main");
      if (main) {
        imagem = `github-${repo.replace("/", "__")}.png`;
        await main.screenshot({ path: path.join(outDir, imagem) });
      }
    }
    out.status.push({ repo, url, http: res.status(), mensagem: msg.slice(0, 160), imagem });
    console.log(repo, res.status(), msg.slice(0, 60));
  }

  fs.writeFileSync(outJson, JSON.stringify(out, null, 2));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
