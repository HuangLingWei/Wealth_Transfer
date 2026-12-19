import { state, update, scenario, LEGAL } from '../core/store.js';
import { esc, LEVEL, pageHead, srcButtons, download, readJsonFile, toast, stamp } from '../core/ui.js';
import { buildDeidentifiedCase, buildAuditBatch, validateAuditImport, buildBatchId } from '../domain/audit-batch.js';

let lastError = '';

function accept(sc, json) {
  const res = validateAuditImport(json, sc.caseData, sc.missing, Object.keys(LEGAL));
  if (!res.ok) {
    lastError = res.reason;
    update(() => {}, `拒絕匯入稽核批次：${res.reason.slice(0, 40)}`);
    toast('拒絕匯入：' + res.reason, 'err');
    return;
  }
  lastError = '';
  update(s => (s.batches[s.caseId] = { batchId: json.batchId, importedAt: new Date().toISOString(), agent: json.agent || '', flags: json.flags }), `匯入稽核批次 ${json.batchId}（${res.count} 筆紅旗）`);
  toast(`已匯入同批次稽核：${res.count} 筆紅旗`);
}

export function render(el) {
  const sc = scenario();
  const { caseData, missing } = sc;
  const currentId = buildBatchId(caseData.id, missing, caseData);
  const stored = state.batches[caseData.id];
  const stale = stored && stored.batchId !== currentId;

  el.innerHTML = `
    ${pageHead('LOCAL WORKBENCH', '稽核批次交接', '本機工作台流程：匯出已收文件的脫敏個案 JSON → 交給離線 Agent 稽核 → 匯入同批次稽核 JSON。匯入時核對個案、批次、法源與個資，文件變動後舊批次一律拒絕。')}
    <section class="grid g-3">
      <div class="card kpi gold"><div class="kpi-label">目前文件狀態批次</div><div class="kpi-value num" style="font-size:22px">${currentId}</div><div class="kpi-foot">${caseData.documents.length - missing.length} 份已收・${missing.length} 份缺件</div></div>
      <div class="card kpi ${!stored ? '' : stale ? 'danger' : 'ok'}"><div class="kpi-label">已匯入稽核批次</div><div class="kpi-value num" style="font-size:22px">${stored ? esc(stored.batchId) : '尚未匯入'}</div><div class="kpi-foot">${stored ? (stale ? '文件已變動，此批次已失效' : `與目前文件狀態一致・${new Date(stored.importedAt).toLocaleString('zh-TW')}`) : '請先完成步驟 1～3'}</div></div>
      <div class="card kpi"><div class="kpi-label">紅旗筆數</div><div class="kpi-value num">${stored ? stored.flags.length : 0}</div></div>
    </section>

    <section class="grid g-3 mt">
      <div class="card">
        <div class="eyebrow">STEP 1</div><h3 style="margin:4px 0">匯出脫敏個案</h3>
        <p class="small muted">只含已收文件，預覽文字再跑一次 PII 閘道遮罩。</p>
        <button class="btn btn-primary" id="exportCase">下載脫敏個案 JSON</button>
      </div>
      <div class="card">
        <div class="eyebrow">STEP 2</div><h3 style="margin:4px 0">離線 Agent 稽核</h3>
        <p class="small muted">公開版不連即時 AI，以確定性規則模擬離線 Agent 產出同批次稽核 JSON。</p>
        <div class="row"><button class="btn" id="genBatch">下載示範稽核批次</button><button class="btn btn-gold" id="quickImport">直接匯入示範批次</button></div>
      </div>
      <div class="card">
        <div class="eyebrow">STEP 3</div><h3 style="margin:4px 0">匯入稽核 JSON</h3>
        <p class="small muted">核對資料契約、個案、批次、法源與未遮罩個資。</p>
        <label class="btn btn-primary" for="importFile">選擇 JSON 檔匯入</label>
        <input type="file" id="importFile" accept="application/json,.json" class="sr-only" />
      </div>
    </section>

    ${lastError ? `<div class="alert alert-danger mt" role="alert"><strong>已拒絕匯入</strong><p>${esc(lastError)}</p></div>` : ''}
    ${stale ? `<div class="alert alert-warn mt"><strong>舊批次已失效</strong><p>文件狀態已變更（例如補件），請重新匯出脫敏個案並匯入新批次，顧問才能填寫覆核決定。</p></div>` : ''}

    <section class="card mt">
      <div class="card-head"><h2>已匯入的紅旗</h2>${stored && !stale ? '<a class="btn btn-sm btn-primary" href="#/review">前往顧問覆核 →</a>' : ''}</div>
      ${stored ? `<div class="stack">${stored.flags.map(f => `<div class="flag ${esc(f.level)}"><span class="pill ${(LEVEL[f.level] || LEVEL.warn).pill}">${(LEVEL[f.level] || LEVEL.warn).label}</span><h4 style="margin-top:6px">${esc(f.title)}</h4><p>${esc(f.detail)}</p>${srcButtons(f.sources)}</div>`).join('')}</div>` : '<div class="empty">尚未匯入稽核批次</div>'}
      ${stored ? '<div class="row mt"><button class="btn btn-sm btn-danger" id="clearBatch">清除已匯入批次</button></div>' : ''}
    </section>`;

  el.querySelector('#exportCase').addEventListener('click', () => {
    download(`deidentified-${caseData.id}-${currentId}.json`, JSON.stringify(buildDeidentifiedCase(caseData, missing), null, 2));
    update(() => {}, `匯出脫敏個案 ${currentId}`);
    toast('已下載脫敏個案 JSON');
  });
  el.querySelector('#genBatch').addEventListener('click', () => {
    download(`audit-batch-${caseData.id}-${currentId}-${stamp()}.json`, JSON.stringify(buildAuditBatch(caseData, missing, sc.opts), null, 2));
    toast('已下載示範稽核批次');
  });
  el.querySelector('#quickImport').addEventListener('click', () => accept(sc, buildAuditBatch(caseData, missing, sc.opts)));
  el.querySelector('#importFile').addEventListener('change', async e => {
    try {
      accept(sc, await readJsonFile(e.target.files[0]));
    } catch (err) {
      lastError = err.message;
      toast(err.message, 'err');
      render(el);
    }
    e.target.value = '';
  });
  el.querySelector('#clearBatch')?.addEventListener('click', () => update(s => (s.batches[s.caseId] = null), '清除已匯入稽核批次'));
}
