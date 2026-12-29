#!/usr/bin/env node
/**
 * KPSS-2026/3 Sağlık Bakanlığı Tercih Robotu Doğrulama Testi
 * Kullanım: node scripts/verify_kpss_saglik.js
 */
const fs = require('fs');
const path = require('path');

const htmlPath = process.argv[2] || path.join(__dirname, '..', 'kpss-saglik.html');
const html = fs.readFileSync(htmlPath, 'utf8');

const m = html.match(/<script id="kpss-saglik-data" type="application\/json">([\s\S]*?)<\/script>/);
if (!m) {
  console.error('FAIL: #kpss-saglik-data script tag not found');
  process.exit(1);
}

const data = JSON.parse(m[1].replace(/<\\\//g, '</'));
const assert = (cond, msg) => {
  if (!cond) {
    console.error('FAIL:', msg);
    process.exit(1);
  }
  console.log('PASS:', msg);
};

// 1. Row and quota totals
const totalRows = data.rows.length;
const totalKont = data.rows.reduce((s, r) => s + r[7], 0);
assert(totalRows === 7761, `Toplam pozisyon = ${totalRows} (beklenen 7761)`);
assert(totalKont === 29061, `Toplam kontenjan = ${totalKont} (beklenen 29061)`);

// 2. Per-level totals
const byLvl = { ortaogretim: [0, 0], onlisans: [0, 0], lisans: [0, 0] };
for (const r of data.rows) {
  const lvl = data.levels[r[2]];
  byLvl[lvl][0] += 1;
  byLvl[lvl][1] += r[7];
}
assert(byLvl.ortaogretim[0] === 914 && byLvl.ortaogretim[1] === 2622, `Ortaöğretim = ${byLvl.ortaogretim[0]} poz / ${byLvl.ortaogretim[1]} kont`);
assert(byLvl.onlisans[0] === 3595 && byLvl.onlisans[1] === 9582, `Ön Lisans = ${byLvl.onlisans[0]} poz / ${byLvl.onlisans[1]} kont`);
assert(byLvl.lisans[0] === 3252 && byLvl.lisans[1] === 16857, `Lisans = ${byLvl.lisans[0]} poz / ${byLvl.lisans[1]} kont`);

// 3. Unique ÖSYM codes & valid nitelik codes
const kods = new Set(data.rows.map((r) => r[0]));
assert(kods.size === 7761, `Benzersiz ÖSYM kodu = ${kods.size}`);
const missingNits = new Set();
for (const r of data.rows) {
  for (const n of r[8]) {
    if (!data.nitelikler[n]) missingNits.add(n);
  }
}
assert(missingNits.size === 0, `Eksik nitelik kodu = ${missingNits.size}`);
assert(Object.keys(data.nitelikler).length === 77, `Nitelik sözlüğü = ${Object.keys(data.nitelikler).length} kod`);

// 4. Historical summary & per-row quota tuple integrity
const hs = data.meta.hist_summary;
assert(hs['2024-5'].all.kont === 27000 && hs['2024-5'].all.yer === 27000, '2024/5 = 27.000 / 27.000 (%100)');
assert(hs['2025-4'].all.kont === 15342 && hs['2025-4'].all.yer === 15342, '2025/4 = 15.342 / 15.342 (%100)');
assert(hs['2025-5'].all.kont === 15247 && hs['2025-5'].all.yer === 15247, '2025/5 = 15.247 / 15.247 (%100)');
const badHistLen = data.rows.filter((r) => !Array.isArray(r[10]) || r[10].length !== 9).length;
assert(badHistLen === 0, 'Tüm satırlarda 9 öğeli geçmiş puan+kontenjan tuple mevcut');
assert(html.includes('k255: h[2]') && html.includes('kontLabel(r.k255, r.t255)'), 'Detay modalı geçmiş kontenjanları (k255/k254/k245) gösteriyor');

// 5. JSON-LD & required 4-tab structure
const vm = require('vm');
const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert(!!ldMatch, 'JSON-LD script bloğu mevcut');
const ldObj = JSON.parse(ldMatch[1]);
assert(Array.isArray(ldObj['@graph']) && ldObj['@graph'].length === 5, `JSON-LD @graph = ${ldObj['@graph'].length} öğe`);
for (const id of ['panel-arama', 'panel-analiz', 'panel-sozluk', 'panel-tercih']) {
  assert(html.includes(`id="${id}"`), `Sekme paneli mevcut: ${id}`);
}

// 6. Inline JS syntax check & searchable combobox IDs
const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const appScript = scriptMatches[scriptMatches.length - 1][1];
new vm.Script(appScript, { filename: 'kpss-saglik.html:inline-script' });
assert(true, 'Uygulama scripti 0 sözdizimi hatası ile doğrulandı');
for (const id of ['fIlSearch', 'fIlList', 'fUnvanSearch', 'fUnvanList', 'fNitSearch', 'fNitList']) {
  assert(html.includes(`id="${id}"`), `Aranabilir filtre bileşeni mevcut: ${id}`);
}

// 7. Repo standards (GA4, OG, cross-nav, sitemap)
assert(html.includes('G-378FE25YM5'), 'Google Analytics etiketi mevcut');
assert(html.includes('rel="canonical" href="https://tercihrobutu.github.io/kpss-saglik.html"'), 'Canonical etiketi doğru');
assert(html.includes('og-image-kpss-saglik.jpg'), 'OG görseli og-image-kpss-saglik.jpg tanımlı');
assert(fs.existsSync(path.join(__dirname, '..', 'og-image-kpss-saglik.jpg')), 'og-image-kpss-saglik.jpg dosyası mevcut');

const repoPages = ['index.html', 'kpss.html', 'dus.html', 'eus.html', 'tus.html', 'muhendislik.html', 'ozyes.html', 'dgs.html', 'yks.html'];
for (const pg of repoPages) {
  const pgHtml = fs.readFileSync(path.join(__dirname, '..', pg), 'utf8');
  assert(pgHtml.includes('href="kpss-saglik.html"'), `${pg} -> kpss-saglik.html bağlantısı mevcut`);
}

const sitemapPath = path.join(__dirname, '..', 'sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const sm = fs.readFileSync(sitemapPath, 'utf8');
  assert(sm.includes('kpss-saglik.html'), 'sitemap.xml kpss-saglik.html içeriyor');
  assert(sm.includes('kpss-saglik.html?level=lisans'), 'sitemap.xml level rotaları içeriyor');
  assert(sm.includes('kpss-saglik.html?tab=analiz'), 'sitemap.xml analiz rotası içeriyor');
}

console.log('\nALL KPSS-2026/3 VERIFICATION CHECKS PASSED!');
