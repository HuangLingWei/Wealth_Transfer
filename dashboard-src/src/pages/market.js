import { WEALTH, CASES, update } from '../core/store.js';
import { esc, fmt, pageHead } from '../core/ui.js';

function chart() {
  const W = 760, H = 340, L = 56, R = 20, T = 20, B = 40;
  const max = 10500;
  const x = i => L + (i * (W - L - R)) / (WEALTH.deciles.length - 1);
  const y = v => T + (1 - Math.min(v, max) / max) * (H - T - B);
  const pts = WEALTH.deciles.map((d, i) => `${x(i)},${y(d.netWorthWan)}`).join(' ');
  const colors = { gold: 'var(--gold)', navy: 'var(--navy-3)', danger: 'var(--danger)' };
  const ticks = [0, 2500, 5000, 7500, 10000];
  const cases = Object.values(CASES);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="全台十分位淨值曲線與稅率警戒線">
    ${ticks.map(t => `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" stroke="var(--border)"/><text x="${L - 8}" y="${y(t) + 4}" font-size="11" text-anchor="end" fill="var(--muted)">${fmt(t)}</text>`).join('')}
    ${WEALTH.thresholds.map(t => `<line x1="${L}" x2="${W - R}" y1="${y(t.amountWan)}" y2="${y(t.amountWan)}" stroke="${colors[t.colorToken]}" stroke-dasharray="5 4" stroke-width="1.5"/>`).join('')}
    <polyline points="${pts}" fill="none" stroke="var(--navy-2)" stroke-width="3"/>
    ${WEALTH.deciles.map((d, i) => `<circle cx="${x(i)}" cy="${y(d.netWorthWan)}" r="4" fill="var(--navy-2)"><title>${d.label}：${fmt(d.netWorthWan)} 萬</title></circle><text x="${x(i)}" y="${H - 18}" font-size="11" text-anchor="middle" fill="var(--muted)">D${i + 1}</text>`).join('')}
    ${cases.map((c, i) => `<g><circle cx="${W - R - 60 - i * 110}" cy="${y(c.marketTotalWan)}" r="7" fill="var(--gold)" stroke="#fff" stroke-width="2"/><text x="${W - R - 60 - i * 110}" y="${y(c.marketTotalWan) - 12}" font-size="12" font-weight="700" text-anchor="middle" fill="currentColor">${esc(c.shortLabel.split('｜')[0])} ${esc(c.amountLabel)}</text></g>`).join('')}
  </svg>`;
}

export function render(el) {
  const w = WEALTH;
  el.innerHTML = `
    ${pageHead('MARKET EVIDENCE', '台灣家庭財富分布與雙在地案例座標', '依主計總處《家庭財富分配統計》與財政部 115 年遺產稅公告，鎖定 3,000 萬～1 億元最缺乏中立顧問服務的準高資產家庭。')}
    <section class="grid g-4">
      <div class="card kpi"><div class="kpi-label">全台每戶淨值中位數</div><div class="kpi-value num">${fmt(w.medianWan)}<small>萬</small></div><div class="kpi-foot">主計總處家庭財富統計</div></div>
      <div class="card kpi gold"><div class="kpi-label">前 20% 家庭財富門檻</div><div class="kpi-value num">2,134<small>萬</small></div><div class="kpi-foot">115 年家庭情境門檻約 2,136 萬</div></div>
      <div class="card kpi"><div class="kpi-label">最高 20% 平均淨值</div><div class="kpi-value num">${fmt(w.top20MeanWan)}<small>萬</small></div><div class="kpi-foot">掌握全台 ${w.top20SharePct}% 總財富</div></div>
      <div class="card kpi gold"><div class="kpi-label">已進行規劃／正在考慮</div><div class="kpi-value num">${w.planningPct}% / ${w.consideringPct}%</div><div class="kpi-foot">${esc(w.planningSource)}</div></div>
    </section>
    <section class="card mt chart">
      <div class="card-head"><h2>全台十分位淨值曲線（D1～D9）與稅率警戒線</h2><span class="sub">單位：萬元</span></div>
      ${chart()}
      <div class="legend">${w.thresholds.map(t => `<span><i style="background:${t.colorToken === 'gold' ? 'var(--gold)' : t.colorToken === 'navy' ? 'var(--navy-3)' : 'var(--danger)'}"></i>${esc(t.label)}</span>`).join('')}</div>
      <p class="small muted">資料來源：${esc(w.source)}</p>
    </section>
    <section class="grid g-2 mt">
      ${Object.values(CASES).map(c => `<article class="card">
        <div class="row between"><span class="pill pill-gold">${esc(c.tagLabel)}</span><strong class="num">${esc(c.amountLabel)}</strong></div>
        <h3>${esc(c.title)}</h3><p class="small muted">${esc(c.familyDesc)}</p>
        <button class="btn btn-primary" data-go="${c.id}">以此案例進入流程 →</button></article>`).join('')}
    </section>
    <section class="card mt">
      <h3 style="margin-top:0">三大傳承現場斷點</h3>
      <ol><li><strong>文件散落：</strong>房地、股票、保單得跨機構調閱，容易漏件。</li>
      <li><strong>銷售立場衝突：</strong>銀行理專與保險通路仰賴抽佣，客戶難信中立性。</li>
      <li><strong>專業碎片無總包：</strong>律師、會計師、地政士各看一角，欠缺整合窗口。</li></ol>
    </section>`;
  el.querySelectorAll('[data-go]').forEach(b =>
    b.addEventListener('click', () => { update(s => (s.caseId = b.dataset.go), `切換為 ${CASES[b.dataset.go].shortLabel}`); location.hash = '#/collect'; })
  );
}
