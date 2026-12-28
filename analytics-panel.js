/**
 * Tercih Robotu — Shared Live Analytics Panel (analytics-panel.js)
 * Zero initial overhead: Chart.js is lazy-loaded only when the user opens the panel.
 * Automatically adapts to style.css dark / [data-theme="light"] themes.
 */
(function () {
  'use strict';

  const CHARTJS_CDN = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js';
  const STYLE_ID = 'tr-analytics-styles';
  const PANEL_ID = 'trAnalyticsPanel';
  const BTN_ID = 'btnOpenAnalyticsPanel';

  let chartJsPromise = null;
  let activeConfig = null;
  let lastRows = [];
  let isOpen = false;
  let chartInstances = [];
  let themeObserver = null;

  // ---------- Utility Helpers ----------
  function parseCleanFloat(val) {
    if (val === null || val === undefined) return null;
    if (typeof val === 'number') return Number.isFinite(val) ? val : null;
    const s = String(val).trim();
    if (!s || s === '--' || s === '-' || s === '—' || s === 'Dolmadı' || s === 'Yeni') return null;
    if (s.includes(',') && s.includes('.')) {
      const n = parseFloat(s.replace(/\./g, '').replace(',', '.'));
      return Number.isFinite(n) ? n : null;
    }
    const n = parseFloat(s.replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  function parseScore(val) {
    return parseCleanFloat(val);
  }

  function fmtNum(n) {
    const v = Number(n || 0);
    return Number.isFinite(v) ? v.toLocaleString('tr-TR') : '0';
  }

  function fmtScore(n, digits = 2) {
    if (n === null || n === undefined || !Number.isFinite(n)) return '—';
    return n.toFixed(digits).replace('.', ',');
  }

  function shortLabel(s, maxLen = 28) {
    const str = String(s || '');
    return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
  }

  function escapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function topN(rows, keyFn, valFn, limit = 10) {
    const map = new Map();
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const k = keyFn(r) || 'Belirtilmemiş';
      const v = Number(valFn(r) || 0);
      if (!Number.isFinite(v)) continue;
      map.set(k, (map.get(k) || 0) + v);
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);
  }

  function groupAvg(rows, keyFn, valFn, limit = 10, minCount = 1, sortDesc = true) {
    const map = new Map();
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const v = parseCleanFloat(valFn(r));
      if (v === null || v <= 0) continue;
      const k = keyFn(r) || 'Belirtilmemiş';
      const prev = map.get(k) || { sum: 0, count: 0 };
      prev.sum += v;
      prev.count += 1;
      map.set(k, prev);
    }
    return [...map.entries()]
      .filter(([, st]) => st.count >= minCount)
      .map(([k, st]) => [k, st.sum / st.count, st.count])
      .sort((a, b) => (sortDesc ? b[1] - a[1] : a[1] - b[1]))
      .slice(0, limit);
  }

  function isLightTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  // ---------- Scoped CSS Injection ----------
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .results-count:has(.tr-analytics-btn) {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }
      .tr-analytics-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        margin-left: 4px;
        border-radius: 9999px;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        border: 1.5px solid rgba(16, 185, 129, 0.5);
        background: rgba(16, 185, 129, 0.12);
        color: #10b981;
        transition: all 0.18s ease;
        white-space: nowrap;
        font-family: inherit;
        vertical-align: middle;
      }
      .tr-analytics-btn:hover {
        background: #10b981;
        color: #fff;
        border-color: #10b981;
        transform: translateY(-1px);
      }
      .tr-analytics-btn.is-open {
        background: #059669;
        color: #fff;
        border-color: #059669;
      }
      .tr-analytics-badge {
        font-size: 0.65rem;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 9999px;
        background: rgba(16, 185, 129, 0.22);
        color: #34d399;
        letter-spacing: 0.02em;
      }
      .tr-analytics-btn:hover .tr-analytics-badge,
      .tr-analytics-btn.is-open .tr-analytics-badge {
        background: rgba(255, 255, 255, 0.22);
        color: #fff;
      }
      [data-theme="light"] .tr-analytics-btn {
        background: #ecfdf5;
        color: #047857;
        border-color: #6ee7b7;
      }
      [data-theme="light"] .tr-analytics-btn:hover,
      [data-theme="light"] .tr-analytics-btn.is-open {
        background: #059669;
        color: #fff;
        border-color: #059669;
      }
      [data-theme="light"] .tr-analytics-badge {
        background: #d1fae5;
        color: #065f46;
      }

      .tr-analytics-panel {
        display: none;
        margin: 0 0 18px 0;
        padding: 18px;
        border-radius: 16px;
        background: var(--bg-card, rgba(30, 41, 59, 0.72));
        border: 1px solid var(--border-color, rgba(255, 255, 255, 0.12));
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.16);
        backdrop-filter: blur(10px);
      }
      .tr-analytics-panel.is-open {
        display: block;
        animation: trAnalyticsFadeIn 0.2s ease;
      }
      @keyframes trAnalyticsFadeIn {
        from { opacity: 0; transform: translateY(-6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .tr-analytics-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 14px;
      }
      .tr-analytics-title {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 800;
        color: var(--text-primary, #f8fafc);
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .tr-analytics-subtitle {
        margin: 3px 0 0 0;
        font-size: 0.78rem;
        color: var(--text-secondary, #94a3b8);
      }
      .tr-analytics-close {
        padding: 5px 12px;
        border-radius: 8px;
        border: 1px solid var(--border-color, rgba(255, 255, 255, 0.15));
        background: transparent;
        color: var(--text-secondary, #94a3b8);
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        font-family: inherit;
      }
      .tr-analytics-close:hover {
        color: var(--text-primary, #f8fafc);
        border-color: var(--border-hover, rgba(99, 102, 241, 0.5));
      }
      .tr-analytics-kpis {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 14px;
      }
      .tr-analytics-kpi {
        padding: 12px 14px;
        border-radius: 12px;
        background: var(--bg-primary, #0f172a);
        border: 1px solid var(--border-color, rgba(255, 255, 255, 0.08));
        min-width: 0;
      }
      .tr-analytics-kpi-label {
        font-size: 0.68rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--text-muted, #94a3b8);
      }
      .tr-analytics-kpi-val {
        font-size: 1.25rem;
        font-weight: 800;
        margin-top: 3px;
        color: var(--text-primary, #f8fafc);
        font-variant-numeric: tabular-nums;
      }
      .tr-analytics-kpi-sub {
        font-size: 0.7rem;
        color: var(--text-secondary, #94a3b8);
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tr-analytics-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .tr-analytics-card {
        padding: 14px;
        border-radius: 12px;
        background: var(--bg-primary, #0f172a);
        border: 1px solid var(--border-color, rgba(255, 255, 255, 0.08));
        min-width: 0;
      }
      .tr-analytics-card h4 {
        margin: 0 0 10px 0;
        font-size: 0.84rem;
        font-weight: 700;
        color: var(--text-primary, #f8fafc);
      }
      .tr-analytics-canvas-wrap {
        position: relative;
        height: 250px;
        width: 100%;
      }
      .tr-analytics-loading {
        padding: 28px;
        text-align: center;
        color: var(--text-secondary, #94a3b8);
        font-size: 0.85rem;
      }
      @media (max-width: 900px) {
        .tr-analytics-kpis {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .tr-analytics-grid {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 520px) {
        .tr-analytics-panel {
          padding: 12px;
        }
        .tr-analytics-canvas-wrap {
          height: 220px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // ---------- Lazy-load Chart.js ----------
  function ensureChartJs() {
    if (typeof window.Chart !== 'undefined') {
      return Promise.resolve(window.Chart);
    }
    if (chartJsPromise) return chartJsPromise;
    chartJsPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src*="chart.umd.min.js"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.Chart), { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = CHARTJS_CDN;
      s.async = true;
      s.onload = () => resolve(window.Chart);
      s.onerror = () => {
        chartJsPromise = null;
        reject(new Error('Chart.js yüklenemedi'));
      };
      document.head.appendChild(s);
    });
    return chartJsPromise;
  }

  // ---------- Rendering ----------
  function destroyCharts() {
    chartInstances.forEach(inst => {
      try { inst.destroy(); } catch (_) {}
    });
    chartInstances = [];
  }

  function renderAll(rows) {
    if (!activeConfig || !isOpen) return;
    const panel = document.getElementById(PANEL_ID);
    if (!panel) return;

    const kpiContainer = panel.querySelector('.tr-analytics-kpis');
    const gridContainer = panel.querySelector('.tr-analytics-grid');
    const subEl = panel.querySelector('.tr-analytics-subtitle');

    const safeRows = Array.isArray(rows) ? rows : [];
    if (subEl) {
      const baseSub = activeConfig.subtitle || 'Aktif filtrelere göre gerçek zamanlı güncellenir.';
      subEl.textContent = `${baseSub} (${fmtNum(safeRows.length)} kayıt analiz ediliyor)`;
    }

    if (kpiContainer && typeof activeConfig.kpis === 'function') {
      const items = activeConfig.kpis(safeRows) || [];
      kpiContainer.innerHTML = items.map(it => `
        <div class="tr-analytics-kpi">
          <div class="tr-analytics-kpi-label">${escapeHtml(it.label)}</div>
          <div class="tr-analytics-kpi-val" style="${it.color ? 'color:' + it.color + ';' : ''}">${escapeHtml(it.value)}</div>
          <div class="tr-analytics-kpi-sub" title="${escapeHtml(it.sub || '')}">${escapeHtml(it.sub || '')}</div>
        </div>
      `).join('');
    }

    if (!gridContainer || !Array.isArray(activeConfig.charts)) return;

    destroyCharts();

    if (typeof window.Chart === 'undefined') {
      gridContainer.innerHTML = '<div class="tr-analytics-loading" style="grid-column:1/-1;">Grafik kütüphanesi yükleniyor…</div>';
      ensureChartJs()
        .then(() => {
          if (isOpen) renderAll(lastRows);
        })
        .catch(() => {
          if (gridContainer) {
            gridContainer.innerHTML = '<div class="tr-analytics-loading" style="grid-column:1/-1;">Grafikler yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.</div>';
          }
        });
      return;
    }

    const light = isLightTheme();
    const txtColor = light ? '#334155' : '#cbd5e1';
    const gridColor = light ? 'rgba(15, 23, 42, 0.08)' : 'rgba(148, 163, 184, 0.14)';

    gridContainer.innerHTML = activeConfig.charts.map((ch, idx) => `
      <div class="tr-analytics-card">
        <h4>${escapeHtml(ch.title)}</h4>
        <div class="tr-analytics-canvas-wrap">
          <canvas id="trAnalyticsCanvas_${idx}"></canvas>
        </div>
      </div>
    `).join('');

    activeConfig.charts.forEach((ch, idx) => {
      const canvas = document.getElementById(`trAnalyticsCanvas_${idx}`);
      if (!canvas) return;
      const spec = ch.getData(safeRows);
      if (!spec || !spec.labels || !spec.labels.length) {
        canvas.parentElement.innerHTML = '<div class="tr-analytics-loading">Bu filtre için görüntülenecek veri yok.</div>';
        return;
      }

      const fullLabels = spec.fullLabels || spec.labels;
      const chartType = ch.type || 'bar';
      const isHorizontalBar = chartType === 'bar' && spec.horizontal !== false;
      const isCircular = chartType === 'doughnut' || chartType === 'pie';

      const options = {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: isHorizontalBar ? 'y' : 'x',
        plugins: {
          legend: {
            display: spec.showLegend !== undefined ? spec.showLegend : (isCircular || (spec.datasets && spec.datasets.length > 1)),
            position: isCircular ? 'bottom' : 'top',
            labels: {
              color: txtColor,
              boxWidth: 11,
              font: { size: 11 }
            }
          },
          tooltip: {
            callbacks: {
              title: items => {
                const i = items[0].dataIndex;
                return String(fullLabels[i] ?? items[0].label ?? '');
              },
              label: ctx => {
                const raw = ctx.raw;
                const valStr = spec.formatValue ? spec.formatValue(raw, ctx.dataIndex, ctx.dataset) : (typeof raw === 'number' ? raw.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) : raw);
                const prefix = ctx.dataset && ctx.dataset.label ? `${ctx.dataset.label}: ` : '';
                return `${prefix}${valStr}`;
              }
            }
          }
        }
      };

      if (!isCircular) {
        options.scales = {
          x: {
            ticks: { color: txtColor, font: { size: 10.5 } },
            grid: { color: isHorizontalBar ? gridColor : 'transparent' },
            ...(spec.xMin !== undefined ? { min: spec.xMin } : {}),
            ...(spec.xMax !== undefined ? { max: spec.xMax } : {})
          },
          y: {
            ticks: { color: txtColor, font: { size: 10.5 } },
            grid: { color: isHorizontalBar ? 'transparent' : gridColor },
            reverse: Boolean(spec.reverseY),
            ...(spec.yMin !== undefined ? { min: spec.yMin } : {}),
            ...(spec.yMax !== undefined ? { max: spec.yMax } : {})
          }
        };
      }

      const inst = new window.Chart(canvas.getContext('2d'), {
        type: chartType,
        data: {
          labels: spec.labels,
          datasets: spec.datasets
        },
        options
      });
      chartInstances.push(inst);
    });
  }

  function resolveEl(ref) {
    if (!ref) return null;
    if (typeof ref === 'string') return document.querySelector(ref);
    return ref;
  }

  function togglePanel(forceOpen) {
    const panel = document.getElementById(PANEL_ID);
    const btn = document.getElementById(BTN_ID);
    if (!panel || !btn) return;

    isOpen = typeof forceOpen === 'boolean' ? forceOpen : !isOpen;
    panel.classList.toggle('is-open', isOpen);
    btn.classList.toggle('is-open', isOpen);
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

    if (isOpen) {
      if ((!lastRows || !lastRows.length) && activeConfig && typeof activeConfig.getRows === 'function') {
        try { lastRows = activeConfig.getRows() || []; } catch (_) {}
      }
      renderAll(lastRows);
      setTimeout(() => {
        try { panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
      }, 40);
    } else {
      destroyCharts();
    }
  }

  function init(config) {
    if (!config) return;
    activeConfig = config;
    injectStyles();

    const mountBtn = () => {
      if (document.getElementById(BTN_ID)) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = BTN_ID;
      btn.className = 'tr-analytics-btn';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', PANEL_ID);
      btn.innerHTML = '📊 Grafikte Gör <span class="tr-analytics-badge">Canlı</span>';
      btn.addEventListener('click', () => togglePanel());

      const anchor = resolveEl(config.buttonAnchor) || document.getElementById('filteredCount');
      if (anchor && anchor.parentNode) {
        if (anchor.id === 'filteredCount') {
          anchor.parentNode.appendChild(btn);
        } else {
          anchor.insertAdjacentElement('afterend', btn);
        }
      }
    };

    const mountPanel = () => {
      if (document.getElementById(PANEL_ID)) return;
      const panel = document.createElement('section');
      panel.id = PANEL_ID;
      panel.className = 'tr-analytics-panel';
      panel.setAttribute('aria-label', config.title || 'Canlı Grafik ve Puan Analizi');
      panel.innerHTML = `
        <div class="tr-analytics-header">
          <div>
            <h3 class="tr-analytics-title">📊 ${escapeHtml(config.title || 'Canlı Grafik & Puan Analizi')}</h3>
            <p class="tr-analytics-subtitle">${escapeHtml(config.subtitle || 'Aktif filtrelere göre gerçek zamanlı güncellenir.')}</p>
          </div>
          <button type="button" class="tr-analytics-close" id="btnCloseAnalyticsPanel">✕ Gizle</button>
        </div>
        <div class="tr-analytics-kpis"></div>
        <div class="tr-analytics-grid"></div>
      `;

      const closeBtn = panel.querySelector('#btnCloseAnalyticsPanel');
      if (closeBtn) closeBtn.addEventListener('click', () => togglePanel(false));

      const panelAnchor = resolveEl(config.panelAnchor) || document.querySelector('.table-wrap');
      if (panelAnchor && panelAnchor.parentNode) {
        panelAnchor.parentNode.insertBefore(panel, panelAnchor);
      }
    };

    mountBtn();
    mountPanel();

    if (!themeObserver) {
      themeObserver = new MutationObserver(() => {
        if (isOpen) renderAll(lastRows);
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    if (typeof config.getRows === 'function') {
      try { lastRows = config.getRows() || []; } catch (_) {}
    }

    // Optional URL param support: ?view=analiz
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('view') === 'analiz') {
        togglePanel(true);
      }
    } catch (_) {}
  }

  function update(rows) {
    lastRows = Array.isArray(rows) ? rows : [];
    if (isOpen) renderAll(lastRows);
  }

  window.TercihAnalytics = {
    init,
    update,
    open: () => togglePanel(true),
    close: () => togglePanel(false),
    toggle: () => togglePanel(),
    helpers: {
      parseScore,
      parseCleanFloat,
      fmtNum,
      fmtScore,
      shortLabel,
      topN,
      groupAvg
    }
  };
})();
