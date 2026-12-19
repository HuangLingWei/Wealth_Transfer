import { esc, pageHead } from '../core/ui.js';
import { richText } from '../core/ai-deepdive.js';
import { WORKFLOW_COMPARISON_ROWS, ENTERPRISE_ROADMAP_STEPS, ROLE_BOUNDARY_CARDS, normalizeGovernanceTab } from '../domain/ai-blueprint.js';

const TABS = [
  ['comparison', '1. 傳統 vs. AI 流程差異', 'a～d 四階段優化與技術分層'],
  ['roadmap', '2. Demo → 企業落地藍圖', '4 天 MVP 主體到周邊 AI 補齊'],
  ['roles', '3. AI 與專家分工邊界', '中立顧問與執業律師／會計師職責']
];
const TONE = { deterministic: ['確定性程式', 'pill-navy'], local: ['地端 OCR・VLM', 'pill-gold'], frontier: ['去識別化前沿模型', 'pill-ok'] };
const STATUS = { ok: 'pill-ok', gold: 'pill-gold', navy: 'pill-navy' };
const ROLE_ICO = { cpu: '⌘', shield: '◈', layers: '▤', file: '▢' };

function tabFromHash() {
  const m = location.hash.match(/tab=(\w+)/);
  return normalizeGovernanceTab(m && m[1]);
}

function comparison() {
  return `
    <div class="row between"><p class="muted" style="margin:0;max-width:760px">算稅與特留分由確定性程式計算，不交給 AI；AI 用在非結構化原件核對、法規篩選，以及去識別化之後的策略初判。</p>
      <div class="row">${Object.values(TONE).map(([l, c]) => `<span class="pill ${c}">${l}</span>`).join('')}</div></div>
    <div class="table-wrap mt"><table class="bp-table">
      <thead><tr><th style="width:150px">階段</th><th>既有流程（痛點）</th><th>AI 賦能流程</th><th style="width:190px">技術分層</th></tr></thead>
      <tbody>${WORKFLOW_COMPARISON_ROWS.map(r => `<tr>
        <td><span class="bp-code">${esc(r.stepCode)}</span><strong>${esc(r.stepTitle)}</strong></td>
        <td class="muted">${richText(r.traditional)}</td>
        <td>${richText(r.aiEnabled)}</td>
        <td><div class="stack" style="gap:6px">${r.techLayers.map(t => `<span class="pill ${TONE[t.tone]?.[1] || ''}">${esc(t.label)}</span>`).join('')}</div></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
}

function roadmap() {
  return `<div class="grid g-3 bp-roadmap">${ENTERPRISE_ROADMAP_STEPS.map((s, i) => `
    <div class="card bp-step">
      <div class="row between"><span class="eyebrow">${esc(s.phase)}</span><span class="pill ${STATUS[s.statusTone] || ''}">${esc(s.statusBadge)}</span></div>
      <h3>${esc(s.title)}</h3><p class="muted small">${esc(s.subtitle)}</p>
      <ul class="ai-dd-list">${s.bullets.map(b => `<li>${richText(b)}</li>`).join('')}</ul>
      ${i < ENTERPRISE_ROADMAP_STEPS.length - 1 ? '<span class="bp-arrow" aria-hidden="true">→</span>' : ''}
    </div>`).join('')}</div>`;
}

function roles() {
  return `<div class="grid g-4">${ROLE_BOUNDARY_CARDS.map(c => `
    <div class="card bp-role">
      <span class="bp-ico" aria-hidden="true">${ROLE_ICO[c.iconKey] || '◇'}</span>
      <h3>${esc(c.title)}</h3><div class="small muted">${esc(c.subtitle)}</div>
      <p>${esc(c.description)}</p>
    </div>`).join('')}</div>
    <div class="alert alert-gold mt"><strong>責任邊界</strong><p>本系統只做流程展示與前期試算，不構成正式法律意見或稅務申報依據；遺囑、信託契約與稅務申報一律轉介合作執業律師、會計師與地政士。</p></div>`;
}

export function render(el) {
  const tab = tabFromHash();
  const body = tab === 'roadmap' ? roadmap() : tab === 'roles' ? roles() : comparison();
  el.innerHTML = `
    ${pageHead('AI BLUEPRINT', 'AI 架構與落地藍圖', '這頁回答「AI 用在哪裡、哪些刻意不用 AI」：四階段流程對照、從 Demo 到企業落地的三步藍圖，以及 AI 與執業專家的分工邊界。',
      '<button class="btn" data-ai-deepdive="collect">階段 1 AI 深化</button><button class="btn" data-ai-deepdive="audit">階段 2 AI 深化</button><button class="btn" data-ai-deepdive="sandbox">階段 3 AI 深化</button>')}
    <div class="tabs" role="tablist" aria-label="AI 架構、落地藍圖與專業邊界">${TABS.map(([k, t, s]) => `<a class="tab bp-tab" role="tab" href="#/blueprint?tab=${k}" aria-selected="${tab === k}"><span>${t}</span><small>${s}</small></a>`).join('')}</div>
    <section role="tabpanel">${body}</section>`;
}
