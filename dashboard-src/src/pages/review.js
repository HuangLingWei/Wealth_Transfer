import { state, update, scenario, markTour } from '../core/store.js';
import { esc, fmt, wan, LEVEL, pageHead, download, toast, stamp } from '../core/ui.js';
import { buildBatchId } from '../domain/audit-batch.js';

const STATUS = [
  ['confirm', '確認紅旗'],
  ['followup', '需補件／轉介'],
  ['dismiss', '不採納 AI 初判']
];

function reviewOf(caseId, batchId) {
  const r = state.review[caseId] || {};
  return r.batchId === batchId ? r : { batchId, decisions: {}, overall: { status: '', note: '' } };
}

function buildReport(sc, batch, rv) {
  return {
    schema: 'chengdian.advisor-review/v1',
    caseId: sc.caseData.id,
    caseLabel: sc.caseData.shortLabel,
    batchId: batch.batchId,
    exportedAt: new Date().toISOString(),
    calculation: {
      taxWan: sc.display.taxWan,
      completeTaxWan: sc.complete.taxWan,
      taxDiffWan: sc.missingDocDelta.taxDiffWan,
      liquidityGapWan: sc.display.liquidityGapWan,
      rateLabel: sc.display.rateLabel,
      formula: sc.display.formulaSteps
    },
    reservedShare: { violated: sc.reserved.violated, floorPct: sc.reserved.floorPct, heirs: sc.reserved.heirs },
    flags: batch.flags.map(f => ({ ...f, decision: rv.decisions[f.id] || null })),
    overall: rv.overall,
    disclaimer: sc.caseData.disclaimer
  };
}

function reportHtml(rep) {
  const row = (a, b) => `<tr><td>${esc(a)}</td><td style="text-align:right">${b}</td></tr>`;
  return `<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>顧問覆核報告｜${esc(rep.caseLabel)}</title>
  <style>body{font-family:'Noto Sans TC','Microsoft JhengHei',sans-serif;max-width:820px;margin:32px auto;color:#142033;line-height:1.7;padding:0 16px}h1{font-size:24px;border-bottom:3px solid #c8a23e;padding-bottom:8px}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #e3e7ee;padding:6px 8px;text-align:left}.flag{border-left:4px solid #c0392b;padding:8px 12px;margin:10px 0;background:#f8f9fb}small{color:#6b778c}</style></head><body>
  <h1>承典家族資產傳承顧問｜顧問覆核報告</h1>
  <p>${esc(rep.caseLabel)}・稽核批次 ${esc(rep.batchId)}・匯出 ${new Date(rep.exportedAt).toLocaleString('zh-TW')}</p>
  <h2>程式試算（民國 115 年）</h2><table>${rep.calculation.formula.map(s => row(s.label, `${fmt(s.amountWan)} 萬`)).join('')}${row('全件基準差額', `${fmt(rep.calculation.taxDiffWan)} 萬`)}${row('繳稅現金缺口', `${fmt(rep.calculation.liquidityGapWan)} 萬`)}</table>
  <h2>稽核紅旗與顧問決定</h2>${rep.flags.map(f => `<div class="flag"><strong>${esc(f.title)}</strong><br>${esc(f.detail)}<br><b>決定：</b>${esc(STATUS.find(s => s[0] === f.decision?.status)?.[1] || '未填')}　<b>理由：</b>${esc(f.decision?.note || '—')}</div>`).join('')}
  <h2>總結</h2><p><b>${esc(rep.overall.status === 'approve' ? '同意放行' : rep.overall.status === 'hold' ? '暫緩，待補件' : '未填')}</b>：${esc(rep.overall.note || '—')}</p>
  <p><small>${esc(rep.disclaimer)}</small></p></body></html>`;
}

export function render(el) {
  const sc = scenario();
  const { caseData, missing } = sc;
  const currentId = buildBatchId(caseData.id, missing, caseData);
  const batch = state.batches[caseData.id];
  const valid = batch && batch.batchId === currentId;

  if (!valid) {
    el.innerHTML = `${pageHead('ADVISOR REVIEW', '顧問覆核報告', '顧問核對證據，記錄判斷與理由，匯出含稽核及試算的覆核報告。')}
      <div class="card"><div class="empty">
        <h2 style="margin-top:0">${batch ? '目前的稽核批次已失效' : '尚未匯入稽核批次'}</h2>
        <p>${batch ? `已匯入批次 ${esc(batch.batchId)}，但文件狀態已變動（目前應為 ${currentId}）。` : '覆核需要與目前文件狀態一致的稽核批次。'}</p>
        <a class="btn btn-primary" href="#/batches">前往稽核批次交接 →</a>
      </div></div>`;
    return;
  }

  const rv = reviewOf(caseData.id, batch.batchId);
  const done = batch.flags.filter(f => rv.decisions[f.id]?.status).length;
  const save = (mut, log) => update(s => {
    const cur = reviewOf(s.caseId, batch.batchId);
    mut(cur);
    s.review[s.caseId] = cur;
  }, log);

  el.innerHTML = `
    ${pageHead('ADVISOR REVIEW', '顧問覆核報告', `稽核批次 ${esc(batch.batchId)}。逐筆確認 AI 紅旗並寫下理由，完成後匯出覆核報告。`,
      `<button class="btn" id="printBtn">列印</button><button class="btn" id="exportJson">匯出 JSON</button><button class="btn btn-primary" id="exportHtml">匯出覆核報告</button>`)}
    <section class="grid g-4">
      <div class="card kpi gold"><div class="kpi-label">預估遺產稅</div><div class="kpi-value num">${wan(sc.display.taxWan)}</div><div class="kpi-foot">全件基準差額 ${fmt(sc.missingDocDelta.taxDiffWan)} 萬</div></div>
      <div class="card kpi"><div class="kpi-label">覆核進度</div><div class="kpi-value num">${done}<small>/ ${batch.flags.length}</small></div><div class="bar mt"><span style="width:${batch.flags.length ? (done / batch.flags.length) * 100 : 100}%"></span></div></div>
      <div class="card kpi ${sc.display.liquidityGapWan > 0 ? 'danger' : 'ok'}"><div class="kpi-label">現金缺口</div><div class="kpi-value num">${wan(sc.display.liquidityGapWan)}</div></div>
      <div class="card kpi ${rv.overall.status === 'approve' ? 'ok' : ''}"><div class="kpi-label">總結決定</div><div class="kpi-value" style="font-size:20px">${rv.overall.status === 'approve' ? '同意放行' : rv.overall.status === 'hold' ? '暫緩' : '未填'}</div></div>
    </section>
    <section class="stack mt">
      ${batch.flags.map(f => {
        const d = rv.decisions[f.id] || {};
        return `<article class="flag ${esc(f.level)}">
          <span class="pill ${(LEVEL[f.level] || LEVEL.warn).pill}">${(LEVEL[f.level] || LEVEL.warn).label}</span>
          <h4 style="margin-top:6px">${esc(f.title)}</h4><p>${esc(f.detail)}</p>
          <div class="grid g-2 mt">
            <div class="seg" role="group" aria-label="決定">${STATUS.map(([k, l]) => `<button data-flag="${esc(f.id)}" data-status="${k}" aria-pressed="${d.status === k}">${l}</button>`).join('')}</div>
            <label class="field"><span class="sr-only">理由</span><input id="note-${esc(f.id)}" data-note="${esc(f.id)}" value="${esc(d.note || '')}" placeholder="覆核理由（例如：已請會計師核對婚前財產）" /></label>
          </div>
        </article>`;
      }).join('')}
    </section>
    <section class="card mt">
      <h3 style="margin-top:0">總結</h3>
      <div class="grid g-2">
        <div class="seg" role="group" aria-label="總結決定">
          <button data-overall="approve" aria-pressed="${rv.overall.status === 'approve'}">同意放行</button>
          <button data-overall="hold" aria-pressed="${rv.overall.status === 'hold'}">暫緩，待補件</button>
        </div>
        <label class="field"><span class="sr-only">總結理由</span><input id="overallNote" value="${esc(rv.overall.note || '')}" placeholder="總結理由" /></label>
      </div>
    </section>`;

  el.querySelectorAll('[data-status]').forEach(b =>
    b.addEventListener('click', () => save(r => (r.decisions[b.dataset.flag] = { ...(r.decisions[b.dataset.flag] || {}), status: b.dataset.status }), `覆核決定：${b.textContent}`))
  );
  el.querySelectorAll('[data-note]').forEach(i =>
    i.addEventListener('change', () => save(r => (r.decisions[i.dataset.note] = { ...(r.decisions[i.dataset.note] || {}), note: i.value.slice(0, 300) })))
  );
  el.querySelectorAll('[data-overall]').forEach(b =>
    b.addEventListener('click', () => save(r => (r.overall = { ...r.overall, status: b.dataset.overall }), `總結決定：${b.textContent}`))
  );
  el.querySelector('#overallNote').addEventListener('change', e => save(r => (r.overall = { ...r.overall, note: e.target.value.slice(0, 500) })));

  const rep = () => buildReport(sc, batch, reviewOf(caseData.id, batch.batchId));
  el.querySelector('#exportJson').addEventListener('click', () => { download(`advisor-review-${caseData.id}-${stamp()}.json`, JSON.stringify(rep(), null, 2)); markTour('reviewed'); update(() => {}, '匯出覆核報告 JSON'); toast('覆核報告匯出成功'); });
  el.querySelector('#exportHtml').addEventListener('click', () => { download(`顧問覆核報告-${caseData.id}-${stamp()}.html`, reportHtml(rep()), 'text/html'); markTour('reviewed'); update(() => {}, '匯出覆核報告'); toast('覆核報告匯出成功'); });
  el.querySelector('#printBtn').addEventListener('click', () => window.print());
}
