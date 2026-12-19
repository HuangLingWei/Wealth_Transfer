import './styles.css';
import { state, update, subscribe, CASES, scenario } from './core/store.js';
import { esc, openOverlay, closeOverlay, toast } from './core/ui.js';
import './core/ai-deepdive.js'; // 註冊「本階段 AI 落地深化」視窗

// 路由表：每頁獨立模組，正式建置時按需載入（code splitting）
export const ROUTES = [
  { group: '總覽', path: 'overview', title: '營運總覽', ico: '▦', load: () => import('./pages/overview.js') },
  { group: '傳承工作流', path: 'screening', title: '家庭快篩', ico: '◎', load: () => import('./pages/screening.js') },
  { group: '傳承工作流', path: 'collect', title: '文件盤點', ico: '▤', step: 1, load: () => import('./pages/collect.js') },
  { group: '傳承工作流', path: 'audit', title: 'AI 法稅稽核', ico: '⚑', step: 2, load: () => import('./pages/audit.js') },
  { group: '傳承工作流', path: 'sandbox', title: '顧問試算沙盤', ico: '∑', step: 3, load: () => import('./pages/sandbox.js') },
  { group: '傳承工作流', path: 'reserved', title: '特留分檢核', ico: '⚖', load: () => import('./pages/reserved.js') },
  { group: '傳承工作流', path: 'dispatch', title: '跨專業派工', ico: '⇄', load: () => import('./pages/dispatch.js') },
  { group: '傳承工作流', path: 'personal', title: '我的試算', ico: '✎', load: () => import('./pages/personal.js') },
  { group: '本機工作台', path: 'intake', title: '文件接收與證據鏈', ico: '⇣', load: () => import('./pages/intake.js') },
  { group: '本機工作台', path: 'batches', title: '稽核批次交接', ico: '⇅', load: () => import('./pages/batches.js') },
  { group: '本機工作台', path: 'review', title: '顧問覆核報告', ico: '✔', load: () => import('./pages/review.js') },
  { group: '資料與驗證', path: 'blueprint', title: 'AI 架構與落地藍圖', ico: '◇', load: () => import('./pages/blueprint.js') },
  { group: '資料與驗證', path: 'market', title: '市場數據', ico: '▲', load: () => import('./pages/market.js') },
  { group: '資料與驗證', path: 'sources', title: '法源索引', ico: '§', load: () => import('./pages/sources.js') },
  { group: '資料與驗證', path: 'tests', title: '規則驗算測試', ico: '✓', load: () => import('./pages/tests.js') },
  { group: '系統', path: 'compare', title: '版本差異對照', ico: '≠', load: () => import('./pages/compare.js') },
  { group: '系統', path: 'settings', title: '設定與關於', ico: '⚙', load: () => import('./pages/settings.js') }
];

const $ = id => document.getElementById(id);
const main = $('main');
let current = null; // { route, mod }
let renderToken = 0;

function routeFromHash() {
  const path = (location.hash.replace(/^#\/?/, '').split('?')[0] || 'overview').toLowerCase();
  return ROUTES.find(r => r.path === path) || null;
}

// 頂部導覽：常用頁直接顯示，其餘收進下拉選單
const TOPNAV = [
  { path: 'overview' },
  { path: 'screening' },
  { path: 'collect' },
  { path: 'audit' },
  { path: 'sandbox' },
  { label: '工作台', items: ['reserved', 'dispatch', 'personal', 'intake', 'batches', 'review'] },
  { label: '⋯', aria: '更多頁面', items: ['blueprint', 'market', 'sources', 'tests', 'compare', 'settings'] }
];
const byPath = p => ROUTES.find(r => r.path === p);
let openMenu = null;


function renderNav() {
  const active = routeFromHash()?.path;
  const link = r => `<a href="#/${r.path}" ${r.path === active ? 'aria-current="page"' : ''}>${esc(r.title)}</a>`;
  $('nav').innerHTML = TOPNAV.map((n, i) => {
    if (n.path) return link(byPath(n.path));
    const items = n.items.map(byPath);
    const isActive = items.some(r => r.path === active);
    let group = '';
    const list = items
      .map(r => {
        const head = r.group !== group ? `<li class="menu-head">${esc((group = r.group))}</li>` : '';
        return `${head}<li><a href="#/${r.path}" ${r.path === active ? 'aria-current="page"' : ''}><span class="nav-ico" aria-hidden="true">${r.ico}</span>${esc(r.title)}</a></li>`;
      })
      .join('');
    return `<div class="menu ${isActive ? 'is-active' : ''}">
      <button class="menu-btn-top" data-menu="${i}" aria-expanded="${openMenu === i}" aria-haspopup="true" ${n.aria ? `aria-label="${n.aria}"` : ''}>${esc(n.label)}${n.label === '⋯' ? '' : ' <span aria-hidden="true">▾</span>'}</button>
      <ul class="menu-pop" ${openMenu === i ? '' : 'hidden'}>${list}</ul></div>`;
  }).join('');

  // 行動版抽屜：完整分組清單
  let html = '';
  let group = '';
  for (const r of ROUTES) {
    if (r.group !== group) {
      if (group) html += '</div>';
      group = r.group;
      html += `<div class="nav-group"><div class="nav-group-title">${esc(group)}</div>`;
    }
    html += `<a href="#/${r.path}" ${r.path === active ? 'aria-current="page"' : ''}><span class="nav-ico" aria-hidden="true">${r.ico}</span>${r.step ? `${r.step}. ` : ''}${esc(r.title)}</a>`;
  }
  $('drawerNav').innerHTML = html + '</div>';
}

$('nav').addEventListener('click', e => {
  const b = e.target.closest('[data-menu]');
  if (b) {
    e.stopPropagation(); // 重繪會移除按鈕節點，避免被「點外面關閉」誤判
    const i = Number(b.dataset.menu);
    openMenu = openMenu === i ? null : i;
    renderNav();
    if (openMenu !== null) $('nav').querySelector(`[data-menu="${i}"] + .menu-pop a`)?.focus();
    return;
  }
  if (e.target.closest('a')) { openMenu = null; renderNav(); }
});
document.addEventListener('click', e => {
  if (openMenu !== null && !e.target.closest('#nav')) { openMenu = null; renderNav(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && openMenu !== null) { const i = openMenu; openMenu = null; renderNav(); $('nav').querySelector(`[data-menu="${i}"]`)?.focus(); }
});

function renderChrome() {
  const sel = $('caseSelect');
  sel.innerHTML = Object.values(CASES)
    .map(c => `<option value="${c.id}" ${c.id === state.caseId ? 'selected' : ''}>${esc(c.shortLabel)}</option>`)
    .join('');
  renderNav();
}

async function renderPage({ keepScroll = false } = {}) {
  const r = routeFromHash();
  const token = ++renderToken;
  renderChrome();
  if (!r) {
    main.innerHTML = `<div class="empty"><h2>找不到這個頁面</h2><p><a href="#/overview">回到營運總覽</a></p></div>`;
    return;
  }
  const scrollY = window.scrollY;
  const focusSel = focusSelector(document.activeElement);
  const before = snapshotLive();
  const isNewRoute = !current || current.route !== r;
  // 分頁已預載時直接切換；超過 150ms 才顯示載入中，避免閃爍
  const loadingTimer = isNewRoute ? setTimeout(() => { if (token === renderToken) main.innerHTML = '<div class="loading">載入中…</div>'; }, 150) : 0;
  let mod;
  try {
    mod = await r.load();
  } catch (err) {
    clearTimeout(loadingTimer);
    // 重新部署後舊分頁檔名已變更：自動重新整理一次取得新版
    if (!sessionStorage.getItem('chunk-reload')) {
      sessionStorage.setItem('chunk-reload', '1');
      location.reload();
      return;
    }
    main.innerHTML = `<div class="alert alert-danger"><strong>頁面載入失敗</strong><p>${esc(err.message)}，請重新整理。</p></div>`;
    return;
  }
  clearTimeout(loadingTimer);
  if (token !== renderToken) return;
  sessionStorage.removeItem('chunk-reload');
  current = { route: r, mod };
  document.title = `${r.title}｜承典家族資產傳承顧問`;
  mod.render(main);
  decorateFlow(r.path);
  if (isNewRoute) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  } else if (keepScroll) {
    window.scrollTo(0, scrollY);
    if (focusSel) main.querySelector(focusSel)?.focus({ preventScroll: true });
    flashChanged(before);
  }
}

// ---- 鍵盤焦點：重繪後依 id／data-*／name 找回同一個控制項 ----
function focusSelector(el) {
  if (!el || !main.contains(el) || el === main) return null;
  if (el.id) return `#${CSS.escape(el.id)}`;
  const attrs = [...el.attributes].filter(a => a.name.startsWith('data-') || a.name === 'name');
  if (!attrs.length) return null;
  return el.tagName.toLowerCase() + attrs.map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
}

// ---- 數字變動高亮：重繪前後比對 KPI 與即時結果 ----
function liveKey(el, i) {
  return el.dataset.live || el.closest('.kpi')?.querySelector('.kpi-label')?.textContent || `#${i}`;
}
function snapshotLive() {
  const m = new Map();
  main.querySelectorAll('.kpi-value, [data-live]').forEach((el, i) => m.set(liveKey(el, i), el.textContent));
  return m;
}
function flashChanged(before) {
  main.querySelectorAll('.kpi-value, [data-live]').forEach((el, i) => {
    const k = liveKey(el, i);
    if (before.has(k) && before.get(k) !== el.textContent) {
      const target = el.closest('.kpi') || el;
      target.classList.remove('flash');
      void target.offsetWidth;
      target.classList.add('flash');
    }
  });
}

// ---- 工作流：頂部進度條＋即時結果，底部上一步／下一步 ----
const FLOW = ['collect', 'audit', 'sandbox', 'reserved', 'dispatch', 'batches', 'review'];
const FLOW_LABEL = { collect: '文件盤點', audit: '法稅稽核', sandbox: '試算沙盤', reserved: '特留分', dispatch: '派工', batches: '稽核批次', review: '覆核報告' };

function decorateFlow(path) {
  const idx = FLOW.indexOf(path);
  if (idx < 0) return;
  const sc = scenario();
  const batch = state.batches[sc.caseData.id];
  const review = state.review[sc.caseData.id];
  const status = {
    collect: sc.missing.length ? 'attn' : 'done',
    audit: sc.counts.danger + sc.counts.blindspot ? 'attn' : 'done',
    sandbox: 'done',
    reserved: sc.reserved.violated ? 'attn' : 'done',
    dispatch: 'done',
    batches: batch ? 'done' : '',
    review: review && review.overall && review.overall.status ? 'done' : ''
  };
  const bar = document.createElement('div');
  bar.className = 'flowbar';
  bar.innerHTML = `
    <ol class="flow-steps" aria-label="工作流進度">
      ${FLOW.map((p, i) => `<li><a href="#/${p}" class="${status[p]}" ${p === path ? 'aria-current="step"' : ''}><b>${i + 1}</b>${FLOW_LABEL[p]}</a></li>`).join('')}
    </ol>
    <div class="flow-live" aria-label="即時試算結果">
      <span>遺產稅 <b data-live="tax">${fmtWan(sc.display.taxWan)}</b></span>
      <span>現金缺口 <b data-live="gap" class="${sc.display.liquidityGapWan > 0 ? 'bad' : ''}">${fmtWan(sc.display.liquidityGapWan)}</b></span>
      <span>缺件 <b data-live="miss" class="${sc.missing.length ? 'bad' : ''}">${sc.missing.length}</b></span>
      <span>特留分 <b data-live="rs" class="${sc.reserved.violated ? 'bad' : ''}">${sc.reserved.violated ? `${sc.reserved.violatedCount} 人不足` : '達標'}</b></span>
    </div>`;
  main.prepend(bar);
  // 窄螢幕時把目前步驟捲到可見位置
  const list = bar.querySelector('.flow-steps');
  const cur = list.querySelector('[aria-current]');
  if (cur && list.scrollWidth > list.clientWidth) list.scrollLeft = cur.parentElement.offsetLeft - list.clientWidth / 2 + cur.offsetWidth / 2;
  const prev = FLOW[idx - 1];
  const next = FLOW[idx + 1];
  const pager = document.createElement('nav');
  pager.className = 'pager';
  pager.setAttribute('aria-label', '上一步與下一步');
  pager.innerHTML = `${prev ? `<a class="pager-link" href="#/${prev}"><small>上一步</small>← ${FLOW_LABEL[prev]}</a>` : '<span></span>'}
    ${next ? `<a class="pager-link next" href="#/${next}"><small>下一步</small>${FLOW_LABEL[next]} →</a>` : '<a class="pager-link next" href="#/overview"><small>完成</small>回到總覽 →</a>'}`;
  main.append(pager);
}
const fmtWan = n => `${Number(n || 0).toLocaleString('zh-TW', { maximumFractionDigits: 2 })} 萬`;

// 狀態變動 → 重繪目前頁（保留捲動與焦點）
subscribe(() => {
  applyTheme();
  renderPage({ keepScroll: true });
});

window.addEventListener('hashchange', () => {
  openMenu = null;
  closeSidebar();
  closeOverlay();
  renderPage();
});

$('caseSelect').addEventListener('change', e => {
  update(s => (s.caseId = e.target.value), `切換為 ${CASES[e.target.value].shortLabel}`);
  toast(`已切換：${CASES[e.target.value].shortLabel}`);
});

// 主題
function applyTheme() {
  const t = state.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = t;
  $('themeBtn').setAttribute('aria-label', t === 'dark' ? '切換淺色模式' : '切換深色模式');
  $('themeBtn').title = t === 'dark' ? '切換淺色模式' : '切換深色模式';
}
$('themeBtn').addEventListener('click', () => {
  const now = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  update(s => (s.theme = now));
});

// 行動版側欄
const sidebar = $('sidebar');
const scrim = $('scrim');
function closeSidebar() {
  sidebar.classList.remove('open');
  scrim.hidden = true;
  $('menuBtn').setAttribute('aria-expanded', 'false');
}
$('menuBtn').addEventListener('click', () => {
  sidebar.classList.add('open');
  scrim.hidden = false;
  $('menuBtn').setAttribute('aria-expanded', 'true');
});
scrim.addEventListener('click', closeSidebar);

// 指令面板（Ctrl/⌘ + K）
function openPalette() {
  const panel = openOverlay(
    'palette',
    `<input id="palQ" placeholder="輸入頁面名稱，例如：沙盤、特留分、法源…" autofocus aria-label="搜尋頁面" /><ul id="palList"></ul>`,
    { label: '搜尋頁面' }
  );
  const q = panel.querySelector('#palQ');
  const list = panel.querySelector('#palList');
  let idx = 0;
  const draw = () => {
    const k = q.value.trim().toLowerCase();
    const items = ROUTES.filter(r => !k || r.title.toLowerCase().includes(k) || r.path.includes(k) || r.group.includes(k));
    idx = Math.min(idx, Math.max(0, items.length - 1));
    list.innerHTML = items.length
      ? items.map((r, i) => `<li><a href="#/${r.path}" class="${i === idx ? 'active' : ''}"><span>${r.ico}</span>${esc(r.title)}<small>${esc(r.group)}</small></a></li>`).join('')
      : '<li class="muted small" style="padding:10px 12px">沒有符合的頁面</li>';
    return items;
  };
  let items = draw();
  q.addEventListener('input', () => { idx = 0; items = draw(); });
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { idx = Math.min(items.length - 1, idx + 1); items = draw(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { idx = Math.max(0, idx - 1); items = draw(); e.preventDefault(); }
    if (e.key === 'Enter' && items[idx]) { location.hash = `#/${items[idx].path}`; closeOverlay(); }
  });
  list.addEventListener('click', e => { if (e.target.closest('a')) closeOverlay(); });
}
$('searchBtn').addEventListener('click', openPalette);
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openPalette();
  }
});

applyTheme();
if (!location.hash) history.replaceState(null, '', '#/overview');
renderPage();

// 閒置時預載所有分頁，換頁不再等待
const idle = window.requestIdleCallback || (fn => setTimeout(fn, 1200));
idle(() => ROUTES.forEach(r => r.load().catch(() => {})));
