import { state, update, scenario, CASES, WEALTH, snapshot, restore, markTour } from '../core/store.js';
import { esc, fmt, wan, signed, LEVEL, toast } from '../core/ui.js';

function taxBars(sc) {
  const c = sc.complete;
  const d = sc.display;
  const max = Math.max(c.taxWan, d.taxWan, c.availableCashWan, 1) * 1.15;
  const rows = [
    { label: '全件基準稅額', v: c.taxWan, color: 'var(--navy-3)' },
    { label: '依手上文件試算', v: d.taxWan, color: sc.missingDocDelta.hasMissingDocs ? 'var(--danger)' : 'var(--navy-3)' },
    { label: '可用現金稅源', v: d.availableCashWan, color: 'var(--gold)' }
  ];
  const W = 560, rowH = 46;
  return `<svg viewBox="0 0 ${W} ${rows.length * rowH + 10}" role="img" aria-label="稅額與現金比較長條圖">
    ${rows
      .map((r, i) => {
        const w = Math.max(2, (r.v / max) * (W - 220));
        const y = i * rowH + 8;
        return `<text x="0" y="${y + 19}" font-size="13" fill="currentColor">${esc(r.label)}</text>
          <rect x="130" y="${y + 4}" width="${w}" height="22" rx="4" fill="${r.color}"></rect>
          <text x="${136 + w}" y="${y + 20}" font-size="13" font-weight="700" fill="currentColor">${fmt(r.v)} 萬</text>`;
      })
      .join('')}
  </svg>`;
}


// 主視覺：以全台淨值十分位曲線（D1～D9）＋兩個案例座標繪成的抽象山脊
function smooth(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}
function heroArt() {
  const W = 1600, H = 400;
  const vals = [...WEALTH.deciles.map(d => d.netWorthWan), ...Object.values(CASES).map(c => c.marketTotalWan).sort((a, b) => a - b)];
  const max = Math.sqrt(Math.max(...vals));
  const ridge = (lift, spread, offset) =>
    vals.map((v, i) => [offset + (i / (vals.length - 1)) * (W - offset * 2) * spread + (i ? 0 : 0), H - 30 - (Math.sqrt(v) / max) * (H - 70) * lift]);
  const close = d => `${d} L${W},${H} L0,${H} Z`;
  const back = ridge(1, 1, 0);
  const mid = ridge(0.82, 1, 40);
  const front = ridge(0.55, 1, 90);
  const peaks = back.slice(-4);
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="全台家庭淨值分布抽象主視覺">
    <defs>
      <linearGradient id="sky" x1="0" x2="1"><stop offset="0" stop-color="#c8bfae"/><stop offset=".55" stop-color="#d9cfb8"/><stop offset="1" stop-color="#f4c430"/></linearGradient>
      <linearGradient id="gold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f4c430"/><stop offset="1" stop-color="#e8b520"/></linearGradient>
      <pattern id="streak" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect width="22" height="22" fill="url(#gold)"/><rect width="8" height="22" fill="#b8c8d0" opacity=".85"/></pattern>
    </defs>
    <rect width="${W}" height="${H}" y="60" fill="url(#sky)"/>
    <path d="${close(smooth(back))}" fill="#b8c8d0"/>
    <path d="${close(smooth(mid))}" fill="url(#streak)"/>
    <path d="${close(smooth(front))}" fill="#efe7d4" opacity=".92"/>
    <g stroke="#f6efdf" stroke-width="2.2" fill="none" stroke-linecap="round">
      ${peaks.map((p, i) => `<path d="M${120 + i * 380},${H} L${p[0]},${p[1] + 8}"/>`).join('')}
      <path d="${smooth(back.map(([x, y]) => [x, y - 6]))}" opacity=".7"/>
    </g>
    <g fill="#f6efdf">${peaks.map(p => `<path d="M${p[0]},${p[1] - 6} l-8,16 h16 z"/>`).join('')}</g>
  </svg>`;
}

function ago(iso) {
  if (!iso) return '剛剛';
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  return m < 1 ? '剛剛' : m < 60 ? `${m} 分鐘前` : m < 1440 ? `${Math.round(m / 60)} 小時前` : `${Math.round(m / 1440)} 天前`;
}

const TOUR = [
  ['picked', '選擇案例，進入文件盤點', '從案例 A：雙北退休家庭開始', 'collect'],
  ['simulated', '模擬缺件', '把「近 2 年大額匯款紀錄」設為未繳交', 'collect'],
  ['audited', '查看缺件提醒與法規依據', '到法稅稽核看紅旗，點 § 開啟法源', 'audit'],
  ['recalculated', '比較補件前後', '到試算沙盤按「一鍵補齊缺件重算」', 'sandbox'],
  ['reviewed', '匯出顧問覆核報告（進階）', '匯入同批次稽核，填寫決定後匯出', 'batches']
];

function tourCard() {
  if (state.tourDismissed) return '';
  const done = TOUR.filter(t => state.tour[t[0]]).length;
  const nextIdx = TOUR.findIndex(t => !state.tour[t[0]]);
  return `<section class="card tour mt" aria-label="3 分鐘上手">
    <div class="card-head">
      <div><div class="eyebrow">GET STARTED｜3 分鐘上手</div><h2 style="margin-top:4px">${done === TOUR.length ? '全部完成，你已經走完整個傳承工作流' : '跟著 5 個步驟體驗整個工作流'}</h2></div>
      <div class="row"><span class="pill ${done === TOUR.length ? 'pill-ok' : 'pill-gold'}">${done} / ${TOUR.length}</span><button class="btn btn-sm btn-ghost" id="tourHide">${done === TOUR.length ? '關閉' : '稍後再說'}</button></div>
    </div>
    <div class="bar"><span style="width:${(done / TOUR.length) * 100}%"></span></div>
    <ol class="tour-list">
      ${TOUR.map((t, i) => `<li class="${state.tour[t[0]] ? 'done' : i === nextIdx ? 'next' : ''}">
        <a href="#/${t[3]}"><span class="tour-dot" aria-hidden="true">${state.tour[t[0]] ? '✓' : i + 1}</span>
        <span><strong>${t[1]}</strong><small>${t[2]}</small></span>${i === nextIdx ? '<span class="pill pill-navy">下一步</span>' : ''}</a></li>`).join('')}
    </ol>
  </section>`;
}

export function render(el) {
  const sc = scenario();
  const { caseData, display, complete, missingDocDelta: delta, counts, reserved } = sc;
  const docs = caseData.documents.length;
  const received = docs - sc.missing.length;
  const steps = [
    { n: '01', t: '文件盤點', s: `${received} / ${docs} 份已收`, href: 'collect', st: sc.missing.length ? 'attn' : 'done' },
    { n: '02', t: '本機遮罩', s: `${caseData.piiLogs.length} 個欄位已遮罩`, href: 'audit?tab=pii', st: 'done' },
    { n: '03', t: 'AI 證據與紅旗', s: `${counts.danger} 高風險・${counts.blindspot} 盲區`, href: 'audit', st: counts.danger + counts.blindspot ? 'attn' : 'done' },
    { n: '04', t: '程式試算', s: `預估 ${wan(display.taxWan)}`, href: 'sandbox', st: 'done' },
    { n: '05', t: '顧問覆核', s: `${Object.keys(state.review[caseData.id]?.decisions || {}).length} 筆決定`, href: 'review', st: '' }
  ];
  const topFlags = sc.flags.filter(f => f.level !== 'ok').slice(0, 4);
  const recent = state.log.slice(0, 6);

  el.innerHTML = `
    <section class="hero" aria-label="首頁主視覺">
      <div class="eyebrow">承典 is for 3,000 萬～1 億元的台灣家族</div>
      <h1>以可稽核的法稅證據鏈，守護家族每一分傳承安排</h1>
      <p>AI 整理證據，程式試算，顧問覆核。以下數字依目前案例、文件狀態與沙盤策略即時重算。</p>
      <div class="hero-actions"><a class="btn" href="#/collect">管理文件</a><a class="btn btn-primary" href="#/sandbox">開啟試算沙盤</a></div>
      <div class="hero-art">
        ${heroArt()}
        <a class="float-card" href="#/${delta.hasMissingDocs ? 'collect' : 'sandbox'}" style="text-decoration:none;color:inherit">
          <div class="row"><span class="pill ${delta.hasMissingDocs ? 'pill-danger' : 'pill-info'}">${delta.hasMissingDocs ? '缺件警報' : '試算'}</span><time>${ago(state.log[0]?.t)}</time></div>
          <strong>${esc(caseData.shortLabel)} — 預估遺產稅 ${fmt(display.taxWan)} 萬</strong>
        </a>
      </div>
    </section>

    ${tourCard()}

    <section class="card case-card mt">
      <div>
        <div class="eyebrow">目前案例｜${esc(caseData.tagLabel)}</div>
        <h2>${esc(caseData.title)}</h2>
        <p>${esc(caseData.familyDesc)}</p>
      </div>
      <div class="seg" role="group" aria-label="切換案例">
        ${Object.values(CASES).map(c => `<button data-case="${c.id}" aria-pressed="${c.id === caseData.id}">${esc(c.shortLabel)}</button>`).join('')}
      </div>
    </section>

    <section class="grid g-4 mt" aria-label="關鍵指標">
      <div class="card kpi ${delta.hasMissingDocs ? 'danger' : 'gold'}">
        <div class="kpi-label">預估 115 年遺產稅</div>
        <div class="kpi-value num">${fmt(display.taxWan)}<small>萬</small></div>
        <div class="kpi-foot">${delta.hasMissingDocs ? `全件基準 ${wan(complete.taxWan)}・差額 <span class="delta-up">${signed(delta.taxDiffWan)} 萬（${delta.taxDiffWan > 0 ? '高估' : '低估'}）</span>` : `邊際稅率 ${display.rateLabel}`}</div>
      </div>
      <div class="card kpi ${display.liquidityGapWan > 0 ? 'danger' : 'ok'}">
        <div class="kpi-label">繳稅現金缺口</div>
        <div class="kpi-value num">${fmt(display.liquidityGapWan)}<small>萬</small></div>
        <div class="kpi-foot">可用現金稅源 ${wan(display.availableCashWan)}</div>
      </div>
      <div class="card kpi">
        <div class="kpi-label">文件完成度</div>
        <div class="kpi-value num">${received}<small>/ ${docs}</small></div>
        <div class="bar mt" aria-hidden="true"><span style="width:${(received / docs) * 100}%"></span></div>
      </div>
      <div class="card kpi ${reserved.violated ? 'danger' : 'ok'}">
        <div class="kpi-label">特留分狀態</div>
        <div class="kpi-value">${reserved.violated ? `${reserved.violatedCount} 人低於底線` : '全員達標'}</div>
        <div class="kpi-foot">底線 ${fmt(reserved.floorPct)}%（${wan(reserved.floorWan)}）</div>
      </div>
    </section>

    <section class="card mt">
      <div class="card-head"><h2>三層驗證流程</h2><span class="sub">文件盤點 → 本機遮罩 → AI 證據與紅旗 → 程式試算 → 顧問覆核</span></div>
      <div class="steps">
        ${steps.map(s => `<a class="step ${s.st}" href="#/${s.href}"><b>${s.n}</b><span>${s.t}</span><small>${s.s}</small></a>`).join('')}
      </div>
    </section>

    ${delta.hasMissingDocs ? `
    <div class="alert alert-danger mt" role="alert">
      <strong>缺件警報：${delta.missingCount} 份文件未繳交，試算 ${delta.taxDiffWan > 0 ? '高估' : '低估'} ${wan(Math.abs(delta.taxDiffWan))}</strong>
      <p>依手上文件試算 ${wan(display.taxWan)}，全件基準 ${wan(complete.taxWan)}。</p>
      <div class="row mt"><button class="btn btn-sm btn-primary" id="fixAll">一鍵補齊缺件重算</button><a class="btn btn-sm" href="#/collect">查看缺件</a></div>
    </div>` : ''}

    <section class="grid g-main mt">
      <div class="card">
        <div class="card-head"><h2>稅額與現金稅源</h2><span class="sub">單位：萬元</span></div>
        <div class="chart">${taxBars(sc)}</div>
        <table class="formula mt"><tbody>
          ${display.formulaSteps.map(s => `<tr class="${s.emphasis ? 'em' : ''}"><td>${esc(s.label)}</td><td>${fmt(s.amountWan)} 萬</td></tr>`).join('')}
        </tbody></table>
      </div>
      <div class="card">
        <div class="card-head"><h2>待處理紅旗</h2><a class="btn btn-sm" href="#/audit">全部 ${sc.flags.length} 項</a></div>
        <div class="stack">
          ${topFlags.length ? topFlags.map(f => `<div class="flag ${f.level}"><span class="pill ${LEVEL[f.level].pill}">${LEVEL[f.level].label}</span><h4 class="mt" style="margin-top:6px">${esc(f.title)}</h4></div>`).join('') : '<div class="empty">目前沒有待處理紅旗</div>'}
        </div>
      </div>
    </section>

    <section class="grid g-2 mt">
      <div class="card">
        <div class="card-head"><h2>跨專業派工</h2><a class="btn btn-sm" href="#/dispatch">查看</a></div>
        <div class="stack">${sc.dispatch.map(d => `<div class="row between"><span><span class="pill ${d.priority === 'P0' ? 'pill-danger' : 'pill-info'}">${d.priority}</span> <strong>${esc(d.partyLabel)}</strong></span></div><div class="small muted">${esc(d.task)}</div>`).join('')}</div>
      </div>
      <div class="card">
        <div class="card-head"><h2>最近操作紀錄</h2><span class="sub">只存在這台裝置</span></div>
        ${recent.length ? `<ul class="log">${recent.map(l => `<li><time>${new Date(l.t).toLocaleTimeString('zh-TW', { hour12: false })}</time><span>${esc(l.text)}</span></li>`).join('')}</ul>` : '<div class="empty">尚無操作紀錄。試試到文件盤點「模擬未繳交」。</div>'}
      </div>
    </section>`;

  el.querySelectorAll('[data-case]').forEach(b =>
    b.addEventListener('click', () => update(s => (s.caseId = b.dataset.case), `切換為 ${CASES[b.dataset.case].shortLabel}`))
  );
  el.querySelector('#tourHide')?.addEventListener('click', () => update(s => (s.tourDismissed = true)));
  el.querySelector('#fixAll')?.addEventListener('click', () => {
    const snap = snapshot();
    markTour('recalculated');
    update(s => (s.missing[s.caseId] = []), '一鍵補齊缺件重算');
    toast('已補齊缺件並重算', 'ok', { action: { label: '復原', fn: () => restore(snap) } });
  });
}
