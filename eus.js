// ============================================================
// 2026 EUS Tercih Robotu Engine (Client-Side Jamstack)
// ============================================================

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

const programsData = window.DATA_EUS_PROGRAMS || [];
const historyOnlyData = window.DATA_EUS_HISTORY_ONLY || [];

let selectedTur = '';
let selectedCity = '';
let searchQuery = '';
let sortBy = 'score_26_desc';
let favorites = JSON.parse(localStorage.getItem('eus_favs_2026') || '[]');

const searchInput = document.getElementById('searchInput');
const filterTur = document.getElementById('filterTur');
const filterCity = document.getElementById('filterCity');
const sortBySelect = document.getElementById('sortBy');
const btnResetFilters = document.getElementById('btnResetFilters');
const filteredCountEl = document.getElementById('filteredCount');
const tableBody = document.getElementById('tableBody');
const historyOnlyBox = document.getElementById('historyOnlyBox');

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

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  populateCityFilter();
  updateFavBadge();
  setupEventListeners();
  checkURLParams();
  initAnalytics();
  render();
  renderHistoryOnlyBox();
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

function populateCityFilter() {
  if (!filterCity) return;
  const cities = [...new Set(programsData.map(p => p.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'));
  filterCity.innerHTML = `<option value="">Tüm Şehirler (${cities.length} İl)</option>`;
  cities.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    filterCity.appendChild(opt);
  });
}

function checkURLParams() {
  const urlParams = new URLSearchParams(window.location.search);
  const q = urlParams.get('q');
  const tur = urlParams.get('tur');
  const sehir = urlParams.get('sehir');

  if (q && searchInput) {
    searchInput.value = q;
    searchQuery = turkishNormalize(q);
  }
  if (tur && filterTur) {
    filterTur.value = tur;
    selectedTur = tur;
  }
  if (sehir && filterCity) {
    for (const opt of filterCity.options) {
      if (turkishNormalize(opt.value) === turkishNormalize(sehir)) {
        filterCity.value = opt.value;
        selectedCity = opt.value;
        break;
      }
    }
  }
}

function setupEventListeners() {
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = turkishNormalize(e.target.value);
      render();
    });
  }
  if (filterTur) {
    filterTur.addEventListener('change', (e) => {
      selectedTur = e.target.value;
      render();
    });
  }
  if (filterCity) {
    filterCity.addEventListener('change', (e) => {
      selectedCity = e.target.value;
      render();
    });
  }
  if (sortBySelect) {
    sortBySelect.addEventListener('change', (e) => {
      sortBy = e.target.value;
      render();
    });
  }
  if (btnResetFilters) {
    btnResetFilters.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      selectedTur = '';
      if (filterTur) filterTur.value = '';
      selectedCity = '';
      if (filterCity) filterCity.value = '';
      sortBy = 'score_26_desc';
      if (sortBySelect) sortBySelect.value = 'score_26_desc';
      render();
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

function getFilteredData() {
  let filtered = programsData.filter(item => {
    if (selectedTur && item.tur !== selectedTur) return false;
    if (selectedCity && item.city !== selectedCity) return false;
    if (searchQuery) {
      const fullText = turkishNormalize(item.kurum + ' ' + item.brans + ' ' + item.city + ' ' + item.tur + ' ' + (item.code_2026 || ''));
      if (!fullText.includes(searchQuery)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sortBy === 'score_26_desc') return (b.min_2026_val || 0) - (a.min_2026_val || 0);
    if (sortBy === 'score_26_asc') return (a.min_2026_val ?? 999) - (b.min_2026_val ?? 999);
    if (sortBy === 'score_25_desc') return (b.min_2025_val || 0) - (a.min_2025_val || 0);
    if (sortBy === 'score_25_asc') return (a.min_2025_val ?? 999) - (b.min_2025_val ?? 999);
    if (sortBy === 'kont_26_desc') return (b.kont_2026 || 0) - (a.kont_2026 || 0);
    if (sortBy === 'score_24_desc') return (b.min_2024_val || 0) - (a.min_2024_val || 0);
    if (sortBy === 'score_23_desc') return (b.min_2023_val || 0) - (a.min_2023_val || 0);
    if (sortBy === 'kurum_asc') return a.kurum.localeCompare(b.kurum, 'tr');
    return 0;
  });

  return filtered;
}

function formatYearCell(hasData, minStr, maxStr, kont, yer, color) {
  if (!hasData || minStr === '--') {
    return `<div style="color:var(--text-muted); font-size:0.82rem;">Kont. Açılmadı</div>`;
  }
  const tavanSub = maxStr && maxStr !== '--' && maxStr !== minStr
    ? `<div style="font-size:0.69rem; color:var(--text-muted); margin-top:2px;">Tav: ${maxStr} (${yer}/${kont})</div>`
    : `<div style="font-size:0.69rem; color:var(--text-muted); margin-top:2px;">Yer: ${yer}/${kont}</div>`;
  return `<div style="font-weight:800; color:${color}; font-size:0.92rem;">${minStr}</div>${tavanSub}`;
}

function render() {
  const filtered = getFilteredData();
  if (filteredCountEl) filteredCountEl.textContent = filtered.length.toLocaleString('tr-TR');
  if (window.TercihAnalytics) window.TercihAnalytics.update(filtered);

  if (!tableBody) return;
  tableBody.innerHTML = '';

  if (filtered.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="11" style="text-align:center; padding:40px; color:var(--text-muted);">Aramanıza uygun EUS programı bulunamadı.</td></tr>`;
    return;
  }

  filtered.forEach(item => {
    const isFav = favorites.some(f => f.id === item.id);
    const tr = document.createElement('tr');
    const turBadge = item.tur === 'Vakıf'
      ? `<span class="badge badge-vakif" style="font-size:0.72rem; padding:2px 7px;">Vakıf</span>`
      : `<span class="badge badge-devlet" style="font-size:0.72rem; padding:2px 7px;">Devlet</span>`;

    tr.innerHTML = `
      <td>
        <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${item.id}')" title="Tercih Listenize Ekleyin">
          ${isFav ? '★' : '☆'}
        </button>
      </td>
      <td class="cell-city"><strong>${item.city}</strong></td>
      <td class="cell-univ">
        <div style="font-weight:700; color:var(--text-primary); font-size:0.9rem;">${item.kurum}</div>
        ${item.code_2026 ? `<div style="font-size:0.72rem; color:var(--text-muted); margin-top:2px;">2026 Kodu: ${item.code_2026}</div>` : (item.ref_code_2025 ? `<div style="font-size:0.72rem; color:var(--text-muted); margin-top:2px;">2025 Kodu: ${item.ref_code_2025}</div>` : '')}
      </td>
      <td class="cell-prog">
        <div style="font-weight:700; color:#a78bfa; font-size:0.9rem;">${item.brans}</div>
      </td>
      <td style="text-align:center;">${turBadge}</td>
      <td style="text-align:center;">
        <span class="badge" style="background:rgba(139,92,246,0.2); color:#a78bfa; border:1px solid rgba(139,92,246,0.45); font-size:0.86rem; padding:3px 10px; font-weight:800;">${item.kont_2026}</span>
        ${item.has_2026 ? `<div style="font-size:0.68rem; color:#10b981; margin-top:3px;">Y:${item.yer_2026}/${item.kont_2026} Doldu</div>` : ''}
      </td>
      <td style="text-align:right;">${formatYearCell(item.has_2026, item.min_2026, item.max_2026, item.kont_2026, item.yer_2026, '#10b981')}</td>
      <td style="text-align:right;">${formatYearCell(item.has_2025, item.min_2025, item.max_2025, item.kont_2025, item.yer_2025, '#38bdf8')}</td>
      <td style="text-align:right;">${formatYearCell(item.has_2024, item.min_2024, item.max_2024, item.kont_2024, item.yer_2024, 'var(--text-secondary)')}</td>
      <td style="text-align:right;">${formatYearCell(item.has_2023, item.min_2023, item.max_2023, item.kont_2023, item.yer_2023, '#fbbf24')}</td>
      <td style="text-align:center;">
        <button class="btn-trend" onclick="showTrendModal('${item.id}')" title="Yıllara Göre Değişim Analizi">📈 Analiz</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function renderHistoryOnlyBox() {
  if (!historyOnlyBox || !historyOnlyData.length) return;
  const rowsHtml = historyOnlyData.map(h => `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:10px 14px; background:var(--bg-primary); border-radius:10px; border:1px solid var(--border-color);">
      <div>
        <strong style="color:var(--text-primary); font-size:0.9rem;">${h.prog_name}</strong>
        <div style="font-size:0.78rem; color:var(--text-muted);">2026-EUS Kontenjan Tablosunda yer almamaktadır (önceki dönemlerde alım yapmıştır).</div>
      </div>
      <div style="display:flex; gap:16px; font-size:0.84rem; flex-wrap:wrap;">
        <span><strong>2025:</strong> <span style="color:#10b981; font-weight:700;">${h.min_2025}</span>${h.kont_2025 ? ` (${h.kont_2025} Kont.)` : ''}</span>
        <span><strong>2024:</strong> <span style="color:var(--text-muted);">${h.min_2024}</span></span>
        <span><strong>2023:</strong> <span style="color:#fbbf24; font-weight:700;">${h.min_2023}</span>${h.kont_2023 ? ` (${h.kont_2023} Kont.)` : ''}</span>
      </div>
    </div>
  `).join('');

  historyOnlyBox.innerHTML = `
    <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:14px; padding:16px 20px;">
      <div style="font-size:0.86rem; font-weight:700; color:var(--text-secondary); margin-bottom:10px;">📚 2026 Kılavuzunda Kontenjan Açılmayan Önceki Dönem EUS Programları</div>
      ${rowsHtml}
    </div>
  `;
}

function showTrendModal(id) {
  const item = programsData.find(p => p.id === id);
  if (!item) return;

  if (trendModalTitle) trendModalTitle.innerHTML = `📈 ${item.kurum}`;
  if (trendModalSub) trendModalSub.innerHTML = `ÖSYM Kodu: <strong>${item.code_2026 || '—'}</strong> | İl: <strong>${item.city}</strong> | Uzmanlık Alanı: <strong>${item.brans}</strong>`;

  const trendHtml = `
    <div style="background:var(--bg-primary); border-radius:12px; padding:16px; margin-bottom:16px;">
      <h4 style="color:#a78bfa; margin-bottom:12px; font-size:0.95rem;">📊 2023–2026 Yılları Kontenjan ve Taban/Tavan Puan Değişimi</h4>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:10px;">
        <div style="background:rgba(16,185,129,0.12); border:2px solid #10b981; border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.75rem; color:#10b981; font-weight:800;">2026 SONUÇ</div>
          <div style="font-size:1.3rem; font-weight:800; color:#10b981; margin:4px 0;">${item.min_2026 || '--'}</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">Yerleşen: ${item.yer_2026 ?? 0}/${item.kont_2026} (Doldu)</div>
          ${item.max_2026 && item.max_2026 !== '--' ? `<div style="font-size:0.71rem; color:var(--text-muted); margin-top:2px;">Tavan: ${item.max_2026}</div>` : ''}
        </div>
        <div style="background:var(--bg-card); border:1.5px solid #38bdf8; border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.75rem; color:#38bdf8; font-weight:800;">2025 EUS</div>
          <div style="font-size:1.25rem; font-weight:800; color:#38bdf8; margin:4px 0;">${item.min_2025}</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">${item.has_2025 ? `Yerleşen: ${item.yer_2025}/${item.kont_2025}` : 'Kontenjan Yok'}</div>
          ${item.max_2025 && item.max_2025 !== '--' ? `<div style="font-size:0.71rem; color:var(--text-muted); margin-top:2px;">Tavan: ${item.max_2025}</div>` : ''}
        </div>
        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.75rem; color:var(--text-secondary); font-weight:800;">2024 EUS</div>
          <div style="font-size:1.25rem; font-weight:800; color:var(--text-primary); margin:4px 0;">${item.min_2024}</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">${item.has_2024 ? `Yerleşen: ${item.yer_2024}/${item.kont_2024}` : 'Kontenjan Yok'}</div>
          ${item.max_2024 && item.max_2024 !== '--' ? `<div style="font-size:0.71rem; color:var(--text-muted); margin-top:2px;">Tavan: ${item.max_2024}</div>` : ''}
        </div>
        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:12px; text-align:center;">
          <div style="font-size:0.75rem; color:#fbbf24; font-weight:800;">2023 EUS</div>
          <div style="font-size:1.25rem; font-weight:800; color:#fbbf24; margin:4px 0;">${item.min_2023}</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">${item.has_2023 ? `Yerleşen: ${item.yer_2023}/${item.kont_2023}` : 'Kontenjan Yok'}</div>
          ${item.max_2023 && item.max_2023 !== '--' ? `<div style="font-size:0.71rem; color:var(--text-muted); margin-top:2px;">Tavan: ${item.max_2023}</div>` : ''}
        </div>
      </div>
    </div>
    <div style="background:rgba(139,92,246,0.08); border:1px solid rgba(139,92,246,0.25); border-radius:10px; padding:14px; font-size:0.86rem; color:var(--text-secondary);">
      <strong>Türkiye Geneli Klinik Eczacılık Taban Ortalamaları:</strong>
      2026: <strong style="color:#10b981;">${item.avg_2026 ?? '70.58'}</strong> |
      2025: <strong style="color:#38bdf8;">${item.avg_2025}</strong> |
      2024: <strong style="color:var(--text-primary);">${item.avg_2024}</strong> |
      2023: <strong style="color:#fbbf24;">${item.avg_2023}</strong>
    </div>
  `;

  if (trendContent) trendContent.innerHTML = trendHtml;
  if (trendModal) trendModal.classList.add('active');
}

function toggleFav(id) {
  const item = programsData.find(p => p.id === id);
  if (!item) return;

  const idx = favorites.findIndex(f => f.id === id);
  if (idx >= 0) favorites.splice(idx, 1);
  else favorites.push(item);

  localStorage.setItem('eus_favs_2026', JSON.stringify(favorites));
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
    favTableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:30px; color:var(--text-muted);">Henüz listenize program eklemediniz. Yıldız butonuna basarak ekleyebilirsiniz.</td></tr>`;
    return;
  }

  favorites.forEach((fav, idx) => {
    const item = programsData.find(p => p.id === fav.id) || fav;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight:700; color:#a78bfa;">${idx + 1}</td>
      <td>${item.city}</td>
      <td><strong>${item.kurum}</strong></td>
      <td style="color:#a78bfa; font-weight:700;">${item.brans}</td>
      <td style="text-align:center; font-weight:800; color:#a78bfa;">${item.kont_2026}</td>
      <td style="text-align:right; font-weight:700; color:#10b981;">${item.min_2026 || '—'}</td>
      <td style="text-align:right; color:#38bdf8;">${item.min_2025}</td>
      <td style="text-align:right;">${item.min_2024}</td>
      <td><button class="btn" style="color:#f87171; padding:4px 8px;" onclick="toggleFav('${item.id}')">✕</button></td>
    `;
    favTableBody.appendChild(tr);
  });
}

function clearFavs() {
  if (confirm('Tercih listenizdeki tüm EUS programları silinecek. Emin misiniz?')) {
    favorites = [];
    localStorage.removeItem('eus_favs_2026');
    updateFavBadge();
    renderFavModal();
    render();
  }
}

function exportFavsXLSX() {
  if (favorites.length === 0) return alert('Listeniz boş!');
  try {
    const data = favorites.map((fav, idx) => {
      const item = programsData.find(p => p.id === fav.id) || fav;
      return {
        'Sıra': idx + 1,
        '2026 ÖSYM Kodu': item.code_2026 || '',
        'İl': item.city,
        'Üniversite / Fakülte': item.kurum,
        'Uzmanlık Alanı': item.brans,
        'Tür': item.tur,
        '2026 Kontenjan': item.kont_2026,
        '2026 Yerleşen': item.yer_2026 ?? '-',
        '2026 Taban Puanı': item.min_2026 || '--',
        '2026 Tavan Puanı': item.max_2026 || '--',
        '2025 Taban Puanı': item.min_2025,
        '2024 Taban Puanı': item.min_2024,
        '2023 Taban Puanı': item.min_2023
      };
    });
    const worksheet = XLSX.utils.json_to_sheet(data);
    worksheet['!cols'] = [
      { wch: 6 }, { wch: 14 }, { wch: 14 }, { wch: 42 }, { wch: 20 }, { wch: 10 },
      { wch: 14 }, { wch: 14 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'EUS 2026 Tercih');
    XLSX.writeFile(workbook, `EUS_2026_Tercih_Listem_${new Date().toISOString().slice(0,10)}.xlsx`);
  } catch (err) {
    alert('Excel dosyası oluşturulurken bir hata oluştu: ' + err.message);
  }
}

function exportFavsPDF() {
  if (favorites.length === 0) return alert('Listeniz boş!');
  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setFillColor(124, 58, 237);
    doc.rect(0, 0, 297, 20, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('2026 EUS TERCIH LISTEM', 14, 13);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`tercihrobutu.github.io  |  ${new Date().toLocaleDateString('tr-TR')}  |  Toplam: ${favorites.length} Program`, 160, 13);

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
        idx + 1, toAscii(item.city), toAscii(item.kurum), toAscii(item.brans),
        String(item.kont_2026), item.min_2026 || '-', item.min_2025, item.min_2024, item.min_2023
      ];
    });

    doc.autoTable({
      startY: 24,
      head: [['#', 'Il', 'Universite / Eczacilik Fakultesi', 'Uzmanlik Alani', '2026 Kont.', '2026 Taban', '2025 Taban', '2024 Taban', '2023 Taban']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [124, 58, 237], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5, halign: 'center' },
      bodyStyles: { fontSize: 8, cellPadding: 2.5 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: 8, right: 8 }
    });
    doc.save('EUS_2026_Tercih_Listem.pdf');
  } catch (err) {
    alert('PDF oluşturulurken bir hata oluştu: ' + err.message);
  }
}

function shareSiteWhatsApp() {
  const text = `💊 2026 EUS Yerleştirme Sonuçları Açıklandı! 9 fakültede 18 Klinik Eczacılık kontenjanının tamamı doldu (%100), 2026 taban puan ortalaması 70.58. 2023-2026 resmi taban puanları ışık hızında ve reklamsız burada:\n\n👉 https://tercihrobutu.github.io/eus.html`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
}

function copySiteLink() {
  const url = 'https://tercihrobutu.github.io/eus.html';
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
    alert('Lütfen önce listenize en az bir program ekleyiniz.');
    return;
  }
  let text = `💊 2026 EUS Tercih Listem (${favorites.length} Program):\n\n`;
  favorites.forEach((fav, i) => {
    const item = programsData.find(p => p.id === fav.id) || fav;
    text += `${i + 1}. ${item.kurum} [${item.city}] (2026 Kont: ${item.kont_2026} | 2026 Taban: ${item.min_2026 || '--'} | 2025: ${item.min_2025})\n`;
  });
  text += `\n🔗 EUS Tercih Robotu: https://tercihrobutu.github.io/eus.html`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
}

function initAnalytics() {
  if (!window.TercihAnalytics) return;
  const h = window.TercihAnalytics.helpers;

  window.TercihAnalytics.init({
    examKey: 'eus',
    title: '2026-EUS Klinik Eczacılık Canlı Analiz',
    subtitle: 'Aktif filtrelere göre gerçek zamanlı güncellenir.',
    buttonAnchor: '#filteredCount',
    panelAnchor: '.table-wrap',
    getRows: () => getFilteredData(),
    kpis(rows) {
      const scores26 = rows
        .map(r => ({ score: h.parseScore(r.min_2026_val), kurum: r.kurum }))
        .filter(x => x.score !== null && x.score > 0);
      const tavan26 = rows
        .map(r => ({ score: h.parseScore(r.max_2026_val), kurum: r.kurum }))
        .filter(x => x.score !== null && x.score > 0);

      let minItem = null;
      let maxTavanItem = null;
      let sum26 = 0;
      for (const x of scores26) {
        if (!minItem || x.score < minItem.score) minItem = x;
        sum26 += x.score;
      }
      for (const x of tavan26) {
        if (!maxTavanItem || x.score > maxTavanItem.score) maxTavanItem = x;
      }
      const avg26 = scores26.length ? sum26 / scores26.length : null;

      const totalKont = rows.reduce((s, r) => s + (Number(r.kont_2026) || 0), 0);
      const totalYer = rows.reduce((s, r) => s + (Number(r.yer_2026) || 0), 0);
      const totalBos = rows.reduce((s, r) => s + (Number(r.bos_2026) || 0), 0);
      const pct = totalKont > 0 ? (totalYer / totalKont) * 100 : 0;

      return [
        {
          label: 'En Düşük Taban (2026)',
          value: minItem ? h.fmtScore(minItem.score) : '—',
          sub: minItem ? h.shortLabel(minItem.kurum.replace(' Eczacılık Fakültesi', ''), 28) : 'Veri yok',
          color: '#38bdf8'
        },
        {
          label: 'Ortalama Taban (2026)',
          value: avg26 !== null ? h.fmtScore(avg26) : '—',
          sub: `${h.fmtNum(scores26.length)} fakülte ortalaması`,
          color: '#a78bfa'
        },
        {
          label: 'En Yüksek Tavan (2026)',
          value: maxTavanItem ? h.fmtScore(maxTavanItem.score) : '—',
          sub: maxTavanItem ? h.shortLabel(maxTavanItem.kurum.replace(' Eczacılık Fakültesi', ''), 28) : 'Veri yok',
          color: '#10b981'
        },
        {
          label: 'Doluluk / Yerleşen',
          value: `${h.fmtNum(totalYer)} / ${h.fmtNum(totalKont)}`,
          sub: `%${pct.toFixed(0)} doluluk (${h.fmtNum(totalBos)} boş)`,
          color: '#f59e0b'
        }
      ];
    },
    charts: [
      {
        title: 'Üniversitelere Göre 2026 Taban Puanları',
        type: 'bar',
        getData(rows) {
          const items = rows
            .map(r => ({
              name: r.kurum,
              short: h.shortLabel(r.kurum.replace(' Eczacılık Fakültesi', ''), 24),
              val: h.parseScore(r.min_2026_val)
            }))
            .filter(x => x.val !== null && x.val > 0)
            .sort((a, b) => b.val - a.val);
          if (!items.length) return null;
          const minV = Math.min(...items.map(x => x.val));
          return {
            labels: items.map(x => x.short),
            fullLabels: items.map(x => x.name),
            horizontal: true,
            showLegend: false,
            xMin: Math.max(0, Math.floor(minV - 2)),
            datasets: [{
              label: '2026 Taban',
              data: items.map(x => Number(x.val.toFixed(3))),
              backgroundColor: 'rgba(139, 92, 246, 0.78)',
              borderColor: '#a78bfa',
              borderWidth: 1,
              borderRadius: 6
            }],
            formatValue: v => `${h.fmtScore(v, 3)} puan`
          };
        }
      },
      {
        title: 'Yıllara Göre Ortalama Taban Puan Trendi (2023–2026)',
        type: 'line',
        getData(rows) {
          const years = [
            { label: '2023', field: 'min_2023_val' },
            { label: '2024', field: 'min_2024_val' },
            { label: '2025', field: 'min_2025_val' },
            { label: '2026', field: 'min_2026_val' }
          ];
          const points = years.map(y => {
            const vals = rows.map(r => h.parseScore(r[y.field])).filter(v => v !== null && v > 0);
            return {
              label: y.label,
              avg: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null,
              count: vals.length
            };
          });
          const validAvgs = points.map(p => p.avg).filter(v => v !== null);
          if (!validAvgs.length) return null;
          return {
            labels: points.map(p => p.label),
            fullLabels: points.map(p => `${p.label} EUS (${p.count} fakülte)`),
            horizontal: false,
            showLegend: false,
            yMin: Math.floor(Math.min(...validAvgs) - 2),
            yMax: Math.ceil(Math.max(...validAvgs) + 2),
            datasets: [{
              label: 'Ortalama Taban',
              data: points.map(p => (p.avg !== null ? Number(p.avg.toFixed(2)) : null)),
              borderColor: '#10b981',
              backgroundColor: 'rgba(16, 185, 129, 0.18)',
              pointBackgroundColor: '#10b981',
              pointBorderColor: '#fff',
              pointRadius: 5,
              borderWidth: 2.5,
              tension: 0.3,
              fill: true,
              spanGaps: true
            }],
            formatValue: v => (v !== null ? `${h.fmtScore(v, 2)} puan` : 'Veri yok')
          };
        }
      },
      {
        title: 'İllere Göre Kontenjan Dağılımı',
        type: 'bar',
        getData(rows) {
          const entries = h.topN(rows, r => r.city, r => r.kont_2026, 12).filter(([, v]) => v > 0);
          if (!entries.length) return null;
          return {
            labels: entries.map(([k]) => h.shortLabel(k, 22)),
            fullLabels: entries.map(([k]) => k),
            horizontal: true,
            showLegend: false,
            datasets: [{
              label: '2026 Kontenjan',
              data: entries.map(([, v]) => v),
              backgroundColor: 'rgba(56, 189, 248, 0.78)',
              borderColor: '#38bdf8',
              borderWidth: 1,
              borderRadius: 6
            }],
            formatValue: v => `${h.fmtNum(v)} kontenjan`
          };
        }
      },
      {
        title: 'Üniversite Türü Dağılımı (Devlet / Vakıf)',
        type: 'doughnut',
        getData(rows) {
          const entries = h.topN(rows, r => r.tur || 'Diğer', () => 1, 5).filter(([, v]) => v > 0);
          if (!entries.length) return null;
          const palette = {
            Devlet: 'rgba(16, 185, 129, 0.85)',
            Vakıf: 'rgba(245, 158, 11, 0.85)'
          };
          const fallbackColors = ['#8b5cf6', '#38bdf8', '#f43f5e'];
          return {
            labels: entries.map(([k]) => k),
            fullLabels: entries.map(([k, v]) => `${k} (${h.fmtNum(v)} fakülte)`),
            showLegend: true,
            datasets: [{
              label: 'Fakülte Sayısı',
              data: entries.map(([, v]) => v),
              backgroundColor: entries.map(([k], i) => palette[k] || fallbackColors[i % fallbackColors.length]),
              borderWidth: 1,
              borderColor: 'rgba(15, 23, 42, 0.4)'
            }],
            formatValue: v => `${h.fmtNum(v)} fakülte`
          };
        }
      }
    ]
  });
}
