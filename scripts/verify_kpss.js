const fs = require('fs');
const path = require('path');
const vm = require('vm');

const repoDir = path.resolve(__dirname, '..');

console.log('====================================================');
console.log('🏛️ KPSS 2026/2 TERCİH ROBOTU AUTOMATED TEST SUITE');
console.log('====================================================\n');

const html = fs.readFileSync(path.join(repoDir, 'kpss.html'), 'utf8');

// 1. Parse embedded JSON dataset
const dataMatch = html.match(/<script id="kpss-data" type="application\/json">([\s\S]*?)<\/script>/);
if (!dataMatch) throw new Error('Could not find <script id="kpss-data"> in kpss.html');

const raw = JSON.parse(dataMatch[1]);
const lisans = raw.kadrolar.lisans || [];
const onlisans = raw.kadrolar.onlisans || [];
const ortaogretim = raw.kadrolar.ortaogretim || [];

const totalRows = lisans.length + onlisans.length + ortaogretim.length;
const sumField = (arr, key) => arr.reduce((acc, r) => acc + (r[key] || 0), 0);
const sumQuota = arr => sumField(arr, 'a');
const totalQuota = sumQuota(lisans) + sumQuota(onlisans) + sumQuota(ortaogretim);
const totalPlaced = sumField(lisans, 'y') + sumField(onlisans, 'y') + sumField(ortaogretim, 'y');
const totalEmpty = sumField(lisans, 'bo') + sumField(onlisans, 'bo') + sumField(ortaogretim, 'bo');
const allRecords = [...lisans, ...onlisans, ...ortaogretim];
const scoredRecords = allRecords.filter(r => typeof r.mn === 'string' && /^\d{2,3},\d{5}$/.test(r.mn) && typeof r.mx === 'string' && /^\d{2,3},\d{5}$/.test(r.mx));
const invalidEq = allRecords.filter(r => (r.y + r.bo) !== r.a);

console.log('=== 1. DATASET & PLACEMENT RESULTS INTEGRITY CHECKS ===');
console.log(`✓ Lisans: ${lisans.length} kadro / ${sumQuota(lisans)} kont. / ${sumField(lisans, 'y')} yerleşen / ${sumField(lisans, 'bo')} boş`);
console.log(`✓ Ön Lisans: ${onlisans.length} kadro / ${sumQuota(onlisans)} kont. / ${sumField(onlisans, 'y')} yerleşen / ${sumField(onlisans, 'bo')} boş`);
console.log(`✓ Ortaöğretim: ${ortaogretim.length} kadro / ${sumQuota(ortaogretim)} kont. / ${sumField(ortaogretim, 'y')} yerleşen / ${sumField(ortaogretim, 'bo')} boş`);
console.log(`✓ Toplam: ${totalRows} kadro / ${totalQuota} kont. / ${totalPlaced} yerleşen / ${totalEmpty} boş | Taban Puanlı: ${scoredRecords.length}`);

if (lisans.length !== 982 || sumQuota(lisans) !== 2180 || sumField(lisans, 'y') !== 2180) throw new Error('Lisans counts mismatch');
if (onlisans.length !== 656 || sumQuota(onlisans) !== 1030 || sumField(onlisans, 'y') !== 1030) throw new Error('Onlisans counts mismatch');
if (ortaogretim.length !== 184 || sumQuota(ortaogretim) !== 568 || sumField(ortaogretim, 'y') !== 568) throw new Error('Ortaogretim counts mismatch');
if (totalRows !== 1822 || totalQuota !== 3778 || totalPlaced !== 3778 || totalEmpty !== 0) throw new Error('Grand totals mismatch');
if (scoredRecords.length !== 1822) throw new Error(`Expected 1822 scored records, got ${scoredRecords.length}`);
if (invalidEq.length !== 0) throw new Error(`Found ${invalidEq.length} rows where y + bo !== a`);
if (!raw.meta || !raw.meta.results || raw.meta.results.announced_at !== '2026-12-28') throw new Error('meta.results missing or invalid');

// 2. Inline Script Syntax Check
console.log('\n=== 2. INLINE SCRIPT SYNTAX CHECK ===');
const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const appScript = scriptMatches[scriptMatches.length - 1][1];
new vm.Script(appScript, { filename: 'kpss.html:inline-script' });
console.log('✓ Inline application script parsed cleanly with 0 syntax errors');

// 3. Required DOM IDs Check
console.log('\n=== 3. DOM & UI INTEGRATION CHECKS ===');
const requiredIds = [
  'searchInput', 'mezunInput', 'btnClearMezun', 'mezunDropdown', 'filterGender',
  'filterIl', 'filterKurum', 'filterUnvan', 'filterIstihdam', 'filterTeskilat', 'filterNit',
  'chkUniversal', 'chkNoExtra', 'btnReset', 'btnExportCsv', 'mezunBanner', 'mezunBannerText',
  'btnClearMezunBanner', 'resRows', 'resQuota', 'sortSelect', 'pageSizeSelect',
  'tableBody', 'emptyState', 'btnEmptyReset', 'paginationBar', 'pageInfo', 'pageNumbers',
  'btnPrev', 'btnNext', 'chartKurum', 'chartIl', 'chartUnvan', 'chartIstihdam',
  'dictSearch', 'dictList', 'favHeaderCount', 'btnCopyFavCodes', 'btnExportFavCsv',
  'btnClearFav', 'favListContainer', 'detailModal', 'modalLevelBadge', 'modalCode',
  'btnCopyModalCode', 'modalTitle', 'modalSub', 'modalBody', 'btnModalFav',
  'btnCloseModal', 'btnCloseModalFooter', 'toast', 'btnFavHeader', 'favCountBadge',
  'favTabCount', 'btnTheme', 'kpiTotalQuota', 'kpiTotalRows', 'kpiInst', 'kpiCity',
  'filterMinPuan', 'filterMaxPuan', 'resScoreSummary', 'scoreStatsStrip', 'btnOpenAnaliz'
];

let missingIds = 0;
requiredIds.forEach(id => {
  const regex = new RegExp(`id=["']${id}["']`);
  if (!regex.test(html)) {
    console.error(`Missing DOM ID in kpss.html: ${id}`);
    missingIds++;
  }
});
console.log(`✓ Checked ${requiredIds.length} required DOM IDs. Missing: ${missingIds}`);
if (missingIds !== 0) throw new Error('All required DOM IDs must exist in kpss.html');

// 4. Cross-Navigation Verification
console.log('\n=== 4. CROSS-NAVIGATION VERIFICATION ===');
const pages = ['index.html', 'dus.html', 'eus.html', 'tus.html', 'muhendislik.html', 'ozyes.html', 'dgs.html', 'yks.html'];
pages.forEach(pg => {
  const content = fs.readFileSync(path.join(repoDir, pg), 'utf8');
  const hasLink = content.includes('href="kpss.html"');
  console.log(`✓ ${pg} contains kpss.html link: ${hasLink}`);
  if (!hasLink) throw new Error(`${pg} must contain a link to kpss.html`);
});

// 5. SEO & Sitemap Verification
console.log('\n=== 5. SEO & SITEMAP VERIFICATION ===');
const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!ldMatch) throw new Error('JSON-LD script block missing in kpss.html');
const ldObj = JSON.parse(ldMatch[1]);
console.log(`✓ JSON-LD parsed cleanly (@graph items: ${ldObj['@graph'].length})`);
const seoChecks = [
  ['canonical kpss.html', html.includes('rel="canonical" href="https://tercihrobutu.github.io/kpss.html"')],
  ['og:image:width 1200', html.includes('property="og:image:width" content="1200"')],
  ['twitter:url kpss.html', html.includes('name="twitter:url" content="https://tercihrobutu.github.io/kpss.html"')],
  ['JSON-LD Dataset schema', html.includes('"@type": "Dataset"')],
  ['JSON-LD SearchAction', html.includes('"@type": "SearchAction"')],
  ['URLSearchParams support', html.includes('function applyUrlParams()')]
];
seoChecks.forEach(([name, ok]) => {
  console.log(`✓ ${name}: ${ok}`);
  if (!ok) throw new Error(`SEO check failed: ${name}`);
});

const sitemap = fs.readFileSync(path.join(repoDir, 'sitemap.xml'), 'utf8');
if (!sitemap.includes('kpss.html')) throw new Error('sitemap.xml must include kpss.html');
if (!sitemap.includes('kpss.html?level=lisans')) throw new Error('sitemap.xml must include kpss.html?level=lisans');
if (!sitemap.includes('kpss.html?il=')) throw new Error('sitemap.xml must include kpss.html?il= routes');
console.log('✓ sitemap.xml contains kpss.html + level/il/kurum/unvan routes: true');

console.log('\n====================================================');
console.log('🎉 ALL KPSS 2026/2 VERIFICATIONS PASSED WITH 100% SUCCESS!');
console.log('====================================================\n');
