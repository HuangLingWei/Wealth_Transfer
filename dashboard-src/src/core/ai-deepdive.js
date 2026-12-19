// 三階段「本階段 AI 落地深化」說明視窗（內容沿用官方 ai-blueprint 單一資料模組）
import { getStageAiDeepDive } from '../domain/ai-blueprint.js';
import { esc, openOverlay } from './ui.js';

// 資料內以 `xxx` 標示的程式字樣轉成 <code>，其餘一律跳脫
export const richText = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

export const aiDeepDiveButton = stageKey =>
  `<button class="btn btn-ai" data-ai-deepdive="${esc(stageKey)}" aria-haspopup="dialog">本階段 AI 落地深化</button>`;

export function renderDeepDiveHtml(item) {
  return `
    <div class="overlay-head"><div><div class="eyebrow">${esc(item.kicker)}</div><h2>${esc(item.title)}</h2></div>
      <button class="icon-btn" data-close aria-label="關閉">✕</button></div>
    <p class="ai-dd-summary">${richText(item.summary)}</p>
    <div class="ai-dd-grid">
      <section class="ai-dd-col">
        <span class="pill pill-ok">${esc(item.mvpLabel)}</span>
        <ul class="ai-dd-list">${item.mvpItems.map(t => `<li>${richText(t)}</li>`).join('')}</ul>
      </section>
      <section class="ai-dd-col">
        <span class="pill pill-gold">${esc(item.enterpriseLabel)}</span>
        <div class="stack mt">${item.enterpriseItems
          .map(e => `<div class="ai-dd-card"><div class="row between"><strong>${esc(e.title)}</strong><span class="pill pill-info">${esc(e.layer)}</span></div><p>${richText(e.detail)}</p></div>`)
          .join('')}</div>
      </section>
    </div>
    <p class="small muted mt">左欄是目前 Demo 已實作的部分；右欄是企業落地時規劃補上的 AI，公開版不會即時呼叫模型。</p>
    <div class="row mt"><a class="btn btn-primary" href="#/blueprint?tab=${esc(item.targetGovernanceTab)}" data-close>查看完整企業落地藍圖 →</a><button class="btn" data-close>關閉</button></div>`;
}

export function openDeepDive(stageKey) {
  const item = getStageAiDeepDive(stageKey);
  if (!item) return;
  openOverlay('modal modal-wide', renderDeepDiveHtml(item), { label: item.kicker });
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-ai-deepdive]');
  if (b) openDeepDive(b.dataset.aiDeepdive);
});
