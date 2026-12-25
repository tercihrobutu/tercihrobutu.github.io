const fs = require('fs');
const path = require('path');

const repoDir = path.resolve(__dirname, '..');

console.log('====================================================');
console.log('🦷 DUS 2026 2. DÖNEM TERCİH ROBOTU AUTOMATED TEST SUITE');
console.log('====================================================\n');

// 1. Data File Verification
global.window = {};
eval(fs.readFileSync(path.join(repoDir, 'data', 'dus_programs.js'), 'utf8'));

const progs = window.DATA_DUS_PROGRAMS;

console.log('=== 1. DATASET INTEGRITY CHECKS ===');
console.log(`✓ Total Programs: ${progs.length}`);
if (progs.length !== 430) throw new Error(`Expected 430 programs, got ${progs.length}`);

const uniqueIds = new Set(progs.map(p => p.id));
if (uniqueIds.size !== 430) throw new Error(`Expected 430 unique IDs, got ${uniqueIds.size}`);

const totalKont = progs.reduce((acc, p) => acc + (p.kont_2026_2 || 0), 0);
const totalYer = progs.reduce((acc, p) => acc + (p.yer_2026_2 || 0), 0);
const totalBos = progs.reduce((acc, p) => acc + (p.bos_2026_2 || 0), 0);
const withScore26_2 = progs.filter(p => p.min_2026_2_val !== null).length;
const overflowCnt = progs.filter(p => p.has_overflow_2026_2).length;
console.log(`✓ 2026/2 Toplam Kontenjan: ${totalKont} | Yerleşen: ${totalYer} | Boş: ${totalBos}`);
console.log(`✓ 2026/2 Taban Puanı Oluşan: ${withScore26_2} | Eşit Puan (*) Ek Yerleşenli: ${overflowCnt}`);
if (totalKont !== 897) throw new Error(`Expected 897 total kontenjan, got ${totalKont}`);
if (totalYer !== 918) throw new Error(`Expected 918 total yerlesen, got ${totalYer}`);
if (totalBos !== 1) throw new Error(`Expected 1 total bos, got ${totalBos}`);
if (withScore26_2 !== 429) throw new Error(`Expected 429 with 2026/2 score, got ${withScore26_2}`);
if (overflowCnt !== 19) throw new Error(`Expected 19 overflow programs, got ${overflowCnt}`);

const uniCount = progs.filter(p => p.tur === 'ÜNİ').length;
const ybuCount = progs.filter(p => p.tur === 'YBU').length;
const mapCount = progs.filter(p => p.tur === 'MAP').length;
const icisleriCount = progs.filter(p => p.tur.includes('İçişleri')).length;
console.log(`✓ Kadro Türü Dağılımı: ÜNİ=${uniCount}, YBU=${ybuCount}, MAP=${mapCount}, İçişleri=${icisleriCount}`);
if (uniCount !== 412 || ybuCount !== 16 || mapCount !== 1 || icisleriCount !== 1) {
  throw new Error('Unexpected Kadro Türü breakdown');
}

const branches = new Set(progs.map(p => p.brans));
const cities = new Set(progs.map(p => p.city));
console.log(`✓ Uzmanlık Dalı: ${branches.size} | Şehir: ${cities.size}`);
if (branches.size !== 8) throw new Error(`Expected 8 branches, got ${branches.size}`);
if (cities.size !== 51) throw new Error(`Expected 51 cities, got ${cities.size}`);

// 2. Historical Matching Checks
console.log('\n=== 2. GEÇMİŞ DÖNEM EŞLEŞMELERİ ===');
const m26_1 = progs.filter(p => p.has_2026_1).length;
const m26_1_ek = progs.filter(p => p.has_2026_1_ek).length;
const m25_2 = progs.filter(p => p.has_2025_2).length;
const m25_1 = progs.filter(p => p.has_2025_1).length;
const withScore = progs.filter(p => p.min_2026_1_val !== null || p.min_2025_2_val !== null || p.min_2025_1_val !== null).length;

console.log(`✓ 2026/1 Eşleşen: ${m26_1} | 2026/1 Ek: ${m26_1_ek} | 2025/2: ${m25_2} | 2025/1: ${m25_1}`);
console.log(`✓ Önceki Dönem Taban Puanı Bulunan Kadro: ${withScore}`);
if (m26_1 !== 368) throw new Error(`Expected 368 matches for 2026/1, got ${m26_1}`);
if (withScore !== 386) throw new Error(`Expected 386 programs with prev score, got ${withScore}`);

// Ensure civilian SBU Gulhane and Icisleri SBU Gulhane are not cross-contaminated
const icisleriProg = progs.find(p => p.tur.includes('İçişleri'));
const gulhaneOrtoUni = progs.find(p => p.kurum.includes('Gülhane') && p.brans === 'Ortodonti' && p.tur === 'ÜNİ');
if (!icisleriProg || icisleriProg.min_2025_1 !== '45,91380') {
  throw new Error('Icisleri SBU Gulhane Ortodonti historical match failed!');
}
if (!gulhaneOrtoUni || gulhaneOrtoUni.min_2026_1 !== '67,57445') {
  throw new Error('Civilian SBU Gulhane Ortodonti historical match failed!');
}
console.log('✓ SBÜ Gülhane Askeri/Jandarma vs Sivil ÜNİ ayrımı doğrulandı.');

// 3. HTML DOM Verification
console.log('\n=== 3. DOM & UI INTEGRATION CHECKS ===');
const html = fs.readFileSync(path.join(repoDir, 'dus.html'), 'utf8');
const requiredIds = [
  'searchInput', 'filterBrans', 'filterTur', 'filterMinScore', 'filterMaxScore', 'filterHistory',
  'cityMultiBtn', 'cityDropdown', 'citySearchInput', 'cityOptionsList', 'btnClearCities', 'cityMultiLabel', 'cityCountLabel',
  'sortBy', 'btnResetFilters', 'btnTriggerFavs', 'favCountBadgeBottom', 'filteredCount',
  'tableBody', 'prevPageBtn', 'nextPageBtn', 'pageInfo',
  'btnOpenList', 'favCountBadge', 'modalFavCount', 'listModal', 'btnCloseModal', 'favTableBody',
  'btnClearFavs', 'btnExportXLSX', 'btnExportPDF', 'btnShareFavsWA',
  'btnShareWhatsApp', 'btnCopyLink',
  'trendModal', 'btnCloseTrendModal', 'trendModalTitle', 'trendModalSub', 'trendContent',
  'themeToggle', 'tabAll', 'tabUni', 'tabYbu', 'tabAllBadge', 'tabUniBadge', 'tabYbuBadge'
];

let missingIds = 0;
requiredIds.forEach(id => {
  const regex = new RegExp(`id=["']${id}["']`);
  if (!regex.test(html)) {
    console.error(`Missing DOM ID in dus.html: ${id}`);
    missingIds++;
  }
});
console.log(`✓ Checked ${requiredIds.length} required DOM IDs. Missing: ${missingIds}`);
if (missingIds !== 0) throw new Error('All required DOM IDs must exist in dus.html');

// 4. Cross-Navigation Verification
console.log('\n=== 4. CROSS-NAVIGATION VERIFICATION ===');
const pages = ['index.html', 'eus.html', 'tus.html', 'muhendislik.html', 'ozyes.html', 'dgs.html', 'yks.html'];
pages.forEach(pg => {
  const content = fs.readFileSync(path.join(repoDir, pg), 'utf8');
  const hasLink = content.includes('href="dus.html"');
  console.log(`✓ ${pg} contains dus.html link: ${hasLink}`);
  if (!hasLink) throw new Error(`${pg} must contain a link to dus.html`);
});

// 5. Sitemap Verification
console.log('\n=== 5. SITEMAP VERIFICATION ===');
const sitemap = fs.readFileSync(path.join(repoDir, 'sitemap.xml'), 'utf8');
if (!sitemap.includes('dus.html')) throw new Error('sitemap.xml must include dus.html');
console.log('✓ sitemap.xml contains dus.html: true');

console.log('\n====================================================');
console.log('🎉 ALL DUS VERIFICATIONS PASSED WITH 100% SUCCESS!');
console.log('====================================================\n');
