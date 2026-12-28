// ============================================================
// 2026 DUS 2. Dönem Tercih Robotu Engine (Client-Side Jamstack)
// ============================================================

// 1. Turkish Character Normalization
function turkishNormalize(text) {
  if (!text) return '';
  return String(text)
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

// 2. Data State
const programsData = window.DATA_DUS_PROGRAMS || [];

let selectedTur = '';
let selectedBrans = '';
let selectedCities = [];
let minScore = null;
let maxScore = null;
let selectedHistory = '';
let searchQuery = '';
let sortBy = 'score_26_2_desc';
let currentPage = 1;
const itemsPerPage = 50;
let favorites = JSON.parse(localStorage.getItem('dus_favs_2026_2') || '[]');

// DOM Elements
const searchInput = document.getElementById('searchInput');
const filterBrans = document.getElementById('filterBrans');
const filterTur = document.getElementById('filterTur');
const filterMinScore = document.getElementById('filterMinScore');
const filterMaxScore = document.getElementById('filterMaxScore');
const filterHistory = document.getElementById('filterHistory');
const sortBySelect = document.getElementById('sortBy');
const btnResetFilters = document.getElementById('btnResetFilters');
const filteredCountEl = document.getElementById('filteredCount');

const cityMultiBtn = document.getElementById('cityMultiBtn');
const cityDropdown = document.getElementById('cityDropdown');
const citySearchInput = document.getElementById('citySearchInput');
const cityOptionsList = document.getElementById('cityOptionsList');
const btnClearCities = document.getElementById('btnClearCities');
const cityMultiLabel = document.getElementById('cityMultiLabel');
const cityCountLabel = document.getElementById('cityCountLabel');

const tableBody = document.getElementById('tableBody');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const pageInfoEl = document.getElementById('pageInfo');

const btnOpenList = document.getElementById('btnOpenList');
const btnTriggerFavs = document.getElementById('btnTriggerFavs');
const favCountBadge = document.getElementById('favCountBadge');
const favCountBadgeBottom = document.getElementById('favCountBadgeBottom');
const modalFavCount = document.getElementById('modalFavCount');
const listModal = document.getElementById('listModal');
const btnCloseModal = document.getElementById('btnCloseModal');
const favTableBody = document.getElementById('favTableBody');
const btnClearFavs = document.getElementById('btnClearFavs');
const btnExportXLSX = document.getElementById('btnExportXLSX');
const btnExportPDF = document.getElementById('btnExportPDF');
const btnShareWhatsApp = document.getElementById('btnShareWhatsApp');
const btnCopyLink = document.getElementById('btnCopyLink');
const btnShareFavsWA = document.getElementById('btnShareFavsWA');

const trendModal = document.getElementById('trendModal');
const btnCloseTrendModal = document.getElementById('btnCloseTrendModal');
const trendModalTitle = document.getElementById('trendModalTitle');
const trendModalSub = document.getElementById('trendModalSub');
const trendContent = document.getElementById('trendContent');
const themeToggle = document.getElementById('themeToggle');

// ============================================================
// INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  populateBransFilter();
  populateCityFilter();
  updateFavBadge();
  setupEventListeners();
  setupMultiSelectEvents();
  checkURLParams();
  initAnalytics();
  render();
});

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  if (themeToggle) {
    themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      themeToggle.textContent = next === 'dark' ? '☀️' : '🌙';
    });
  }
}

function populateBransFilter() {
  if (!filterBrans) return;
  const branches = [...new Set(programsData.map(p => p.brans).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'));

  filterBrans.innerHTML = `<option value="">Tüm Uzmanlık Dalları (${branches.length} Branş)</option>`;
  branches.forEach(b => {
    const opt = document.createElement('option');
    opt.value = b;
    opt.textContent = b;
    filterBrans.appendChild(opt);
  });
}

function populateCityFilter() {
  if (!cityOptionsList) return;
  const cities = [...new Set(programsData.map(p => p.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'));

  cityOptionsList.innerHTML = '';
  cities.forEach(city => {
    const label = document.createElement('label');
    label.className = 'multi-select-option';
    label.innerHTML = `
      <input type="checkbox" value="${city}">
      <span>${city}</span>
    `;
    cityOptionsList.appendChild(label);
  });
}

function setupMultiSelectEvents() {
  if (!cityMultiBtn || !cityDropdown) return;

  cityMultiBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    cityDropdown.classList.toggle('active');
  });

  document.addEventListener('click', (e) => {
    if (!cityDropdown.contains(e.target) && e.target !== cityMultiBtn) {
      cityDropdown.classList.remove('active');
    }
  });

  if (citySearchInput) {
    citySearchInput.addEventListener('input', (e) => {
      const q = turkishNormalize(e.target.value);
      cityOptionsList.querySelectorAll('.multi-select-option').forEach(opt => {
        const text = turkishNormalize(opt.textContent);
        opt.style.display = text.includes(q) ? 'flex' : 'none';
      });
    });
  }

  if (cityOptionsList) {
    cityOptionsList.addEventListener('change', (e) => {
      if (e.target.type === 'checkbox') {
        const val = e.target.value;
        if (e.target.checked) {
          if (!selectedCities.includes(val)) selectedCities.push(val);
        } else {
          selectedCities = selectedCities.filter(c => c !== val);
        }
        updateCityLabel();
        currentPage = 1;
        render();
      }
    });
  }

  if (btnClearCities) {
    btnClearCities.addEventListener('click', () => {
      selectedCities = [];
      cityOptionsList.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
      updateCityLabel();
      currentPage = 1;
      render();
    });
  }
}

function updateCityLabel() {
  if (selectedCities.length === 0) {
    cityMultiLabel.textContent = 'Tüm Şehirler';
    if (cityCountLabel) cityCountLabel.textContent = 'Tümü';
  } else if (selectedCities.length === 1) {
    cityMultiLabel.textContent = selectedCities[0];
    if (cityCountLabel) cityCountLabel.textContent = '1 Şehir';
  } else {
    cityMultiLabel.textContent = `${selectedCities.length} Şehir Seçildi`;
    if (cityCountLabel) cityCountLabel.textContent = `${selectedCities.length} İl`;
  }
}

function switchTurTab(tur) {
  selectedTur = tur;
  if (filterTur) filterTur.value = tur;
  document.querySelectorAll('.cat-tab-btn').forEach(btn => btn.classList.remove('active'));

  if (tur === 'ÜNİ') document.getElementById('tabUni').classList.add('active');
  else if (tur === 'YBU') document.getElementById('tabYbu').classList.add('active');
  else document.getElementById('tabAll').classList.add('active');

  currentPage = 1;
  render();
}

function checkURLParams() {
  const urlParams = new URLSearchParams(window.location.search);
  const q = urlParams.get('q');
  const brans = urlParams.get('brans');
  const tur = urlParams.get('tur');
  const sehir = urlParams.get('sehir');

  if (q && searchInput) {
    searchInput.value = q;
    searchQuery = turkishNormalize(q);
  }
  if (brans && filterBrans) {
    for (const opt of filterBrans.options) {
      if (turkishNormalize(opt.value) === turkishNormalize(brans)) {
        filterBrans.value = opt.value;
        selectedBrans = opt.value;
        break;
      }
    }
  }
  if (sehir && cityOptionsList) {
    const targets = sehir.split(',').map(s => s.trim()).filter(Boolean);
    cityOptionsList.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      if (targets.some(t => turkishNormalize(t) === turkishNormalize(cb.value))) {
        cb.checked = true;
        if (!selectedCities.includes(cb.value)) selectedCities.push(cb.value);
      }
    });
    updateCityLabel();
  }
  if (tur) {
    if (tur.toUpperCase() === 'UNI' || tur.toUpperCase() === 'ÜNİ') switchTurTab('ÜNİ');
    else if (tur.toUpperCase() === 'YBU') switchTurTab('YBU');
    else {
      selectedTur = tur;
      if (filterTur) filterTur.value = tur;
    }
  }
}

// ============================================================
// EVENT LISTENERS
// ============================================================
function setupEventListeners() {
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = turkishNormalize(e.target.value);
      currentPage = 1;
      render();
    });
  }

  if (filterBrans) {
    filterBrans.addEventListener('change', (e) => {
      selectedBrans = e.target.value;
      currentPage = 1;
      render();
    });
  }

  if (filterTur) {
    filterTur.addEventListener('change', (e) => {
      selectedTur = e.target.value;
      document.querySelectorAll('.cat-tab-btn').forEach(btn => btn.classList.remove('active'));
      if (selectedTur === 'ÜNİ') document.getElementById('tabUni').classList.add('active');
      else if (selectedTur === 'YBU') document.getElementById('tabYbu').classList.add('active');
      else if (!selectedTur) document.getElementById('tabAll').classList.add('active');
      currentPage = 1;
      render();
    });
  }

  if (filterMinScore) {
    filterMinScore.addEventListener('input', (e) => {
      minScore = e.target.value ? parseFloat(e.target.value) : null;
      currentPage = 1;
      render();
    });
  }

  if (filterMaxScore) {
    filterMaxScore.addEventListener('input', (e) => {
      maxScore = e.target.value ? parseFloat(e.target.value) : null;
      currentPage = 1;
      render();
    });
  }

  if (filterHistory) {
    filterHistory.addEventListener('change', (e) => {
      selectedHistory = e.target.value;
      currentPage = 1;
      render();
    });
  }

  if (sortBySelect) {
    sortBySelect.addEventListener('change', (e) => {
      sortBy = e.target.value;
      currentPage = 1;
      render();
    });
  }

  if (btnResetFilters) {
    btnResetFilters.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      selectedBrans = '';
      if (filterBrans) filterBrans.value = '';
      selectedTur = '';
      if (filterTur) filterTur.value = '';
      switchTurTab('');
      selectedCities = [];
      if (cityOptionsList) {
        cityOptionsList.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
      }
      updateCityLabel();
      minScore = null;
      if (filterMinScore) filterMinScore.value = '';
      maxScore = null;
      if (filterMaxScore) filterMaxScore.value = '';
      selectedHistory = '';
      if (filterHistory) filterHistory.value = '';
      sortBy = 'score_26_2_desc';
      if (sortBySelect) sortBySelect.value = 'score_26_2_desc';
      currentPage = 1;
      render();
    });
  }

  if (prevPageBtn) {
    prevPageBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        render();
        window.scrollTo({ top: 380, behavior: 'smooth' });
      }
    });
  }

  if (nextPageBtn) {
    nextPageBtn.addEventListener('click', () => {
      currentPage++;
      render();
      window.scrollTo({ top: 380, behavior: 'smooth' });
    });
  }

  if (btnOpenList) btnOpenList.addEventListener('click', openFavModal);
  if (btnTriggerFavs) btnTriggerFavs.addEventListener('click', openFavModal);
  if (btnCloseModal) btnCloseModal.addEventListener('click', closeFavModal);
  if (btnClearFavs) btnClearFavs.addEventListener('click', clearFavs);
  if (btnExportXLSX) btnExportXLSX.addEventListener('click', exportFavsXLSX);
  if (btnExportPDF) btnExportPDF.addEventListener('click', exportFavsPDF);
  if (btnShareWhatsApp) btnShareWhatsApp.addEventListener('click', shareSiteWhatsApp);
  if (btnCopyLink) btnCopyLink.addEventListener('click', copySiteLink);
  if (btnShareFavsWA) btnShareFavsWA.addEventListener('click', shareFavsWhatsApp);

  if (btnCloseTrendModal) {
    btnCloseTrendModal.addEventListener('click', () => trendModal.classList.remove('active'));
  }

  window.addEventListener('click', (e) => {
    if (e.target === listModal) closeFavModal();
    if (e.target === trendModal) trendModal.classList.remove('active');
  });
}

// ============================================================
// FILTER & SORT ENGINE
// ============================================================
function matchesBaseFilters(item, ignoreTur = false) {
  if (!ignoreTur && selectedTur && item.tur !== selectedTur) return false;
  if (selectedBrans && item.brans !== selectedBrans) return false;
  if (selectedCities.length > 0 && !selectedCities.includes(item.city)) return false;

  if (selectedHistory === 'has_26_2_score' && item.min_2026_2_val === null) return false;
  if (selectedHistory === 'has_overflow' && !item.has_overflow_2026_2) return false;
  if (selectedHistory === 'has_bos' && (item.bos_2026_2 || 0) <= 0) return false;
  if (selectedHistory === 'has_score' && item.min_2026_1_val === null && item.min_2025_2_val === null && item.min_2025_1_val === null) return false;
  if (selectedHistory === 'has_26_1' && !item.has_2026_1) return false;
  if (selectedHistory === 'no_score' && (item.min_2026_1_val !== null || item.min_2025_2_val !== null || item.min_2025_1_val !== null)) return false;

  const scoreVal = item.latest_score_val;
  if (minScore !== null && (scoreVal === null || scoreVal < minScore)) return false;
  if (maxScore !== null && (scoreVal === null || scoreVal > maxScore)) return false;

  if (searchQuery) {
    const fullText = turkishNormalize(
      item.kurum + ' ' + item.brans + ' ' + item.city + ' ' + item.tur_tag + ' ' + (item.code_2026_2 || '') + ' ' + (item.ref_code_2026_1 || '')
    );
    if (!fullText.includes(searchQuery)) return false;
  }

  return true;
}

function getFilteredData() {
  let filtered = programsData.filter(item => matchesBaseFilters(item, false));

  filtered.sort((a, b) => {
    if (sortBy === 'score_26_2_desc') {
      const diff = (b.min_2026_2_val || 0) - (a.min_2026_2_val || 0);
      return diff !== 0 ? diff : (b.latest_score_val || 0) - (a.latest_score_val || 0);
    }
    if (sortBy === 'score_26_2_asc') {
      const av = a.min_2026_2_val ?? 999;
      const bv = b.min_2026_2_val ?? 999;
      return av - bv;
    }
    if (sortBy === 'score_26_1_desc') {
      const diff = (b.min_2026_1_val || 0) - (a.min_2026_1_val || 0);
      return diff !== 0 ? diff : (b.latest_score_val || 0) - (a.latest_score_val || 0);
    }
    if (sortBy === 'score_26_1_asc') {
      const av = a.min_2026_1_val ?? 999;
      const bv = b.min_2026_1_val ?? 999;
      return av - bv;
    }
    if (sortBy === 'kont_26_2_desc') {
      const diff = (b.kont_2026_2 || 0) - (a.kont_2026_2 || 0);
      return diff !== 0 ? diff : (b.min_2026_1_val || 0) - (a.min_2026_1_val || 0);
    }
    if (sortBy === 'score_25_2_desc') return (b.min_2025_2_val || 0) - (a.min_2025_2_val || 0);
    if (sortBy === 'score_25_1_desc') return (b.min_2025_1_val || 0) - (a.min_2025_1_val || 0);
    if (sortBy === 'kurum_asc') return a.kurum.localeCompare(b.kurum, 'tr');
    if (sortBy === 'brans_asc') return a.brans.localeCompare(b.brans, 'tr');
    if (sortBy === 'city_asc') return a.city.localeCompare(b.city, 'tr');
    return 0;
  });

  return filtered;
}

function updateTabBadges() {
  const baseMatched = programsData.filter(item => matchesBaseFilters(item, true));
  const uniCnt = baseMatched.filter(p => p.tur === 'ÜNİ').length;
  const ybuCnt = baseMatched.filter(p => p.tur === 'YBU').length;
  const tabAllBadge = document.getElementById('tabAllBadge');
  const tabUniBadge = document.getElementById('tabUniBadge');
  const tabYbuBadge = document.getElementById('tabYbuBadge');
  if (tabAllBadge) tabAllBadge.textContent = baseMatched.length.toLocaleString('tr-TR');
  if (tabUniBadge) tabUniBadge.textContent = uniCnt.toLocaleString('tr-TR');
  if (tabYbuBadge) tabYbuBadge.textContent = ybuCnt.toLocaleString('tr-TR');
}

// ============================================================
// RENDER FUNCTION
// ============================================================
function formatScoreCell(hasData, minStr, maxStr, kont, yer, highlight = false) {
  if (!hasData) return `<div style="color:var(--text-muted); font-size:0.85rem;">—</div>`;
  if (minStr === '--') {
    const ky = kont !== null && yer !== null ? `<div style="font-size:0.68rem; color:var(--text-muted); margin-top:2px;">Y:${yer}/${kont}</div>` : '';
    return `<span class="badge" style="background:rgba(239,68,68,0.12); color:#f87171; font-size:0.7rem; padding:2px 5px;">Dolmadı (--)</span>${ky}`;
  }
  const color = highlight ? '#10b981' : 'var(--text-secondary)';
  const weight = highlight ? '800' : '700';
  const tavanSub = maxStr && maxStr !== '--' && maxStr !== minStr
    ? `<div style="font-size:0.68rem; color:var(--text-muted); margin-top:2px;">Tav: ${maxStr}</div>`
    : (kont !== null && yer !== null ? `<div style="font-size:0.68rem; color:var(--text-muted); margin-top:2px;">Y:${yer}/${kont}</div>` : '');
  return `<div style="font-weight:${weight}; color:${color}; font-size:0.9rem;">${minStr}</div>${tavanSub}`;
}

function render() {
  updateTabBadges();
  const filtered = getFilteredData();
  if (window.TercihAnalytics) window.TercihAnalytics.update(filtered);
  if (filteredCountEl) filteredCountEl.textContent = filtered.length.toLocaleString('tr-TR');

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  if (currentPage > totalPages) currentPage = totalPages;

  if (pageInfoEl) pageInfoEl.textContent = `Sayfa ${currentPage} / ${totalPages}`;
  if (prevPageBtn) prevPageBtn.disabled = currentPage === 1;
  if (nextPageBtn) nextPageBtn.disabled = currentPage === totalPages;

  const startIdx = (currentPage - 1) * itemsPerPage;
  const pageItems = filtered.slice(startIdx, startIdx + itemsPerPage);

  if (!tableBody) return;
  tableBody.innerHTML = '';

  if (pageItems.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="11" style="text-align:center; padding:40px; color:var(--text-muted);">Aramanıza uygun DUS uzmanlık programı bulunamadı.</td></tr>`;
    return;
  }

  pageItems.forEach(item => {
    const isFav = favorites.some(f => f.id === item.id);
    const tr = document.createElement('tr');

    let turBadgeClass = 'badge-uni';
    let turShort = item.tur;
    if (item.tur === 'YBU') turBadgeClass = 'badge-aof';
    else if (item.tur === 'MAP' || item.tur.includes('İçişleri')) {
      turBadgeClass = 'badge-uzaktan';
      if (item.tur.includes('İçişleri')) turShort = 'Jandarma';
    }

    const refSub = item.code_2026_2
      ? `<div style="font-size:0.72rem; color:var(--text-muted); margin-top:2px;">ÖSYM Kodu: ${item.code_2026_2}</div>`
      : (item.ref_code_2026_1 ? `<div style="font-size:0.72rem; color:var(--text-muted); margin-top:2px;">2026/1 Kodu: ${item.ref_code_2026_1}</div>` : '');

    let kont26_2Html = `<span class="badge" style="background:rgba(14,165,233,0.18); color:#38bdf8; border:1px solid rgba(14,165,233,0.4); font-size:0.84rem; padding:3px 9px; font-weight:800;">${item.kont_2026_2}</span>`;
    if (item.has_2026_2) {
      if (item.bos_2026_2 > 0) {
        kont26_2Html += `<div style="font-size:0.68rem; color:#f87171; font-weight:700; margin-top:3px;">Y:${item.yer_2026_2} • ${item.bos_2026_2} Boş</div>`;
      } else if (item.has_overflow_2026_2) {
        kont26_2Html += `<div style="font-size:0.68rem; color:#fbbf24; font-weight:700; margin-top:3px;" title="Eşit puanla kontenjan üstü yerleşen">Y:${item.yer_2026_2_raw} (+Ek)</div>`;
      } else {
        kont26_2Html += `<div style="font-size:0.68rem; color:#10b981; margin-top:3px;">Y:${item.yer_2026_2}/${item.kont_2026_2} Doldu</div>`;
      }
    }

    let cell26_1 = formatScoreCell(item.has_2026_1, item.min_2026_1, item.max_2026_1, item.kont_2026_1, item.yer_2026_1, false);
    if (item.has_2026_1_ek) {
      cell26_1 += `<div style="font-size:0.68rem; color:#a78bfa; margin-top:2px;">Ek: ${item.min_2026_1_ek}</div>`;
    }

    tr.innerHTML = `
      <td>
        <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${item.id}')" title="Tercih Listenize Ekleyin">
          ${isFav ? '★' : '☆'}
        </button>
      </td>
      <td class="cell-city"><strong>${item.city}</strong></td>
      <td class="cell-univ">
        <div style="font-weight:700; color:var(--text-primary); font-size:0.88rem; line-height:1.3;">${item.kurum}</div>
        ${refSub}
      </td>
      <td class="cell-prog">
        <div style="font-weight:700; color:#38bdf8; font-size:0.88rem; line-height:1.3;">${item.brans}</div>
      </td>
      <td style="text-align:center;"><span class="badge ${turBadgeClass}" style="font-size:0.7rem; padding:2px 6px;">${turShort}</span></td>
      <td style="text-align:center;">${kont26_2Html}</td>
      <td style="text-align:right;">${formatScoreCell(item.has_2026_2, item.min_2026_2, item.max_2026_2, item.kont_2026_2, item.yer_2026_2_raw || item.yer_2026_2, true)}</td>
      <td style="text-align:right;">${cell26_1}</td>
      <td style="text-align:right;">${formatScoreCell(item.has_2025_2, item.min_2025_2, item.max_2025_2, item.kont_2025_2, item.yer_2025_2, false)}</td>
      <td style="text-align:right;">${formatScoreCell(item.has_2025_1, item.min_2025_1, item.max_2025_1, item.kont_2025_1, item.yer_2025_1, false)}</td>
      <td style="text-align:center;">
        <button class="btn-trend" onclick="showTrendModal('${item.id}')" title="Dönemsel Puan ve Dal Analizi">📈 Analiz</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

// ============================================================
// TREND MODAL
// ============================================================
function showTrendModal(id) {
  const item = programsData.find(p => p.id === id);
  if (!item) return;

  if (trendModalTitle) trendModalTitle.innerHTML = `📈 ${item.brans} - ${item.kurum}`;
  if (trendModalSub) trendModalSub.innerHTML = `ÖSYM Kodu: <strong>${item.code_2026_2 || '—'}</strong> | İl: <strong>${item.city}</strong> | Kadro Türü: <strong>${item.tur_tag}</strong>`;

  let trendRowsHtml = `
    <div style="background:var(--bg-primary); border-radius:12px; padding:16px; margin-bottom:16px;">
      <h4 style="color:#38bdf8; margin-bottom:12px; font-size:0.95rem;">📊 2025–2026 Dönemsel Taban/Tavan Puan ve Kontenjan Karşılaştırması</h4>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(125px, 1fr)); gap:10px;">
        
        <div style="background:rgba(16,185,129,0.12); border:2px solid #10b981; border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.74rem; color:#10b981; font-weight:800;">2026/2 SONUÇ</div>
          <div style="font-size:1.3rem; font-weight:800; color:#10b981; margin:4px 0;">${item.min_2026_2 || '--'}</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">Yerl: ${item.yer_2026_2_raw || item.yer_2026_2}/${item.kont_2026_2} | Boş: ${item.bos_2026_2 ?? 0}</div>
          ${item.max_2026_2 && item.max_2026_2 !== '--' ? `<div style="font-size:0.71rem; color:var(--text-muted); margin-top:2px;">Tavan: ${item.max_2026_2}</div>` : ''}
        </div>

        <div style="background:var(--bg-card); border:1.5px solid #38bdf8; border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.74rem; color:#38bdf8; font-weight:800;">2026 1. Dönem</div>
          <div style="font-size:1.25rem; font-weight:800; color:#38bdf8; margin:4px 0;">${item.min_2026_1}</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">${item.has_2026_1 ? `Yerleşen: ${item.yer_2026_1}/${item.kont_2026_1}` : 'Kadro Açılmadı'}</div>
          ${item.max_2026_1 && item.max_2026_1 !== '--' ? `<div style="font-size:0.71rem; color:var(--text-muted); margin-top:2px;">Tavan: ${item.max_2026_1}</div>` : ''}
        </div>

        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">2025 2. Dönem</div>
          <div style="font-size:1.25rem; font-weight:800; color:#a78bfa; margin:4px 0;">${item.min_2025_2}</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">${item.has_2025_2 ? `Yerleşen: ${item.yer_2025_2}/${item.kont_2025_2}` : 'Kadro Açılmadı'}</div>
          ${item.max_2025_2 && item.max_2025_2 !== '--' ? `<div style="font-size:0.71rem; color:var(--text-muted); margin-top:2px;">Tavan: ${item.max_2025_2}</div>` : ''}
        </div>

        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">2025 1. Dönem</div>
          <div style="font-size:1.25rem; font-weight:800; color:#fbbf24; margin:4px 0;">${item.min_2025_1}</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">${item.has_2025_1 ? `Yerleşen: ${item.yer_2025_1}/${item.kont_2025_1}` : 'Kadro Açılmadı'}</div>
          ${item.max_2025_1 && item.max_2025_1 !== '--' ? `<div style="font-size:0.71rem; color:var(--text-muted); margin-top:2px;">Tavan: ${item.max_2025_1}</div>` : ''}
        </div>

      </div>
      ${item.has_2026_1_ek ? `<div style="margin-top:10px; padding:8px 12px; border-radius:8px; background:rgba(167,139,250,0.12); border:1px solid rgba(167,139,250,0.35); font-size:0.82rem; color:#c4b5fd;">⚡ <strong>2026/1 Ek Yerleştirme:</strong> Kontenjan: ${item.kont_2026_1_ek} | Yerleşen: ${item.yer_2026_1_ek} | Taban: <strong>${item.min_2026_1_ek}</strong></div>` : ''}
    </div>
  `;

  const avg = item.branch_avg_26_2 || item.branch_avg_26_1 || item.branch_avg_25_2 || item.branch_avg_25_1;
  const avgLabel = item.branch_avg_26_2 ? '2026/2' : (item.branch_avg_26_1 ? '2026/1' : (item.branch_avg_25_2 ? '2025/2' : '2025/1'));
  if (avg) {
    const scoreToCompare = item.min_2026_2_val ?? item.latest_score_val;
    const diff = scoreToCompare ? (scoreToCompare - avg).toFixed(2) : null;
    const diffText = diff !== null
      ? (diff >= 0 ? `+${diff} Puan (Dal Ortalamasının Üstünde)` : `${diff} Puan (Dal Ortalamasının Altında)`)
      : 'Bu Kadroda Puan Oluşmadı';
    const diffColor = diff !== null ? (diff >= 0 ? '#10b981' : '#f87171') : 'var(--text-muted)';

    trendRowsHtml += `
      <div style="background:rgba(14,165,233,0.06); border:1px solid rgba(14,165,233,0.25); border-radius:10px; padding:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <div style="font-size:0.82rem; color:var(--text-secondary);">Türkiye Geneli <strong>${item.brans}</strong> Genel Ortalaması (${avgLabel}):</div>
            <div style="font-size:1.2rem; font-weight:800; color:#38bdf8;">${avg} Puan</div>
            <div style="font-size:0.74rem; color:var(--text-muted); margin-top:2px;">2026/2: ${item.branch_avg_26_2 ?? '—'} | 2026/1: ${item.branch_avg_26_1 ?? '—'} | 2025/2: ${item.branch_avg_25_2 ?? '—'} | 2025/1: ${item.branch_avg_25_1 ?? '—'}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:0.82rem; color:var(--text-secondary);">Bu Programın Konumu:</div>
            <div style="font-size:1.05rem; font-weight:700; color:${diffColor};">${diffText}</div>
          </div>
        </div>
      </div>
    `;
  }

  if (trendContent) trendContent.innerHTML = trendRowsHtml;
  if (trendModal) trendModal.classList.add('active');
}

// ============================================================
// FAVORITES MANAGEMENT (MAX 30 TERCİH)
// ============================================================
function toggleFav(id) {
  const item = programsData.find(p => p.id === id);
  if (!item) return;

  const idx = favorites.findIndex(f => f.id === id);
  if (idx >= 0) {
    favorites.splice(idx, 1);
  } else {
    if (favorites.length >= 30) {
      alert('ÖSYM 2026-DUS Kılavuzu gereği en fazla 30 tercih ekleyebilirsiniz.');
      return;
    }
    favorites.push(item);
  }

  localStorage.setItem('dus_favs_2026_2', JSON.stringify(favorites));
  updateFavBadge();
  render();
  if (listModal && listModal.classList.contains('active')) renderFavModal();
}

function updateFavBadge() {
  const count = favorites.length;
  if (favCountBadge) favCountBadge.textContent = count;
  if (favCountBadgeBottom) favCountBadgeBottom.textContent = count;
  if (modalFavCount) modalFavCount.textContent = count;
}

function openFavModal() {
  renderFavModal();
  if (listModal) listModal.classList.add('active');
}

function closeFavModal() {
  if (listModal) listModal.classList.remove('active');
}

function renderFavModal() {
  if (!favTableBody) return;
  favTableBody.innerHTML = '';

  if (favorites.length === 0) {
    favTableBody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:30px; color:var(--text-muted);">Henüz listenize program eklemediniz. Yıldız butonuna basarak ekleyebilirsiniz.</td></tr>`;
    return;
  }

  favorites.forEach((fav, idx) => {
    const item = programsData.find(p => p.id === fav.id) || fav;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight:700; color:#38bdf8;">${idx + 1}</td>
      <td>${item.city}</td>
      <td><strong>${item.kurum}</strong></td>
      <td style="color:#38bdf8; font-weight:700;">${item.brans}</td>
      <td style="text-align:center;">${item.tur}</td>
      <td style="text-align:center; font-weight:800; color:#38bdf8;">${item.kont_2026_2}</td>
      <td style="text-align:right; font-weight:700; color:#10b981;">${item.min_2026_2 && item.min_2026_2 !== '--' ? item.min_2026_2 : '—'}</td>
      <td style="text-align:right;">${item.min_2026_1 !== '--' ? item.min_2026_1 : '—'}</td>
      <td style="text-align:right;">${item.min_2025_2 !== '--' ? item.min_2025_2 : '—'}</td>
      <td><button class="btn" style="color:#f87171; padding:4px 8px;" onclick="toggleFav('${item.id}')">✕</button></td>
    `;
    favTableBody.appendChild(tr);
  });
}

function clearFavs() {
  if (confirm('Tercih listenizdeki tüm DUS programları silinecek. Emin misiniz?')) {
    favorites = [];
    localStorage.removeItem('dus_favs_2026_2');
    updateFavBadge();
    renderFavModal();
    render();
  }
}

// ============================================================
// EXCEL (.xlsx) EXPORT — SheetJS
// ============================================================
function exportFavsXLSX() {
  if (favorites.length === 0) return alert('Listeniz boş!');

  try {
    const data = favorites.map((fav, idx) => {
      const item = programsData.find(p => p.id === fav.id) || fav;
      return {
        'Sıra': idx + 1,
        'ÖSYM Kodu': item.code_2026_2 || '',
        'İl': item.city,
        'Kurum / Fakülte': item.kurum,
        'Uzmanlık Dalı': item.brans,
        'Kadro Türü': item.tur_tag,
        '2026/2 Kontenjan': item.kont_2026_2,
        '2026/2 Yerleşen': item.yer_2026_2_raw || item.yer_2026_2,
        '2026/2 Boş': item.bos_2026_2,
        '2026/2 Taban Puanı': item.min_2026_2,
        '2026/2 Tavan Puanı': item.max_2026_2,
        '2026/1 Taban Puanı': item.min_2026_1,
        '2026/1 Ek Taban Puanı': item.min_2026_1_ek,
        '2025/2 Taban Puanı': item.min_2025_2,
        '2025/1 Taban Puanı': item.min_2025_1
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    worksheet['!cols'] = [
      { wch: 6 }, { wch: 13 }, { wch: 16 }, { wch: 44 }, { wch: 28 }, { wch: 22 },
      { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 16 }, { wch: 16 },
      { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'DUS 2026-2 Tercih');
    const fileName = `DUS_2026_2_Donem_Tercih_Listem_${new Date().toISOString().slice(0,10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  } catch (err) {
    console.error('Excel export error:', err);
    alert('Excel dosyası oluşturulurken bir hata oluştu: ' + err.message);
  }
}

// ============================================================
// PDF EXPORT — jsPDF + autoTable
// ============================================================
function exportFavsPDF() {
  if (favorites.length === 0) return alert('Listeniz boş!');

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    doc.setFillColor(2, 132, 199);
    doc.rect(0, 0, 297, 20, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('2026 DUS 2. DONEM TERCIH LISTEM', 14, 13);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`tercihrobutu.github.io  |  ${new Date().toLocaleDateString('tr-TR')}  |  Toplam: ${favorites.length}/30 Tercih`, 155, 13);

    const toAscii = s => String(s || '')
      .replace(/Ğ/g,'G').replace(/ğ/g,'g')
      .replace(/Ü/g,'U').replace(/ü/g,'u')
      .replace(/Ş/g,'S').replace(/ş/g,'s')
      .replace(/İ/g,'I').replace(/ı/g,'i')
      .replace(/Ö/g,'O').replace(/ö/g,'o')
      .replace(/Ç/g,'C').replace(/ç/g,'c');

    const tableData = favorites.map((fav, idx) => {
      const item = programsData.find(p => p.id === fav.id) || fav;
      return [
        idx + 1,
        toAscii(item.city),
        toAscii(item.kurum),
        toAscii(item.brans),
        toAscii(item.tur),
        String(item.kont_2026_2),
        item.min_2026_2 && item.min_2026_2 !== '--' ? item.min_2026_2 : '-',
        item.min_2026_1 !== '--' ? item.min_2026_1 : '-',
        item.min_2025_2 !== '--' ? item.min_2025_2 : '-'
      ];
    });

    doc.autoTable({
      startY: 24,
      head: [['#', 'Il', 'Kurum / Dis Hekimligi Fakultesi', 'Uzmanlik Dali', 'Kadro', '26/2 Kont.', '2026/2 Taban', '2026/1 Taban', '2025/2 Taban']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [2, 132, 199],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
        halign: 'center'
      },
      bodyStyles: { fontSize: 7.8, cellPadding: 2.5 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 9, halign: 'center', fontStyle: 'bold', textColor: [2, 132, 199] },
        1: { cellWidth: 24 },
        2: { cellWidth: 96 },
        3: { cellWidth: 52, fontStyle: 'bold' },
        4: { cellWidth: 16, halign: 'center' },
        5: { cellWidth: 18, halign: 'center', fontStyle: 'bold', textColor: [2, 132, 199] },
        6: { cellWidth: 22, halign: 'right', fontStyle: 'bold', textColor: [16, 185, 129] },
        7: { cellWidth: 22, halign: 'right' },
        8: { cellWidth: 22, halign: 'right' }
      },
      margin: { left: 8, right: 8 },
      didDrawPage: (data) => {
        const pageCount = doc.internal.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Sayfa ${data.pageNumber} / ${pageCount}   |   tercihrobutu.github.io`,
          148, 207, { align: 'center' }
        );
      }
    });

    doc.save('DUS_2026_2_Donem_Tercih_Listem.pdf');
  } catch (err) {
    console.error('PDF export error:', err);
    alert('PDF oluşturulurken bir hata oluştu: ' + err.message);
  }
}

// ============================================================
// LIVE ANALYTICS PANEL (analytics-panel.js)
// ============================================================
function initAnalytics() {
  if (!window.TercihAnalytics) return;
  const h = window.TercihAnalytics.helpers;

  window.TercihAnalytics.init({
    examKey: 'dus',
    title: '2026-DUS 2. Dönem Canlı Puan & Kontenjan Analizi',
    subtitle: 'Aktif filtrelere göre gerçek zamanlı güncellenir.',
    buttonAnchor: '#filteredCount',
    panelAnchor: '.table-wrap',
    getRows: () => getFilteredData(),
    kpis: (rows) => {
      const scores26_2 = rows.map(r => r.min_2026_2_val).filter(v => v !== null && Number.isFinite(v) && v > 0);
      const maxScores26_2 = rows.map(r => r.max_2026_2_val).filter(v => v !== null && Number.isFinite(v) && v > 0);

      const minRow = scores26_2.length
        ? rows.filter(r => r.min_2026_2_val !== null && r.min_2026_2_val > 0).sort((a, b) => a.min_2026_2_val - b.min_2026_2_val)[0]
        : null;
      const maxRow = maxScores26_2.length
        ? rows.filter(r => r.max_2026_2_val !== null && r.max_2026_2_val > 0).sort((a, b) => b.max_2026_2_val - a.max_2026_2_val)[0]
        : null;
      const avgTaban = scores26_2.length
        ? scores26_2.reduce((a, b) => a + b, 0) / scores26_2.length
        : null;

      const totalKont = rows.reduce((acc, r) => acc + (r.kont_2026_2 || 0), 0);
      const totalYer = rows.reduce((acc, r) => acc + (r.yer_2026_2 || 0), 0);
      const totalBos = rows.reduce((acc, r) => acc + (r.bos_2026_2 || 0), 0);
      const overflowCnt = rows.filter(r => r.has_overflow_2026_2).length;
      const fillPct = totalKont > 0 ? ((totalYer / totalKont) * 100).toFixed(1).replace('.', ',') : '0,0';

      const yerSubParts = [`%${fillPct} doluluk`];
      if (overflowCnt > 0) yerSubParts.push(`${h.fmtNum(overflowCnt)} eş puanlı (*)`);
      if (totalBos > 0) yerSubParts.push(`${h.fmtNum(totalBos)} boş`);

      return [
        {
          label: 'En Düşük Taban (2026/2)',
          value: minRow ? h.fmtScore(minRow.min_2026_2_val) : '—',
          sub: minRow ? `${minRow.brans} • ${minRow.city}` : 'Puan oluşan kadro yok',
          color: '#38bdf8'
        },
        {
          label: 'Ortalama Taban (2026/2)',
          value: avgTaban !== null ? h.fmtScore(avgTaban) : '—',
          sub: `${h.fmtNum(scores26_2.length)} taban puanlı kadro`,
          color: '#a78bfa'
        },
        {
          label: 'En Yüksek Tavan (2026/2)',
          value: maxRow ? h.fmtScore(maxRow.max_2026_2_val) : '—',
          sub: maxRow ? `${maxRow.kurum} (${maxRow.brans})` : 'Puan oluşan kadro yok',
          color: '#10b981'
        },
        {
          label: 'Doluluk / Yerleşen',
          value: `${h.fmtNum(totalYer)} / ${h.fmtNum(totalKont)}`,
          sub: yerSubParts.join(' • '),
          color: '#f59e0b'
        }
      ];
    },
    charts: [
      {
        title: 'Uzmanlık Dalına Göre Ort. Taban Puan (2026/2)',
        type: 'bar',
        getData: (rows) => {
          const data = h.groupAvg(rows, r => r.brans, r => r.min_2026_2_val, 10, 1, true);
          const vals = data.map(d => Number(d[1].toFixed(2)));
          const minVal = vals.length ? Math.max(40, Math.floor(Math.min(...vals) - 3)) : 40;
          return {
            labels: data.map(d => h.shortLabel(d[0], 26)),
            fullLabels: data.map(d => `${d[0]} (${d[2]} kadro)`),
            horizontal: true,
            xMin: minVal,
            datasets: [{
              label: 'Ort. Taban',
              data: vals,
              backgroundColor: 'rgba(16, 185, 129, 0.78)',
              borderColor: '#10b981',
              borderWidth: 1,
              borderRadius: 6
            }],
            formatValue: (v) => `${h.fmtScore(v)} puan`
          };
        }
      },
      {
        title: 'En Çok Kontenjan Veren 10 Fakülte / Kurum',
        type: 'bar',
        getData: (rows) => {
          const data = h.topN(rows, r => r.kurum, r => r.kont_2026_2 || 0, 10);
          return {
            labels: data.map(d => h.shortLabel(d[0].replace(/ Diş Hekimliği Fakültesi/gi, ' DHF'), 28)),
            fullLabels: data.map(d => d[0]),
            horizontal: true,
            datasets: [{
              label: '2026/2 Kontenjan',
              data: data.map(d => d[1]),
              backgroundColor: 'rgba(14, 165, 233, 0.78)',
              borderColor: '#38bdf8',
              borderWidth: 1,
              borderRadius: 6
            }],
            formatValue: (v) => `${h.fmtNum(v)} kontenjan`
          };
        }
      },
      {
        title: 'En Çok Kontenjan Veren 10 İl',
        type: 'bar',
        getData: (rows) => {
          const data = h.topN(rows, r => r.city, r => r.kont_2026_2 || 0, 10);
          return {
            labels: data.map(d => h.shortLabel(d[0], 20)),
            fullLabels: data.map(d => d[0]),
            horizontal: true,
            datasets: [{
              label: '2026/2 Kontenjan',
              data: data.map(d => d[1]),
              backgroundColor: 'rgba(167, 139, 250, 0.78)',
              borderColor: '#a78bfa',
              borderWidth: 1,
              borderRadius: 6
            }],
            formatValue: (v) => `${h.fmtNum(v)} kontenjan`
          };
        }
      },
      {
        title: 'Dönemsel Ortalama Taban Puan Trendi',
        type: 'line',
        getData: (rows) => {
          const terms = [
            { label: '2025/1', key: 'min_2025_1_val' },
            { label: '2025/2', key: 'min_2025_2_val' },
            { label: '2026/1', key: 'min_2026_1_val' },
            { label: '2026/2', key: 'min_2026_2_val' }
          ];
          const points = terms.map(t => {
            const vals = rows.map(r => r[t.key]).filter(v => v !== null && Number.isFinite(v) && v > 0);
            const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
            return { label: t.label, avg: avg !== null ? Number(avg.toFixed(2)) : null, count: vals.length };
          }).filter(p => p.avg !== null);

          if (!points.length) return { labels: [], datasets: [] };

          const avgs = points.map(p => p.avg);
          const yMin = Math.max(40, Math.floor(Math.min(...avgs) - 2));
          const yMax = Math.min(85, Math.ceil(Math.max(...avgs) + 2));

          return {
            labels: points.map(p => p.label),
            fullLabels: points.map(p => `${p.label} Dönemi (${p.count} kadro)`),
            yMin,
            yMax,
            showLegend: false,
            datasets: [{
              label: 'Ort. Taban Puan',
              data: avgs,
              borderColor: '#f59e0b',
              backgroundColor: 'rgba(245, 158, 11, 0.18)',
              pointBackgroundColor: '#f59e0b',
              pointBorderColor: '#fff',
              pointRadius: 5,
              pointHoverRadius: 7,
              borderWidth: 2.5,
              tension: 0.25,
              fill: true
            }],
            formatValue: (v) => `${h.fmtScore(v)} puan`
          };
        }
      }
    ]
  });
}

// ============================================================
// SHARE & COPY FUNCTIONS
// ============================================================
function shareSiteWhatsApp() {
  const text = `🦷 2026 DUS 2. Dönem Yerleştirme Sonuçları Açıklandı! 430 kadroda 897 kontenjana 918 hekim yerleşti, 429 kadroda resmi taban puanları oluştu. 2026/2 ve geçmiş dönem puanları ışık hızında ve reklamsız burada:\n\n👉 https://tercihrobutu.github.io/dus.html`;
  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

function copySiteLink() {
  const url = 'https://tercihrobutu.github.io/dus.html';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => {
      if (btnCopyLink) {
        const orig = btnCopyLink.innerHTML;
        btnCopyLink.innerHTML = '✓ Kopyalandı!';
        btnCopyLink.style.color = '#10b981';
        btnCopyLink.style.borderColor = '#10b981';
        setTimeout(() => {
          btnCopyLink.innerHTML = orig;
          btnCopyLink.style.color = '';
          btnCopyLink.style.borderColor = '';
        }, 2200);
      }
    });
  } else {
    prompt('Sayfa bağlantısı:', url);
  }
}

function shareFavsWhatsApp() {
  if (!favorites || favorites.length === 0) {
    alert('Lütfen önce listenize en az bir uzmanlık programı ekleyiniz.');
    return;
  }

  let text = `🦷 2026 DUS 2. Dönem Tercih Listem (${favorites.length}/30 Program):\n\n`;
  favorites.forEach((fav, i) => {
    const item = programsData.find(p => p.id === fav.id) || fav;
    const score = item.min_2026_2 && item.min_2026_2 !== '--' ? `(26/2 Taban: ${item.min_2026_2})` : (item.min_2026_1 !== '--' ? `(26/1: ${item.min_2026_1})` : '');
    text += `${i + 1}. ${item.kurum} | ${item.brans} [${item.city}] [Kont: ${item.kont_2026_2}] ${score}\n`;
  });
  text += `\n🔗 DUS Tercih Robotu: https://tercihrobutu.github.io/dus.html`;

  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}
