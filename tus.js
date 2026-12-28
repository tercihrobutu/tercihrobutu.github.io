// ============================================================
// 2026 TUS 2. Dönem Tercih Robotu Engine (Client-Side Jamstack)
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
const programsData = window.DATA_TUS_PROGRAMS || [];
const conditionsData = window.DATA_TUS_CONDITIONS || {};

let selectedPuanType = ''; // '' = all, 'K', 'T'
let selectedBrans = '';
let selectedTur = '';
let selectedCities = [];
let minScore = null;
let maxScore = null;
let selectedKontType = 'ek_var';
let searchQuery = '';
let sortBy = 'ek_score_26_2_desc';
let currentPage = 1;
const itemsPerPage = 50;
let favorites = JSON.parse(localStorage.getItem('tus_favs_2026') || '[]');

// DOM Elements
const searchInput = document.getElementById('searchInput');
const filterBrans = document.getElementById('filterBrans');
const filterTur = document.getElementById('filterTur');
const filterMinScore = document.getElementById('filterMinScore');
const filterMaxScore = document.getElementById('filterMaxScore');
const filterKontType = document.getElementById('filterKontType');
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
const listModal = document.getElementById('listModal');
const btnCloseModal = document.getElementById('btnCloseModal');
const favTableBody = document.getElementById('favTableBody');
const btnClearFavs = document.getElementById('btnClearFavs');
const btnExportXLSX = document.getElementById('btnExportXLSX');
const btnExportPDF = document.getElementById('btnExportPDF');
const btnShareWhatsApp = document.getElementById('btnShareWhatsApp');
const btnCopyLink = document.getElementById('btnCopyLink');
const btnShareFavsWA = document.getElementById('btnShareFavsWA');

const condModal = document.getElementById('condModal');
const btnCloseCondModal = document.getElementById('btnCloseCondModal');
const condModalTitle = document.getElementById('condModalTitle');
const condModalBody = document.getElementById('condModalBody');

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
  render();
  initTusAnalytics();
});

// Theme Initialization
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

// Populate Branş Filter
function populateBransFilter() {
  if (!filterBrans) return;
  const branches = [...new Set(programsData.map(p => p.brans).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'));
  
  filterBrans.innerHTML = '<option value="">Tüm Uzmanlık Alanları (42 Branş)</option>';
  branches.forEach(b => {
    const opt = document.createElement('option');
    opt.value = b;
    opt.textContent = b;
    filterBrans.appendChild(opt);
  });
}

// Populate Cities Filter (Multi-select)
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

// Multi-select Dropdown Events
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
      const options = cityOptionsList.querySelectorAll('.multi-select-option');
      options.forEach(opt => {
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
      const checkboxes = cityOptionsList.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(cb => cb.checked = false);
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

// Switch Puan Type Tabs (Klinik / Temel / Tümü)
function switchPuanType(type) {
  selectedPuanType = type;
  document.querySelectorAll('.cat-tab-btn').forEach(btn => btn.classList.remove('active'));
  
  if (type === 'K') {
    document.getElementById('tabKlinik').classList.add('active');
  } else if (type === 'T') {
    document.getElementById('tabTemel').classList.add('active');
  } else {
    document.getElementById('tabAll').classList.add('active');
  }

  currentPage = 1;
  render();
}

// URL Params Checking
function checkURLParams() {
  const urlParams = new URLSearchParams(window.location.search);
  const q = urlParams.get('q');
  const brans = urlParams.get('brans');
  const pt = urlParams.get('puan') || urlParams.get('pt');
  const kont = urlParams.get('kont') || urlParams.get('durum');
  const sehir = urlParams.get('sehir');

  if (q && searchInput) {
    searchInput.value = q;
    searchQuery = turkishNormalize(q);
  }
  if (brans && filterBrans) {
    filterBrans.value = brans;
    selectedBrans = brans;
  }
  if (sehir && cityOptionsList) {
    const targetCities = sehir.split(',').map(s => s.trim()).filter(Boolean);
    cityOptionsList.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      if (targetCities.some(tc => turkishNormalize(tc) === turkishNormalize(cb.value))) {
        cb.checked = true;
        if (!selectedCities.includes(cb.value)) selectedCities.push(cb.value);
      }
    });
    updateCityLabel();
  }
  if (kont) {
    if (kont === 'only_ek' || kont === 'ek_var') selectedKontType = 'ek_var';
    else if (kont === 'all') selectedKontType = '';
    else selectedKontType = kont;
    if (filterKontType) filterKontType.value = selectedKontType;
  } else if (filterKontType) {
    selectedKontType = filterKontType.value || 'ek_var';
  }
  if (pt) {
    switchPuanType(pt.toUpperCase());
  }
}

// ============================================================
// EVENT LISTENERS
// ============================================================
function setupEventListeners() {
  // Search Input
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = turkishNormalize(e.target.value);
      currentPage = 1;
      render();
    });
  }

  // Branş filter
  if (filterBrans) {
    filterBrans.addEventListener('change', (e) => {
      selectedBrans = e.target.value;
      currentPage = 1;
      render();
    });
  }

  // Kadro Türü filter
  if (filterTur) {
    filterTur.addEventListener('change', (e) => {
      selectedTur = e.target.value;
      currentPage = 1;
      render();
    });
  }

  // Min / Max Score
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

  // Kontenjan Type
  if (filterKontType) {
    filterKontType.addEventListener('change', (e) => {
      selectedKontType = e.target.value;
      currentPage = 1;
      render();
    });
  }

  // Sort By
  if (sortBySelect) {
    sortBySelect.addEventListener('change', (e) => {
      sortBy = e.target.value;
      currentPage = 1;
      render();
    });
  }

  // Reset Filters
  if (btnResetFilters) {
    btnResetFilters.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      selectedPuanType = '';
      switchPuanType('');
      selectedBrans = '';
      if (filterBrans) filterBrans.value = '';
      selectedTur = '';
      if (filterTur) filterTur.value = '';
      selectedCities = [];
      if (cityOptionsList) {
        cityOptionsList.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
      }
      updateCityLabel();
      minScore = null;
      if (filterMinScore) filterMinScore.value = '';
      maxScore = null;
      if (filterMaxScore) filterMaxScore.value = '';
      selectedKontType = 'ek_var';
      if (filterKontType) filterKontType.value = 'ek_var';
      sortBy = 'ek_score_26_2_desc';
      if (sortBySelect) sortBySelect.value = 'ek_score_26_2_desc';
      currentPage = 1;
      render();
    });
  }

  // Pagination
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

  // Favorites Modal
  if (btnOpenList) btnOpenList.addEventListener('click', openFavModal);
  if (btnTriggerFavs) btnTriggerFavs.addEventListener('click', openFavModal);
  if (btnCloseModal) btnCloseModal.addEventListener('click', closeFavModal);
  if (btnClearFavs) btnClearFavs.addEventListener('click', clearFavs);
  if (btnExportXLSX) btnExportXLSX.addEventListener('click', exportFavsXLSX);
  if (btnExportPDF) btnExportPDF.addEventListener('click', exportFavsPDF);
  if (btnShareWhatsApp) btnShareWhatsApp.addEventListener('click', shareSiteWhatsApp);
  if (btnCopyLink) btnCopyLink.addEventListener('click', copySiteLink);
  if (btnShareFavsWA) btnShareFavsWA.addEventListener('click', shareFavsWhatsApp);

  // Conditions Modal
  if (btnCloseCondModal) {
    btnCloseCondModal.addEventListener('click', () => condModal.classList.remove('active'));
  }

  // Trend Modal
  if (btnCloseTrendModal) {
    btnCloseTrendModal.addEventListener('click', () => trendModal.classList.remove('active'));
  }

  // Close modals on outside click
  window.addEventListener('click', (e) => {
    if (e.target === listModal) closeFavModal();
    if (e.target === condModal) condModal.classList.remove('active');
    if (e.target === trendModal) trendModal.classList.remove('active');
  });
}

// ============================================================
// FILTER & SORT ENGINE
// ============================================================
function matchesBaseFilters(item, ignorePuanType = false) {
  // Puan Türü (Klinik / Temel)
  if (!ignorePuanType && selectedPuanType && item.puan_turu !== selectedPuanType) return false;

  // Branş
  if (selectedBrans && item.brans !== selectedBrans) return false;

  // Kadro Türü
  if (selectedTur && item.tur_tag !== selectedTur) return false;

  // Şehir
  if (selectedCities.length > 0 && !selectedCities.includes(item.city)) return false;

  // Kontenjan & Ek Yerleşme Durumu
  if (selectedKontType === 'ek_var' && (item.ek_kont_2026_2 || 0) <= 0) return false;
  if (selectedKontType === 'ek_yer_var' && (item.ek_yer_2026_2 || 0) <= 0) return false;
  if (selectedKontType === 'ek_doldu' && !(item.has_ek_2026_2 && (item.ek_bos_2026_2 || 0) === 0)) return false;
  if (selectedKontType === 'ek_bos_var' && (item.ek_bos_2026_2 || 0) <= 0) return false;
  if (selectedKontType === 'ek_genel' && (item.ek_kont_genel || 0) <= 0) return false;
  if (selectedKontType === 'ek_yabanci' && (item.ek_kont_yabanci || 0) <= 0) return false;
  if (selectedKontType === 'ek_yeniden' && !((item.ek_kont_2026_2 || 0) > 0 && (item.bos_2026_2 || 0) === 0)) return false;
  if (selectedKontType === 'bos_var' && (item.bos_2026_2 || 0) <= 0) return false;
  if (selectedKontType === 'doldu' && !((item.yer_2026_2 || 0) > 0 && (item.bos_2026_2 || 0) === 0)) return false;
  if (selectedKontType === 'genel_var' && (item.kont_genel || 0) <= 0) return false;
  if (selectedKontType === 'yabanci_var' && (item.kont_yabanci || 0) <= 0) return false;

  // Score Range (prefer Ek Taban when an ek filter is active, fallback to 2026/2 İlk / 2026/1)
  const scoreVal = (selectedKontType.startsWith('ek_') && item.ek_min_2026_2_val !== null && item.ek_min_2026_2_val !== undefined)
    ? item.ek_min_2026_2_val
    : (item.min_2026_2_val !== null ? item.min_2026_2_val : (item.min_2026_1_val !== null ? item.min_2026_1_val : item.latest_score_val));
  if (minScore !== null && (scoreVal === null || scoreVal < minScore)) return false;
  if (maxScore !== null && (scoreVal === null || scoreVal > maxScore)) return false;

  // Search Query
  if (searchQuery) {
    const fullText = turkishNormalize(
      item.kurum + ' ' + item.brans + ' ' + item.city + ' ' + item.code + ' ' + item.birlikte_univ + ' ' + item.birlikte_fac
    );
    if (!fullText.includes(searchQuery)) return false;
  }

  return true;
}

function getFilteredData() {
  let filtered = programsData.filter(item => matchesBaseFilters(item, false));

  // Sorting
  filtered.sort((a, b) => {
    if (sortBy === 'ek_score_26_2_desc') {
      const diff = (b.ek_min_2026_2_val || 0) - (a.ek_min_2026_2_val || 0);
      return diff !== 0 ? diff : (b.min_2026_2_val || 0) - (a.min_2026_2_val || 0);
    }
    if (sortBy === 'ek_score_26_2_asc') return (a.ek_min_2026_2_val || 999) - (b.ek_min_2026_2_val || 999);
    if (sortBy === 'ek_yer_26_2_desc') {
      const diff = (b.ek_yer_2026_2 || 0) - (a.ek_yer_2026_2 || 0);
      return diff !== 0 ? diff : (b.ek_min_2026_2_val || 0) - (a.ek_min_2026_2_val || 0);
    }
    if (sortBy === 'ek_bos_26_2_desc') return (b.ek_bos_2026_2 || 0) - (a.ek_bos_2026_2 || 0);
    if (sortBy === 'score_26_2_desc') return (b.min_2026_2_val || 0) - (a.min_2026_2_val || 0);
    if (sortBy === 'score_26_2_asc') return (a.min_2026_2_val || 999) - (b.min_2026_2_val || 999);
    if (sortBy === 'ek_26_2_desc') {
      const diff = (b.ek_kont_2026_2 || 0) - (a.ek_kont_2026_2 || 0);
      return diff !== 0 ? diff : (b.ek_min_2026_2_val || 0) - (a.ek_min_2026_2_val || 0);
    }
    if (sortBy === 'bos_26_2_desc') return (b.bos_2026_2 || 0) - (a.bos_2026_2 || 0);
    if (sortBy === 'yer_26_2_desc') return (b.yer_2026_2 || 0) - (a.yer_2026_2 || 0);
    if (sortBy === 'kont_26_2_desc') return (b.kont_2026_2 || b.kont_total || 0) - (a.kont_2026_2 || a.kont_total || 0);
    if (sortBy === 'score_26_1_desc') return (b.min_2026_1_val || 0) - (a.min_2026_1_val || 0);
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
  const klinikCnt = baseMatched.filter(p => p.puan_turu === 'K').length;
  const temelCnt = baseMatched.filter(p => p.puan_turu === 'T').length;
  const tabAllBadge = document.getElementById('tabAllBadge');
  const tabKlinikBadge = document.getElementById('tabKlinikBadge');
  const tabTemelBadge = document.getElementById('tabTemelBadge');
  if (tabAllBadge) tabAllBadge.textContent = baseMatched.length.toLocaleString('tr-TR');
  if (tabKlinikBadge) tabKlinikBadge.textContent = klinikCnt.toLocaleString('tr-TR');
  if (tabTemelBadge) tabTemelBadge.textContent = temelCnt.toLocaleString('tr-TR');
}

// ============================================================
// RENDER FUNCTION
// ============================================================
function render() {
  updateTabBadges();
  const filtered = getFilteredData();
  if (filteredCountEl) filteredCountEl.textContent = filtered.length.toLocaleString('tr-TR');
  if (window.TercihAnalytics) window.TercihAnalytics.update(filtered);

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
    tableBody.innerHTML = `<tr><td colspan="16" style="text-align:center; padding:40px; color:var(--text-muted);">Aramanıza uygun TUS uzmanlık programı bulunamadı.</td></tr>`;
    return;
  }

  pageItems.forEach(item => {
    const isFav = favorites.some(f => f.code === item.code);
    const tr = document.createElement('tr');

    // Kadro Türü Badge
    let turBadgeClass = 'badge-uni';
    if (item.tur_tag.includes('SB-EAH') || item.tur_tag.includes('Şehir')) turBadgeClass = 'badge-vakif';
    else if (item.tur_tag.includes('Yabancı')) turBadgeClass = 'badge-aof';
    else if (item.tur_tag.includes('Askeri') || item.tur_tag.includes('Jandarma')) turBadgeClass = 'badge-uzaktan';
    else if (item.tur_tag.includes('KKTC')) turBadgeClass = 'badge-kktc';
    else if (item.tur_tag.includes('Adli Tıp')) turBadgeClass = 'badge-devlet';

    // Puan Türü Badge
    const ptBadge = item.puan_turu === 'K'
      ? `<span class="badge" style="background:rgba(56,189,248,0.18); color:#38bdf8; font-size:0.72rem; padding:2px 6px;">Klinik</span>`
      : `<span class="badge" style="background:rgba(16,185,129,0.18); color:#34d399; font-size:0.72rem; padding:2px 6px;">Temel</span>`;

    // 2026/2 Ek Kontenjan Display
    let ekDisplay = `<span style="color:var(--text-muted); font-size:0.85rem;">—</span>`;
    if ((item.ek_kont_2026_2 || 0) > 0) {
      let ekSub = '';
      if (item.ek_kont_genel > 0 && item.ek_kont_yabanci > 0) {
        ekSub = `<div style="font-size:0.68rem; color:var(--text-muted); margin-top:2px;">G:${item.ek_kont_genel} Y:${item.ek_kont_yabanci}</div>`;
      } else if (item.ek_kont_yabanci > 0) {
        ekSub = `<div style="font-size:0.68rem; color:var(--text-muted); margin-top:2px;">Yabancı</div>`;
      }
      ekDisplay = `<span class="badge" style="background:rgba(16,185,129,0.2); color:#10b981; border:1px solid rgba(16,185,129,0.45); font-size:0.78rem; padding:2px 7px; font-weight:800;">${item.ek_kont_2026_2} Ek</span>${ekSub}`;
    }

    // 2026/2 Ek Yerleşen Display
    let ekYerDisplay = `<span style="color:var(--text-muted); font-size:0.85rem;">—</span>`;
    if (item.has_ek_2026_2) {
      const ey = item.ek_yer_2026_2 || 0;
      ekYerDisplay = ey > 0
        ? `<div style="font-weight:800; color:#38bdf8; font-size:0.92rem;">${ey}</div>`
        : `<div style="font-weight:600; color:var(--text-muted); font-size:0.88rem;">0</div>`;
    }

    // 2026/2 Ek Boş Kalan Display
    let ekBosDisplay = `<span style="color:var(--text-muted); font-size:0.85rem;">—</span>`;
    if (item.has_ek_2026_2) {
      const eb = item.ek_bos_2026_2 || 0;
      if (eb > 0) {
        ekBosDisplay = `<span class="badge" style="background:rgba(239,68,68,0.16); color:#f87171; font-size:0.75rem; padding:2px 6px; font-weight:700;">${eb} Boş</span>`;
      } else {
        ekBosDisplay = `<span class="badge" style="background:rgba(16,185,129,0.16); color:#34d399; font-size:0.72rem; padding:2px 6px;">Doldu</span>`;
      }
    }

    // 2026/2 Ek Taban & Tavan Puanı Display
    let ekScoreDisplay = `<div style="color:var(--text-muted); font-size:0.85rem;">—</div>`;
    if (item.has_ek_2026_2) {
      if (item.ek_min_2026_2 && item.ek_min_2026_2 !== '--') {
        const ekTavanSub = item.ek_max_2026_2 && item.ek_max_2026_2 !== '--' && item.ek_max_2026_2 !== item.ek_min_2026_2
          ? `<div style="font-size:0.69rem; color:var(--text-muted); margin-top:2px;">Tav: ${item.ek_max_2026_2}</div>`
          : '';
        ekScoreDisplay = `<div style="font-weight:800; color:#10b981; font-size:0.92rem;">${item.ek_min_2026_2}</div>${ekTavanSub}`;
      } else {
        ekScoreDisplay = `<span class="badge" style="background:rgba(239,68,68,0.12); color:#f87171; font-size:0.7rem; padding:2px 5px;">Dolmadı (--)</span>`;
      }
    }

    // 2026/2 İlk Kontenjan (Yer / Boş kompakt) Display
    const ilkKont = item.kont_2026_2 ?? item.kont_total;
    const ilkYer = item.yer_2026_2 !== undefined && item.yer_2026_2 !== null ? item.yer_2026_2 : '—';
    const ilkBos = item.bos_2026_2 !== undefined && item.bos_2026_2 !== null ? item.bos_2026_2 : '—';
    const ilkKontDisplay = `<div style="font-weight:700; color:var(--text-primary); font-size:0.9rem;">${ilkKont}</div><div style="font-size:0.68rem; color:var(--text-muted); margin-top:2px;">Y:${ilkYer} B:${ilkBos}</div>`;

    // 2026/2 İlk Taban Puanı Display (+ Tavan subline)
    let score26_2_Display = '';
    if (item.has_2026_2 && item.min_2026_2 !== '--') {
      const ilkTavanSub = item.max_2026_2 && item.max_2026_2 !== '--' && item.max_2026_2 !== item.min_2026_2
        ? `<div style="font-size:0.69rem; color:var(--text-muted); margin-top:2px;">Tav: ${item.max_2026_2}</div>`
        : '';
      score26_2_Display = `<div style="font-weight:700; color:var(--text-secondary); font-size:0.88rem;">${item.min_2026_2}</div>${ilkTavanSub}`;
    } else if (item.has_2026_2 && item.min_2026_2 === '--') {
      score26_2_Display = `<span style="color:var(--text-muted); font-size:0.78rem;">Dolmadı (--)</span>`;
    } else {
      score26_2_Display = `<div style="color:var(--text-muted); font-size:0.85rem;">—</div>`;
    }

    // 2026/1 Taban Puanı Display
    let score26_1_Display = item.has_2026_1 && item.min_2026_1 !== '--'
      ? `<div style="font-weight:600; color:var(--text-muted); font-size:0.85rem;">${item.min_2026_1}</div>`
      : `<div style="color:var(--text-muted); font-size:0.85rem;">—</div>`;

    // Birlikte Kullanım Tag
    let protokolHtml = '';
    if (item.birlikte_univ) {
      protokolHtml = `<div style="font-size:0.74rem; color:var(--accent-primary); margin-top:2px;" title="Birlikte Kullanım Protokolü">🤝 ${item.birlikte_univ} ${item.birlikte_fac}</div>`;
    }

    // Special Condition Badges
    const condBadges = buildCondBadges(item.kosullar, item.brans);

    tr.innerHTML = `
      <td>
        <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${item.code}')" title="Tercih Listenize Ekleyin">
          ${isFav ? '★' : '☆'}
        </button>
      </td>
      <td class="code-cell">${item.code}</td>
      <td class="cell-city"><strong>${item.city}</strong></td>
      <td class="cell-univ">
        <div style="font-weight:700; color:var(--text-primary); font-size:0.88rem; line-height:1.3;">${item.kurum}</div>
        ${protokolHtml}
      </td>
      <td class="cell-prog">
        <div style="font-weight:700; color:#38bdf8; font-size:0.88rem; line-height:1.3;">${item.brans}</div>
      </td>
      <td style="text-align:center;">${ptBadge}</td>
      <td style="text-align:center;"><span class="badge ${turBadgeClass}" style="font-size:0.7rem; padding:2px 6px;">${item.tur}</span></td>
      <td style="text-align:center;">${ekDisplay}</td>
      <td style="text-align:center;">${ekYerDisplay}</td>
      <td style="text-align:center;">${ekBosDisplay}</td>
      <td style="text-align:right;">${ekScoreDisplay}</td>
      <td style="text-align:center;">${ilkKontDisplay}</td>
      <td style="text-align:right;">${score26_2_Display}</td>
      <td style="text-align:right;">${score26_1_Display}</td>
      <td style="text-align:center; white-space:nowrap;">${condBadges}</td>
      <td style="text-align:center;">
        <button class="btn-trend" onclick="showTrendModal('${item.code}')" title="Dönemsel Puan ve Branş Analizi">📈 Analiz</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

// Build Condition Badges (Bk. X)
function buildCondBadges(codesStr, progName) {
  if (!codesStr || !codesStr.trim()) return '<span style="color:var(--text-muted); font-size:0.8rem;">—</span>';
  const codes = codesStr.split(/[\s,]+/).map(c => c.trim()).filter(c => c && /^\d+$/.test(c));
  if (codes.length === 0) return '<span style="color:var(--text-muted); font-size:0.8rem;">—</span>';

  return codes.map(code => 
    `<span class="cond-badge" onclick="showCondModal('${code}', '${(progName||'').replace(/'/g, "\\'")}')" title="Bk. ${code} Açıklamasını Gör">Bk. ${code}</span>`
  ).join('');
}

// ============================================================
// MODALS MANAGEMENT
// ============================================================

// 1. Condition Modal
function showCondModal(condCode, progName) {
  const explanation = conditionsData[condCode] || 'Bu koşula ait detaylı açıklama genel ilkeler kılavuzunda yer almaktadır.';
  if (condModalTitle) condModalTitle.innerHTML = `📋 ÖSYM Özel Koşul: Bk. ${condCode}`;
  if (condModalBody) {
    condModalBody.innerHTML = `
      <div style="font-weight:700; color:var(--text-primary); margin-bottom:8px;">${progName}</div>
      <div style="background:rgba(2,132,199,0.08); border-left:3px solid #38bdf8; padding:12px 14px; border-radius:6px; line-height:1.6;">
        ${explanation}
      </div>
    `;
  }
  if (condModal) condModal.classList.add('active');
}

// 2. Trend & Historical Analysis Modal
function showTrendModal(code) {
  const item = programsData.find(p => p.code === code);
  if (!item) return;

  if (trendModalTitle) trendModalTitle.innerHTML = `📈 ${item.brans} - ${item.kurum}`;
  if (trendModalSub) trendModalSub.innerHTML = `ÖSYM Kodu: <strong>${item.code}</strong> | İl: <strong>${item.city}</strong> | Puan Türü: <strong>${item.puan_turu_tag}</strong>`;

  let trendRowsHtml = `
    <div style="background:var(--bg-primary); border-radius:12px; padding:16px; margin-bottom:16px;">
      <h4 style="color:#38bdf8; margin-bottom:12px; font-size:0.95rem;">📊 Dönemsel Yerleştirme Sonuçları, Ek Kontenjan ve Taban Puan Değişimi</h4>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(125px, 1fr)); gap:10px;">
        
        <div style="background:rgba(16,185,129,0.12); border:2px solid #10b981; border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.74rem; color:#10b981; font-weight:800;">2026/2 EK SONUÇ</div>
          <div style="font-size:1.3rem; font-weight:800; color:#10b981; margin:4px 0;">${item.has_ek_2026_2 ? (item.ek_min_2026_2 || '--') : 'Katılmadı'}</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">${item.has_ek_2026_2 ? `Ek: ${item.ek_kont_2026_2} | Yer: ${item.ek_yer_2026_2 ?? 0} | Boş: ${item.ek_bos_2026_2 ?? 0}` : 'Ek kontenjan açılmadı'}</div>
          ${item.has_ek_2026_2 && item.ek_max_2026_2 && item.ek_max_2026_2 !== '--' ? `<div style="font-size:0.72rem; color:var(--text-muted); margin-top:2px;">Ek Tavan: ${item.ek_max_2026_2}</div>` : ''}
        </div>

        <div style="background:var(--bg-card); border:1.5px solid #38bdf8; border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.75rem; color:#38bdf8; font-weight:800;">2026/2 İLK SONUÇ</div>
          <div style="font-size:1.3rem; font-weight:800; color:#10b981; margin:4px 0;">${item.min_2026_2}</div>
          <div style="font-size:0.75rem; color:var(--text-secondary);">Kont: ${item.kont_2026_2 ?? item.kont_total} | Yer: ${item.yer_2026_2 ?? 0} | Boş: ${item.bos_2026_2 ?? 0}</div>
          ${item.max_2026_2 !== '--' ? `<div style="font-size:0.72rem; color:var(--text-muted); margin-top:2px;">Tavan: ${item.max_2026_2}</div>` : ''}
        </div>

        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">2026 1. Dönem</div>
          <div style="font-size:1.3rem; font-weight:800; color:#38bdf8; margin:4px 0;">${item.min_2026_1}</div>
          <div style="font-size:0.75rem; color:var(--text-secondary);">${item.has_2026_1 ? `Yerleşen: ${item.yer_2026_1}/${item.kont_2026_1}` : 'Veri Yok'}</div>
          ${item.max_2026_1 && item.max_2026_1 !== '--' ? `<div style="font-size:0.72rem; color:var(--text-muted); margin-top:2px;">Tavan: ${item.max_2026_1}</div>` : ''}
        </div>

        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">2025 2. Dönem</div>
          <div style="font-size:1.3rem; font-weight:800; color:#a78bfa; margin:4px 0;">${item.min_2025_2}</div>
          <div style="font-size:0.75rem; color:var(--text-secondary);">${item.has_2025_2 ? `Yerleşen: ${item.yer_2025_2}/${item.kont_2025_2}` : 'Veri Yok'}</div>
        </div>

        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">2025 1. Dönem</div>
          <div style="font-size:1.3rem; font-weight:800; color:#fbbf24; margin:4px 0;">${item.min_2025_1}</div>
          <div style="font-size:0.75rem; color:var(--text-secondary);">${item.has_2025_1 ? `Yerleşen: ${item.yer_2025_1}/${item.kont_2025_1}` : 'Veri Yok'}</div>
        </div>

      </div>
    </div>
  `;

  // Department / Specialty Benchmark comparison (2026/2 branch average)
  const avg = item.branch_avg_26_2 || item.branch_avg_26_1;
  const avgLabel = item.branch_avg_26_2 ? '2026/2' : '2026/1';
  if (avg) {
    const scoreToCompare = item.min_2026_2_val || item.min_2026_1_val;
    const diff = scoreToCompare ? (scoreToCompare - avg).toFixed(2) : null;
    const diffText = diff !== null
      ? (diff >= 0 ? `+${diff} Puan (Branş Ortalamasının Üstünde)` : `${diff} Puan (Branş Ortalamasının Altında)`)
      : 'Eşleşme Yok';
    const diffColor = diff !== null ? (diff >= 0 ? '#10b981' : '#f87171') : 'var(--text-muted)';

    trendRowsHtml += `
      <div style="background:rgba(2,132,199,0.06); border:1px solid rgba(2,132,199,0.25); border-radius:10px; padding:14px; margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <div style="font-size:0.82rem; color:var(--text-secondary);">Türkiye Geneli <strong>${item.brans}</strong> Ortalaması (${avgLabel}):</div>
            <div style="font-size:1.2rem; font-weight:800; color:#38bdf8;">${avg} Puan</div>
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
// FAVORITES MANAGEMENT
// ============================================================
function toggleFav(code) {
  const item = programsData.find(p => p.code === code);
  if (!item) return;

  const idx = favorites.findIndex(f => f.code === code);
  if (idx >= 0) favorites.splice(idx, 1);
  else favorites.push(item);

  localStorage.setItem('tus_favs_2026', JSON.stringify(favorites));
  updateFavBadge();
  render();
  if (listModal && listModal.classList.contains('active')) renderFavModal();
}

function updateFavBadge() {
  const count = favorites.length;
  if (favCountBadge) favCountBadge.textContent = count;
  if (favCountBadgeBottom) favCountBadgeBottom.textContent = count;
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
    favTableBody.innerHTML = `<tr><td colspan="12" style="text-align:center; padding:30px; color:var(--text-muted);">Henüz listenize program eklemediniz. Yıldız butonuna basarak ekleyebilirsiniz.</td></tr>`;
    return;
  }

  favorites.forEach((item, idx) => {
    // Sync latest item from programsData in case localStorage had older schema
    const liveItem = programsData.find(p => p.code === item.code) || item;
    const ekVal = liveItem.ek_kont_2026_2 || 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight:700; color:#38bdf8;">${idx + 1}</td>
      <td class="code-cell">${liveItem.code}</td>
      <td><strong>${liveItem.kurum}</strong></td>
      <td style="color:#38bdf8; font-weight:700;">${liveItem.brans}</td>
      <td>${liveItem.city}</td>
      <td style="text-align:center;">${liveItem.puan_turu}</td>
      <td style="text-align:center;">${ekVal > 0 ? `<span style="color:#10b981; font-weight:800;">${ekVal} Ek</span>` : '—'}</td>
      <td style="text-align:center; font-weight:700; color:#38bdf8;">${liveItem.has_ek_2026_2 ? (liveItem.ek_yer_2026_2 ?? 0) : '—'}</td>
      <td style="text-align:center;">${liveItem.has_ek_2026_2 ? ((liveItem.ek_bos_2026_2 || 0) > 0 ? `<span style="color:#f87171; font-weight:700;">${liveItem.ek_bos_2026_2}</span>` : '0') : '—'}</td>
      <td style="text-align:right; font-weight:700; color:#10b981;">${liveItem.ek_min_2026_2 && liveItem.ek_min_2026_2 !== '--' ? liveItem.ek_min_2026_2 : '—'}</td>
      <td style="text-align:right; color:var(--text-secondary);">${liveItem.min_2026_2 !== '--' ? liveItem.min_2026_2 : '—'}</td>
      <td><button class="btn" style="color:#f87171; padding:4px 8px;" onclick="toggleFav('${liveItem.code}')">✕</button></td>
    `;
    favTableBody.appendChild(tr);
  });
}

function clearFavs() {
  if (confirm('Tercih listenizdeki tüm uzmanlık programları silinecek. Emin misiniz?')) {
    favorites = [];
    localStorage.removeItem('tus_favs_2026');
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
      const item = programsData.find(p => p.code === fav.code) || fav;
      return {
        'Sıra': idx + 1,
        'ÖSYM Kodu': item.code,
        'İl': item.city,
        'Kurum / Hastane': item.kurum,
        'Birlikte Kullanım Fakültesi': [item.birlikte_univ, item.birlikte_fac].filter(Boolean).join(' '),
        'Uzmanlık Branşı': item.brans,
        'Puan Türü': item.puan_turu_tag,
        'Kadro Türü': item.tur_tag,
        '2026/2 Ek Kontenjan': item.ek_kont_2026_2 ?? 0,
        '2026/2 Ek Yerleşen': item.ek_yer_2026_2 ?? 0,
        '2026/2 Ek Boş Kalan': item.ek_bos_2026_2 ?? 0,
        '2026/2 Ek Taban Puanı': item.ek_min_2026_2 ?? '--',
        '2026/2 Ek Tavan Puanı': item.ek_max_2026_2 ?? '--',
        '2026/2 İlk Kontenjan': item.kont_2026_2 ?? item.kont_total,
        '2026/2 İlk Yerleşen': item.yer_2026_2 ?? 0,
        '2026/2 İlk Boş Kontenjan': item.bos_2026_2 ?? 0,
        '2026/2 İlk Taban Puanı': item.min_2026_2,
        '2026/2 İlk Tavan Puanı': item.max_2026_2,
        '2026 1. Dönem Taban Puanı': item.min_2026_1,
        '2025 2. Dönem Taban Puanı': item.min_2025_2,
        '2025 1. Dönem Taban Puanı': item.min_2025_1,
        'Özel Koşul Açıklamaları': item.kosullar ? item.kosullar.split(',').map(c => `Bk. ${c.trim()}: ${conditionsData[c.trim()] || ''}`).join(' | ') : ''
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    worksheet['!cols'] = [
      { wch: 6 }, { wch: 12 }, { wch: 14 }, { wch: 38 }, { wch: 32 },
      { wch: 28 }, { wch: 16 }, { wch: 24 }, { wch: 12 }, { wch: 12 }, { wch: 12 },
      { wch: 16 }, { wch: 16 }, { wch: 12 }, { wch: 12 }, { wch: 12 },
      { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 40 }
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'TUS 2026-2 Ek Sonuç');
    const fileName = `TUS_2026_2_Donem_Ek_Yerlestirme_Sonuclari_${new Date().toISOString().slice(0,10)}.xlsx`;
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

    // Başlık
    doc.setFillColor(16, 185, 129);
    doc.rect(0, 0, 297, 20, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('2026 TUS 2. DONEM EK YERLESTIRME SONUCLARI VE LISTEM', 14, 13);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`tercihrobutu.github.io  |  ${new Date().toLocaleDateString('tr-TR')}  |  Toplam: ${favorites.length} Uzmanlık Kadrosu`, 155, 13);

    // ASCII normalizer for jsPDF default fonts
    const toAscii = s => String(s || '')
      .replace(/Ğ/g,'G').replace(/ğ/g,'g')
      .replace(/Ü/g,'U').replace(/ü/g,'u')
      .replace(/Ş/g,'S').replace(/ş/g,'s')
      .replace(/İ/g,'I').replace(/ı/g,'i')
      .replace(/Ö/g,'O').replace(/ö/g,'o')
      .replace(/Ç/g,'C').replace(/ç/g,'c');

    const tableData = favorites.map((fav, idx) => {
      const item = programsData.find(p => p.code === fav.code) || fav;
      return [
        idx + 1,
        item.code,
        toAscii(item.city),
        toAscii(item.kurum),
        toAscii(item.brans),
        item.puan_turu,
        String(item.ek_kont_2026_2 ?? 0),
        item.has_ek_2026_2 ? String(item.ek_yer_2026_2 ?? 0) : '-',
        item.has_ek_2026_2 ? String(item.ek_bos_2026_2 ?? 0) : '-',
        item.ek_min_2026_2 && item.ek_min_2026_2 !== '--' ? item.ek_min_2026_2 : '-',
        item.ek_max_2026_2 && item.ek_max_2026_2 !== '--' ? item.ek_max_2026_2 : '-',
        item.min_2026_2 !== '--' ? item.min_2026_2 : '-'
      ];
    });

    doc.autoTable({
      startY: 24,
      head: [['#', 'OSYM Kodu', 'Il', 'Kurum / Hastane', 'Uzmanlik Bransi', 'Puan', 'Ek Kont.', 'Ek Yer.', 'Ek Bos', 'Ek Taban', 'Ek Tavan', 'Ilk Taban']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [2, 132, 199],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
        halign: 'center'
      },
      bodyStyles: {
        fontSize: 7.5,
        cellPadding: 2.5
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center', fontStyle: 'bold', textColor: [2, 132, 199] },
        1: { cellWidth: 21, fontStyle: 'bold' },
        2: { cellWidth: 19 },
        3: { cellWidth: 74 },
        4: { cellWidth: 46, fontStyle: 'bold' },
        5: { cellWidth: 12, halign: 'center' },
        6: { cellWidth: 16, halign: 'center', fontStyle: 'bold', textColor: [16, 185, 129] },
        7: { cellWidth: 14, halign: 'center', fontStyle: 'bold', textColor: [2, 132, 199] },
        8: { cellWidth: 14, halign: 'center', fontStyle: 'bold', textColor: [239, 68, 68] },
        9: { cellWidth: 22, halign: 'right', fontStyle: 'bold', textColor: [16, 185, 129] },
        10: { cellWidth: 21, halign: 'right' },
        11: { cellWidth: 21, halign: 'right' }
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

    doc.save('TUS_2026_2_Donem_Ek_Yerlestirme_Sonuclari.pdf');
  } catch (err) {
    console.error('PDF export error:', err);
    alert('PDF oluşturulurken bir hata oluştu: ' + err.message);
  }
}

// ============================================================
// SHARE & COPY FUNCTIONS
// ============================================================
function shareSiteWhatsApp() {
  const text = `🩺 2026 TUS 2. Dönem Ek Yerleştirme Sonuçları ve Taban Puanları Açıklandı: 774 kadroda 1.416 ek kontenjana 467 yerleşen hekim (%33.0 doluluk), 949 boş kontenjan ve oluşan tüm resmi ek taban/tavan puanlar ışık hızında ve reklamsız burada:\n\n👉 https://tercihrobutu.github.io/tus.html`;
  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

function copySiteLink() {
  const url = 'https://tercihrobutu.github.io/tus.html';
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

  let text = `🩺 2026 TUS 2. Dönem Ek Yerleştirme Listem (${favorites.length} Program):\n\n`;
  favorites.forEach((fav, i) => {
    const item = programsData.find(p => p.code === fav.code) || fav;
    const ekInfo = (item.ek_kont_2026_2 || 0) > 0 ? `[Ek: ${item.ek_yer_2026_2 ?? 0}/${item.ek_kont_2026_2}]` : '';
    const ekScore = item.ek_min_2026_2 && item.ek_min_2026_2 !== '--'
      ? `(Ek Taban: ${item.ek_min_2026_2})`
      : (item.min_2026_2 && item.min_2026_2 !== '--' ? `(İlk Taban: ${item.min_2026_2})` : '');
    text += `${i + 1}. ${item.code} - ${item.kurum} | ${item.brans} [${item.city}] ${ekInfo} ${ekScore}\n`;
  });
  text += `\n🔗 TUS Ek Sonuç Robotu: https://tercihrobutu.github.io/tus.html`;

  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

// ============================================================
// LIVE ANALYTICS PANEL (analytics-panel.js)
// ============================================================
function initTusAnalytics() {
  if (!window.TercihAnalytics) return;
  const h = window.TercihAnalytics.helpers;
  const isEkMode = () => selectedKontType.startsWith('ek_');
  const getMinScore = (r) => isEkMode() ? h.parseScore(r.ek_min_2026_2_val) : h.parseScore(r.min_2026_2_val);
  const getMaxScore = (r) => isEkMode() ? h.parseScore(r.ek_max_2026_2_val) : h.parseScore(r.max_2026_2_val);
  const getKont = (r) => isEkMode() ? (r.ek_kont_2026_2 || 0) : (r.kont_2026_2 ?? r.kont_total ?? 0);
  const getYer = (r) => isEkMode() ? (r.ek_yer_2026_2 || 0) : (r.yer_2026_2 || 0);
  const getBos = (r) => isEkMode() ? (r.ek_bos_2026_2 || 0) : (r.bos_2026_2 || 0);

  window.TercihAnalytics.init({
    examKey: 'tus',
    title: '2026-TUS 2. Dönem Canlı Puan & Kontenjan Analizi',
    subtitle: 'Aktif filtrelere göre gerçek zamanlı güncellenir.',
    buttonAnchor: '#filteredCount',
    panelAnchor: '.table-wrap',
    getRows: () => getFilteredData(),
    kpis: (rows) => {
      const ekMode = isEkMode();
      const modeTag = ekMode ? 'Ek Yerleştirme' : 'İlk Yerleştirme';
      let minRow = null, minVal = Infinity;
      let maxRow = null, maxVal = -Infinity;
      let sum = 0, cnt = 0;
      let totalKont = 0, totalYer = 0, totalBos = 0;

      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const s = getMinScore(r);
        if (s !== null && s > 0) {
          sum += s;
          cnt++;
          if (s < minVal) { minVal = s; minRow = r; }
        }
        const m = getMaxScore(r);
        if (m !== null && m > maxVal) {
          maxVal = m;
          maxRow = r;
        }
        totalKont += getKont(r);
        totalYer += getYer(r);
        totalBos += getBos(r);
      }

      const avg = cnt > 0 ? sum / cnt : null;
      const pct = totalKont > 0 ? ((totalYer / totalKont) * 100).toFixed(1).replace('.', ',') : '0,0';

      return [
        {
          label: 'En Düşük Taban (2026/2)',
          value: minRow ? h.fmtScore(minVal) : '—',
          sub: minRow ? `${modeTag} • ${h.shortLabel(minRow.brans + ' - ' + minRow.city, 30)}` : 'Puan oluşan kadro yok',
          color: '#10b981'
        },
        {
          label: 'Ortalama Taban (2026/2)',
          value: avg !== null ? h.fmtScore(avg) : '—',
          sub: `${modeTag} • ${h.fmtNum(cnt)} puanlı kadro`,
          color: '#38bdf8'
        },
        {
          label: 'En Yüksek Tavan (2026/2)',
          value: maxRow ? h.fmtScore(maxVal) : '—',
          sub: maxRow ? `${modeTag} • ${h.shortLabel(maxRow.brans + ' - ' + maxRow.city, 30)}` : 'Puan oluşan kadro yok',
          color: '#a78bfa'
        },
        {
          label: 'Doluluk / Yerleşen',
          value: `${h.fmtNum(totalYer)} / ${h.fmtNum(totalKont)}`,
          sub: `${modeTag} • %${pct} dolu • ${h.fmtNum(totalBos)} boş`,
          color: totalBos > 0 ? '#f59e0b' : '#10b981'
        }
      ];
    },
    charts: [
      {
        title: 'En Yüksek Ort. Taban Puanlı 10 Uzmanlık Dalı',
        getData: (rows) => {
          const items = h.groupAvg(rows, r => r.brans, r => getMinScore(r), 10, 1, true);
          return {
            labels: items.map(x => h.shortLabel(x[0], 26)),
            fullLabels: items.map(x => `${x[0]} (${x[2]} kadro)`),
            datasets: [{
              label: isEkMode() ? 'Ort. Ek Taban Puanı' : 'Ort. İlk Taban Puanı',
              data: items.map(x => Number(x[1].toFixed(2))),
              backgroundColor: 'rgba(16, 185, 129, 0.8)',
              borderColor: '#10b981',
              borderWidth: 1,
              borderRadius: 6
            }],
            formatValue: (v) => h.fmtScore(v)
          };
        }
      },
      {
        title: 'En Çok Kontenjan Veren 10 Kurum / Hastane',
        getData: (rows) => {
          const items = h.topN(rows, r => r.kurum, r => getKont(r), 10).filter(x => x[1] > 0);
          return {
            labels: items.map(x => h.shortLabel(x[0], 26)),
            fullLabels: items.map(x => x[0]),
            datasets: [{
              label: isEkMode() ? 'Ek Kontenjan' : 'İlk Kontenjan',
              data: items.map(x => x[1]),
              backgroundColor: 'rgba(56, 189, 248, 0.8)',
              borderColor: '#38bdf8',
              borderWidth: 1,
              borderRadius: 6
            }],
            formatValue: (v) => `${h.fmtNum(v)} Kontenjan`
          };
        }
      },
      {
        title: 'En Çok Kontenjan Veren 10 İl',
        getData: (rows) => {
          const items = h.topN(rows, r => r.city, r => getKont(r), 10).filter(x => x[1] > 0);
          return {
            labels: items.map(x => h.shortLabel(x[0], 22)),
            fullLabels: items.map(x => x[0]),
            datasets: [{
              label: isEkMode() ? 'Ek Kontenjan' : 'İlk Kontenjan',
              data: items.map(x => x[1]),
              backgroundColor: 'rgba(167, 139, 250, 0.8)',
              borderColor: '#a78bfa',
              borderWidth: 1,
              borderRadius: 6
            }],
            formatValue: (v) => `${h.fmtNum(v)} Kontenjan`
          };
        }
      },
      {
        title: '2026/2 Doluluk Dağılımı (Yerleşen / Boş)',
        type: 'doughnut',
        getData: (rows) => {
          const placed = rows.reduce((acc, r) => acc + getYer(r), 0);
          const empty = rows.reduce((acc, r) => acc + getBos(r), 0);
          if (placed === 0 && empty === 0) return { labels: [], datasets: [] };
          return {
            labels: ['Yerleşen', 'Boş Kalan'],
            fullLabels: [
              isEkMode() ? '2026/2 Ek Yerleşen' : '2026/2 İlk Yerleşen',
              isEkMode() ? '2026/2 Ek Sonrası Boş' : '2026/2 İlk Sonrası Boş'
            ],
            datasets: [{
              data: [placed, empty],
              backgroundColor: ['rgba(16, 185, 129, 0.85)', 'rgba(239, 68, 68, 0.8)'],
              borderColor: ['#10b981', '#ef4444'],
              borderWidth: 1
            }],
            formatValue: (v) => {
              const tot = placed + empty;
              const p = tot > 0 ? ((v / tot) * 100).toFixed(1).replace('.', ',') : '0,0';
              return `${h.fmtNum(v)} (%${p})`;
            }
          };
        }
      }
    ]
  });
}

