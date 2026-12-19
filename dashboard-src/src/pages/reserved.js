import { update, scenario, DEFAULT_SANDBOX } from '../core/store.js';
import { esc, fmt, wan, pageHead, srcButtons } from '../core/ui.js';
import { rebalanceCustomShares } from '../domain/reserved-share.js';

const MODES = [
  ['initial', '長輩原意'],
  ['advisor', '顧問合規方案'],
  ['statutory', '法定應繼分均分'],
  ['custom', '自訂比例']
];

function setOpt(patch, log) {
  update(s => (s.sandbox[s.caseId] = { ...DEFAULT_SANDBOX, ...s.sandbox[s.caseId], ...patch }), log);
}

export function render(el) {
  const sc = scenario();
  const { reserved: r, opts, caseData } = sc;
  const mode = r.allocationSource === 'statutory_fallback' ? 'statutory' : r.allocationSource;
  const maxPct = Math.max(100 / Math.max(1, r.heirs.length) * 2.2, ...r.heirs.map(h => h.pct), r.floorPct * 2);

  el.innerHTML = `
    ${pageHead('RESERVED SHARE', '特留分合規檢核', `依民法 §1144、§1223，特留分為法定應繼分的 1/2。以市價淨值 ${wan(r.marketNetWan)} 計算，目前 ${r.heirs.length} 位繼承人，每人底線 ${fmt(r.floorPct)}%（${wan(r.floorWan)}）。`)}
    ${r.missingIntentDoc ? '<div class="alert alert-warn"><strong>缺件盲區：未繳交分配意願文件</strong><p>無法判讀長輩原意，暫依法定應繼分均分試算。請到文件盤點補件。</p></div>' : ''}

    <section class="grid g-3 mt">
      <div class="card kpi ${r.violated ? 'danger' : 'ok'}"><div class="kpi-label">合規狀態</div><div class="kpi-value">${r.violated ? `侵害 ${r.violatedCount} 人` : '全員達標'}</div></div>
      <div class="card kpi gold"><div class="kpi-label">每人特留分底線</div><div class="kpi-value num">${fmt(r.floorPct)}<small>%</small></div><div class="kpi-foot">${wan(r.floorWan)}</div></div>
      <div class="card kpi"><div class="kpi-label">市價淨值（特留分基數）</div><div class="kpi-value num">${fmt(r.marketNetWan)}<small>萬</small></div><div class="kpi-foot">${r.marketNetWan !== r.baselineMarketNetWan ? `全件基準 ${wan(r.baselineMarketNetWan)}` : '已扣除負債'}</div></div>
    </section>

    <section class="card mt">
      <div class="card-head"><h2>分配方案</h2>
        <div class="seg" role="group" aria-label="分配方案">${MODES.map(([k, l]) => `<button data-mode="${k}" aria-pressed="${mode === k}" ${r.missingIntentDoc && k !== 'statutory' ? 'disabled' : ''}>${l}</button>`).join('')}</div>
      </div>
      <div role="list">
        ${r.heirs.map(h => `
          <div class="share-row" role="listitem">
            <div><strong>${esc(h.label)}</strong>${h.violated ? ' <span class="pill pill-danger">低於底線</span>' : ''}</div>
            <div class="share-track" aria-hidden="true">
              <div class="share-fill ${h.violated ? 'bad' : ''}" style="width:${Math.min(100, (h.pct / maxPct) * 100)}%"></div>
              <div class="share-floor" style="left:${(r.floorPct / maxPct) * 100}%" title="特留分底線"></div>
            </div>
            <div class="num r"><strong>${wan(h.assignedWan)}</strong>（${fmt(h.pct)}%）</div>
          </div>
          ${mode === 'custom' ? `<input type="range" min="0" max="100" step="0.5" value="${h.pct}" data-heir="${h.id}" aria-label="${esc(h.label)}比例" />` : ''}`).join('')}
      </div>
      <div class="legend"><span><i style="background:var(--navy-3)"></i>分配額</span><span><i style="background:var(--danger)"></i>低於底線</span><span><i style="background:var(--gold)"></i>特留分底線</span></div>
      ${mode === 'custom' ? '<p class="small muted">拖拉滑桿即時聯動，其餘繼承人依原比例分攤，總和恆為 100%。</p>' : ''}
      ${srcButtons(['tw-civil-art1144', 'tw-civil-art1223'])}
    </section>

    <section class="grid g-2 mt">
      <div class="card">
        <h3 style="margin-top:0">長輩原意與顧問方案對照</h3>
        <div class="table-wrap"><table><thead><tr><th>繼承人</th><th class="r">原意</th><th class="r">顧問方案</th></tr></thead><tbody>
          ${caseData.heirs.map(h => `<tr><td>${esc(h.label)}</td><td class="r num">${wan(h.initialWan)}</td><td class="r num">${wan(h.advisorWan)}</td></tr>`).join('')}
        </tbody></table></div>
        <p class="small muted mt">家庭人數調整後，系統依原意比例與底線動態重建分配。</p>
      </div>
      <div class="card">
        <h3 style="margin-top:0">提醒</h3>
        <ul class="small">
          <li>特留分是法律保障的最低份額，遺囑無法排除。</li>
          <li>子女對父母有重大虐待或侮辱，可依民法第 1145 條由父母表示不得繼承，須由律師評估舉證。</li>
          <li>有配偶、0 子女時，須排查父母或兄弟姊妹（第二、三順位）。</li>
        </ul>
        <div class="row"><a class="btn" href="#/sandbox">調整家庭條件</a><a class="btn btn-primary" href="#/dispatch">查看律師派工 →</a></div>
      </div>
    </section>`;

  el.querySelectorAll('[data-mode]').forEach(b =>
    b.addEventListener('click', () => {
      const m = b.dataset.mode;
      const patch = { allocationMode: m, enableAdvisorAllocation: m === 'advisor' };
      if (m === 'custom' && !opts.customShares) patch.customShares = Object.fromEntries(r.heirs.map(h => [h.id, h.pct]));
      setOpt(patch, `分配方案：${MODES.find(x => x[0] === m)[1]}`);
    })
  );
  el.querySelectorAll('[data-heir]').forEach(i =>
    i.addEventListener('change', () => {
      const ids = r.heirs.map(h => h.id);
      const cur = Object.fromEntries(r.heirs.map(h => [h.id, h.pct]));
      setOpt({ customShares: rebalanceCustomShares(cur, i.dataset.heir, Number(i.value), ids), allocationMode: 'custom' }, '調整自訂分配比例');
    })
  );
}
