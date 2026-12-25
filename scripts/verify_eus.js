const fs = require('fs');
const path = require('path');

const repoDir = path.resolve(__dirname, '..');

console.log('====================================================');
console.log('💊 EUS 2026 TERCİH ROBOTU AUTOMATED TEST SUITE');
console.log('====================================================\n');

global.window = {};
eval(fs.readFileSync(path.join(repoDir, 'data', 'eus_programs.js'), 'utf8'));

const progs = window.DATA_EUS_PROGRAMS;
const histOnly = window.DATA_EUS_HISTORY_ONLY;

console.log('=== 1. DATASET INTEGRITY CHECKS ===');
console.log(`✓ Total 2026 Programs: ${progs.length}`);
if (progs.length !== 9) throw new Error(`Expected 9 programs, got ${progs.length}`);

const totalKont = progs.reduce((acc, p) => acc + (p.kont_2026 || 0), 0);
const totalYer = progs.reduce((acc, p) => acc + (p.yer_2026 || 0), 0);
const totalBos = progs.reduce((acc, p) => acc + (p.bos_2026 || 0), 0);
const with26Score = progs.filter(p => p.min_2026_val !== null).length;
console.log(`✓ Total 2026 Kontenjan: ${totalKont} | Yerleşen: ${totalYer} | Boş: ${totalBos} | Taban Oluşan: ${with26Score}`);
if (totalKont !== 18 || totalYer !== 18 || totalBos !== 0 || with26Score !== 9) {
  throw new Error('Unexpected 2026 EUS result totals');
}

const devletCnt = progs.filter(p => p.tur === 'Devlet').length;
const vakifCnt = progs.filter(p => p.tur === 'Vakıf').length;
console.log(`✓ Devlet: ${devletCnt}, Vakıf: ${vakifCnt}`);
if (devletCnt !== 8 || vakifCnt !== 1) throw new Error('Unexpected Devlet/Vakıf counts');

// Historical checks
const m25 = progs.filter(p => p.has_2025).length;
const m24 = progs.filter(p => p.has_2024).length;
const m23 = progs.filter(p => p.has_2023).length;
console.log(`✓ Matched 2025: ${m25} | 2024: ${m24} | 2023: ${m23}`);
if (m25 !== 8 || m24 !== 7 || m23 !== 7) {
  throw new Error(`Unexpected EUS historical match counts: 2025=${m25}, 2024=${m24}, 2023=${m23}`);
}
console.log(`✓ Historical-Only Institutions (e.g. İstanbul Üni.): ${histOnly.length}`);
if (histOnly.length !== 1) throw new Error(`Expected 1 history-only institution, got ${histOnly.length}`);

// DOM Checks
console.log('\n=== 2. DOM & UI INTEGRATION CHECKS ===');
const html = fs.readFileSync(path.join(repoDir, 'eus.html'), 'utf8');
const requiredIds = [
  'searchInput', 'filterTur', 'filterCity', 'sortBy', 'btnResetFilters', 'btnTriggerFavs',
  'favCountBadgeBottom', 'filteredCount', 'tableBody', 'historyOnlyBox',
  'btnOpenList', 'favCountBadge', 'modalFavCount', 'listModal', 'btnCloseModal', 'favTableBody',
  'btnClearFavs', 'btnExportXLSX', 'btnExportPDF', 'btnShareFavsWA',
  'btnShareWhatsApp', 'btnCopyLink',
  'trendModal', 'btnCloseTrendModal', 'trendModalTitle', 'trendModalSub', 'trendContent',
  'themeToggle'
];

let missingIds = 0;
requiredIds.forEach(id => {
  const regex = new RegExp(`id=["']${id}["']`);
  if (!regex.test(html)) {
    console.error(`Missing DOM ID in eus.html: ${id}`);
    missingIds++;
  }
});
console.log(`✓ Checked ${requiredIds.length} required DOM IDs. Missing: ${missingIds}`);
if (missingIds !== 0) throw new Error('All required DOM IDs must exist in eus.html');

// Cross-Navigation Verification
console.log('\n=== 3. CROSS-NAVIGATION VERIFICATION ===');
const pages = ['index.html', 'dus.html', 'tus.html', 'muhendislik.html', 'ozyes.html', 'dgs.html', 'yks.html'];
pages.forEach(pg => {
  const content = fs.readFileSync(path.join(repoDir, pg), 'utf8');
  const hasLink = content.includes('href="eus.html"');
  console.log(`✓ ${pg} contains eus.html link: ${hasLink}`);
  if (!hasLink) throw new Error(`${pg} must contain a link to eus.html`);
});

// Sitemap Verification
console.log('\n=== 4. SITEMAP VERIFICATION ===');
const sitemap = fs.readFileSync(path.join(repoDir, 'sitemap.xml'), 'utf8');
if (!sitemap.includes('eus.html')) throw new Error('sitemap.xml must include eus.html');
console.log('✓ sitemap.xml contains eus.html: true');

console.log('\n====================================================');
console.log('🎉 ALL EUS VERIFICATIONS PASSED WITH 100% SUCCESS!');
console.log('====================================================\n');
