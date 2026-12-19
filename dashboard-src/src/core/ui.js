// 共用 UI：格式化、跳脫、提示、抽屜、彈窗、下載、法源按鈕
import { LEGAL, markTour } from './store.js';

export const esc = s =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const fmt = n => Number(n || 0).toLocaleString('zh-TW', { maximumFractionDigits: 2 });
export const wan = n => `${fmt(n)} 萬`;
export const signed = n => (n > 0 ? `+${fmt(n)}` : fmt(n));

export const LEVEL = {
  danger: { label: '高風險', pill: 'pill-danger' },
  warn: { label: '法規留意', pill: 'pill-warn' },
  blindspot: { label: '缺件盲區', pill: 'pill-blind' },
  ok: { label: '已控管', pill: 'pill-ok' }
};

const root = () => document.getElementById('overlay-root');

let toastBox;
export function toast(msg, kind = 'ok', { action } = {}) {
  if (!toastBox) {
    toastBox = document.createElement('div');
    toastBox.className = 'toasts';
    toastBox.setAttribute('role', 'status');
    toastBox.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastBox);
  }
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = msg;
  if (action) {
    const b = document.createElement('button');
    b.className = 'toast-action';
    b.textContent = action.label;
    b.addEventListener('click', () => { el.remove(); action.fn(); });
    el.appendChild(b);
  }
  // 同時最多顯示 3 則
  while (toastBox.children.length >= 3) toastBox.firstChild.remove();
  toastBox.appendChild(el);
  setTimeout(() => el.remove(), action ? 6500 : 3200);
}

let lastFocus = null;
export function openOverlay(kind, html, { label = '視窗' } = {}) {
  closeOverlay();
  lastFocus = document.activeElement;
  const wrap = document.createElement('div');
  wrap.className = 'overlay';
  wrap.innerHTML = `<div class="${kind}" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">${html}</div>`;
  wrap.addEventListener('click', e => {
    if (e.target === wrap || e.target.closest('[data-close]')) closeOverlay();
  });
  root().appendChild(wrap);
  const panel = wrap.firstElementChild;
  (panel.querySelector('[autofocus]') || panel).focus();
  return panel;
}

export function closeOverlay() {
  const r = root();
  if (r && r.firstChild) {
    r.innerHTML = '';
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeOverlay();
});

export function srcButtons(ids = []) {
  if (!ids || !ids.length) return '';
  return `<div class="src-list">${ids
    .filter(id => LEGAL[id])
    .map(id => `<button class="src-btn" data-src="${esc(id)}" title="查看法源原文">§ ${esc(LEGAL[id].statute)} ${esc(LEGAL[id].article)}</button>`)
    .join('')}</div>`;
}

export function openSource(id) {
  const s = LEGAL[id];
  if (!s) return;
  markTour('audited');
  openOverlay(
    'drawer',
    `<div class="overlay-head"><div><div class="eyebrow">官方法源</div><h2>${esc(s.statute)} ${esc(s.article)}</h2></div>
      <button class="icon-btn" data-close aria-label="關閉">✕</button></div>
     <p><strong>${esc(s.title)}</strong></p>
     <p class="pill pill-gold">${esc(s.effectiveYear)}</p>
     <pre>${esc(s.summary)}</pre>
     <a class="btn btn-primary" href="${esc(s.officialUrl)}" target="_blank" rel="noopener noreferrer">前往全國法規資料庫原文 ↗</a>`,
    { label: `${s.statute} ${s.article}` }
  );
}

// 頁面內任何 data-src 按鈕統一開啟法源抽屜
document.addEventListener('click', e => {
  const b = e.target.closest('[data-src]');
  if (b) openSource(b.dataset.src);
});

export function download(filename, content, type = 'application/json') {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function readJsonFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('未選擇檔案'));
    if (file.size > 2 * 1024 * 1024) return reject(new Error('檔案超過 2MB'));
    const r = new FileReader();
    r.onload = () => {
      try { resolve(JSON.parse(String(r.result))); } catch { reject(new Error('不是有效的 JSON 檔')); }
    };
    r.onerror = () => reject(new Error('讀取失敗'));
    r.readAsText(file);
  });
}

export const pageHead = (eyebrow, title, desc, actions = '') => `
  <div class="page-head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${desc ? `<p>${desc}</p>` : ''}</div>
  ${actions ? `<div class="head-actions">${actions}</div>` : ''}</div>`;

export const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
