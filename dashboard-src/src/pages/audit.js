import { scenario, markTour } from '../core/store.js';
import { esc, fmt, wan, LEVEL, pageHead, srcButtons } from '../core/ui.js';
import { aiDeepDiveButton } from '../core/ai-deepdive.js';
import { redactPiiText } from '../domain/pii-gateway.js';

const TABS = [
  ['flags', '2.3 法稅紅旗與缺件盲區'],
  ['pii', '2.1 個資預脫敏'],
  ['valuation', '2.2 市價與稅法估價'],
  ['hitl', '2.4 資深顧問人工覆核']
];
let levelFilter = 'all';
let piiText = '林Ｏ國 身分證 A123456789，手機 0912-345-678，臺灣銀行帳號 004123456789012。\n前年匯給長子頭期款 300 萬，另有 64 歲一次躉繳壽險。';

const CAT = { real_estate: '不動產', stock: '上市櫃股票', cash: '現金存款', insurance_risk: '人身保險', gift_2yr: '2 年內贈與', company_equity: '未上市股權' };

function tabFromHash() {
  const m = location.hash.match(/tab=(\w+)/);
  return m && TABS.some(t => t[0] === m[1]) ? m[1] : 'flags';
}

function piiResult() {
  const r = redactPiiText(piiText);
  return `<h3>遮罩結果</h3><pre>${esc(r.redactedText)}</pre>
    ${r.redactions.length ? `<div class="table-wrap"><table><thead><tr><th>類型</th><th>原始</th><th>遮罩後</th></tr></thead><tbody>
      ${r.redactions.map(x => `<tr><td>${esc(x.label)}</td><td class="muted">${esc(x.original.replace(/./g, '•'))}</td><td><strong>${esc(x.masked)}</strong></td></tr>`).join('')}
    </tbody></table></div>` : '<div class="empty">沒有偵測到身分證、手機或帳號</div>'}
    ${r.riskHints.length ? `<h3 class="mt">規則法源提示</h3><div class="stack">${r.riskHints.map(h => `<div class="flag warn"><p>${esc(h.title)}</p>${srcButtons([h.sourceId])}</div>`).join('')}</div>` : ''}`;
}

export function render(el) {
  const sc = scenario();
  const { caseData, missing, counts } = sc;
  const miss = new Set(missing);
  const tab = tabFromHash();
  if (missing.length) markTour('audited');

  let body = '';
  if (tab === 'flags') {
    const flags = sc.flags.filter(f => levelFilter === 'all' || f.level === levelFilter);
    body = `
      <div class="row between"><div class="seg" role="group" aria-label="依等級篩選">
        ${[['all', `全部 ${sc.flags.length}`], ['danger', `高風險 ${counts.danger}`], ['blindspot', `缺件盲區 ${counts.blindspot}`], ['warn', `法規留意 ${counts.warn}`], ['ok', `已控管 ${counts.ok}`]]
          .map(([k, l]) => `<button data-level="${k}" aria-pressed="${levelFilter === k}">${l}</button>`).join('')}
      </div><span class="small muted">紅旗隨文件狀態、家庭條件與沙盤策略即時重算</span></div>
      <div class="stack mt">${flags.length ? flags.map(f => `
        <div class="flag ${f.level}">
          <div class="row between"><span class="pill ${LEVEL[f.level].pill}">${LEVEL[f.level].label}</span>${f.relatedDocId ? `<a class="small" href="#/collect">前往補件 →</a>` : ''}</div>
          <h4 style="margin-top:6px">${esc(f.title)}</h4><p>${esc(f.detail)}</p>${srcButtons(f.sources)}
        </div>`).join('') : '<div class="empty">此等級沒有項目</div>'}</div>`;
  } else if (tab === 'pii') {
    body = `<div class="grid g-2">
      <div class="card">
        <div class="card-head"><h3>本機遮罩紀錄</h3><span class="pill pill-ok">${caseData.piiLogs.length} 欄位</span></div>
        <div class="table-wrap"><table><thead><tr><th>文件</th><th>欄位</th><th>遮罩後</th><th>處理</th></tr></thead><tbody>
          ${caseData.piiLogs.map(p => `<tr><td>${esc(p.doc)}</td><td>${esc(p.field)}<div class="small muted">${esc(p.rawPattern)}</div></td><td><strong>${esc(p.masked)}</strong></td><td><span class="pill pill-info">${esc(p.action)}</span></td></tr>`).join('')}
        </tbody></table></div>
        <p class="small muted mt">格式遮罩涵蓋已知欄位；地址、公司名稱或跨文件比對仍可能辨識個人，企業端規劃以人工確認處理。</p>
      </div>
      <div class="card">
        <div class="card-head"><h3>現場實測盒</h3><span class="sub">輸入假身分證、手機或帳號</span></div>
        <label class="field"><span class="sr-only">測試文字</span><textarea id="piiInput" spellcheck="false">${esc(piiText)}</textarea></label>
        <div id="piiOut" class="mt">${piiResult()}</div>
      </div></div>`;
  } else if (tab === 'valuation') {
    const rows = caseData.assets;
    const incl = rows.filter(a => !miss.has(a.sourceDocId));
    const sum = k => incl.reduce((s, a) => s + (Number(a[k]) || 0), 0);
    body = `<div class="table-wrap"><table>
      <thead><tr><th>資產</th><th>類別</th><th class="r">市價</th><th class="r">計稅值</th><th class="r">落差</th><th>來源文件</th></tr></thead>
      <tbody>${rows.map(a => {
        const m = miss.has(a.sourceDocId);
        const doc = caseData.documents.find(d => d.id === a.sourceDocId);
        return `<tr class="${m ? 'is-missing' : ''}"><td><strong>${esc(a.name)}</strong></td><td>${CAT[a.category] || esc(a.category)}</td>
          <td class="r num">${fmt(a.marketWan)}</td><td class="r num">${fmt(a.taxWan)}</td><td class="r num">${fmt(a.marketWan - a.taxWan)}</td>
          <td>${m ? '<span class="pill pill-danger">缺件・未計入</span>' : esc(doc ? doc.name : '')}</td></tr>`;
      }).join('')}
      ${(caseData.debts || []).map(d => `<tr class="${miss.has(d.sourceDocId) ? 'is-missing' : ''}"><td><strong>${esc(d.name)}</strong></td><td>負債</td><td class="r num">-${fmt(d.amountWan)}</td><td class="r num">-${fmt(d.amountWan)}</td><td class="r">—</td><td>${miss.has(d.sourceDocId) ? '<span class="pill pill-danger">缺件・無法扣除</span>' : '遺贈稅法 §17 扣除'}</td></tr>`).join('')}
      <tr class="em"><td>計入合計（資產）</td><td></td><td class="r num">${fmt(sum('marketWan'))}</td><td class="r num">${fmt(sum('taxWan'))}</td><td class="r num">${fmt(sum('marketWan') - sum('taxWan'))}</td><td></td></tr>
      </tbody></table></div>
      <p class="small muted mt">單位：萬元。不動產以土地公告現值＋房屋評定價格計稅（遺贈稅法 §10），特留分則以市價淨值計算。</p>${srcButtons(['tw-egta-art10'])}`;
  } else {
    body = `<div class="stack">${caseData.advisorHitl.map(h => `
      <div class="card">
        <h3 style="margin:0 0 10px">${esc(h.topic)}</h3>
        <div class="grid g-2">
          <div class="alert alert-info"><strong>AI 初判</strong><p>${esc(h.aiDraft)}</p></div>
          <div class="alert alert-gold"><strong>資深顧問覆核</strong><p>${esc(h.advisorFix)}</p></div>
        </div>${srcButtons(h.sources)}
      </div>`).join('')}
      <div class="row"><a class="btn btn-primary" href="#/review">前往填寫覆核決定 →</a></div></div>`;
  }

  el.innerHTML = `
    ${pageHead('STAGE 2', '本機 AI 法稅稽核', '文件先在本機遮罩，再交離線 AI 稽核：整理證據、初篩紅旗並連結官方法源；金額由確定性規則計算，顧問覆核判斷。公開站未串接即時 AI。',
      `${aiDeepDiveButton('audit')}<a class="btn" href="#/intake">文件接收與證據鏈</a><a class="btn" href="#/batches">稽核批次交接</a><a class="btn btn-primary" href="#/sandbox">下一步：顧問沙盤 →</a>`)}
    <section class="grid g-4">
      <div class="card kpi danger"><div class="kpi-label">高風險紅旗</div><div class="kpi-value num">${counts.danger}</div></div>
      <div class="card kpi"><div class="kpi-label">缺件盲區</div><div class="kpi-value num">${counts.blindspot}</div></div>
      <div class="card kpi gold"><div class="kpi-label">法規留意</div><div class="kpi-value num">${counts.warn}</div></div>
      <div class="card kpi ok"><div class="kpi-label">已控管</div><div class="kpi-value num">${counts.ok}</div></div>
    </section>
    <div class="tabs mt" role="tablist">${TABS.map(([k, l]) => `<a class="tab" role="tab" href="#/audit?tab=${k}" aria-selected="${tab === k}">${l}</a>`).join('')}</div>
    <section role="tabpanel">${body}</section>`;

  el.querySelectorAll('[data-level]').forEach(b => b.addEventListener('click', () => { levelFilter = b.dataset.level; render(el); }));
  const input = el.querySelector('#piiInput');
  if (input) {
    input.addEventListener('input', () => {
      piiText = input.value;
      el.querySelector('#piiOut').innerHTML = piiResult();
    });
  }
}
