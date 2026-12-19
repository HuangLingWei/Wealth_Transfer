// 本機工作台：脫敏個案匯出、離線稽核批次匯入核對（純函式，零 DOM 依賴）
import { evaluateDynamicAuditFlags } from './dynamic-audit.js';
import { redactPiiText, detectUnmaskedPii } from './pii-gateway.js';

export const CASE_SCHEMA = 'chengdian.deidentified-case/v1';
export const AUDIT_SCHEMA = 'chengdian.audit-batch/v1';

function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export function receivedDocIds(caseData, missingDocIds = []) {
  const miss = new Set(missingDocIds);
  return (caseData.documents || []).map(d => d.id).filter(id => !miss.has(id)).sort();
}

export function buildBatchId(caseId, receivedOrMissing, caseData = null) {
  // 傳入 caseData 時第二參數視為缺件；否則視為缺件清單並以缺件組合計算（測試用）
  const key = caseData ? receivedDocIds(caseData, receivedOrMissing).join(',') : `missing:${[...receivedOrMissing].sort().join(',')}`;
  return `B-${fnv1a(`${caseId}|${key}`)}`;
}

const batchIdFor = (caseData, missing) => buildBatchId(caseData.id, missing, caseData);

export function buildDeidentifiedCase(caseData, missingDocIds = []) {
  const miss = new Set(missingDocIds);
  const docs = (caseData.documents || [])
    .filter(d => !miss.has(d.id))
    .map(d => ({ id: d.id, category: d.category, name: d.name, preview: redactPiiText(d.preview).redactedText }));
  return {
    schema: CASE_SCHEMA,
    caseId: caseData.id,
    batchId: batchIdFor(caseData, missingDocIds),
    exportedAt: new Date().toISOString(),
    receivedDocIds: receivedDocIds(caseData, missingDocIds),
    missingDocIds: [...missingDocIds].sort(),
    documents: docs,
    assets: (caseData.assets || []).filter(a => !miss.has(a.sourceDocId)),
    debts: (caseData.debts || []).filter(d => !miss.has(d.sourceDocId))
  };
}

// 模擬離線 Agent 產出的稽核批次（公開站不連即時 AI，以確定性規則產生示範輸出）
export function buildAuditBatch(caseData, missingDocIds = [], sandboxOptions = {}) {
  const { flags } = evaluateDynamicAuditFlags(caseData, { missingDocs: missingDocIds, sandboxOptions });
  return {
    schema: AUDIT_SCHEMA,
    caseId: caseData.id,
    batchId: batchIdFor(caseData, missingDocIds),
    agent: 'offline-audit-agent (demo)',
    generatedAt: new Date().toISOString(),
    flags: flags
      .filter(f => f.level !== 'ok')
      .map(f => ({ id: f.id, level: f.level, title: f.title, detail: f.detail, sources: f.sources }))
  };
}

export function validateAuditImport(json, caseData, missingDocIds = [], legalSourceIds = null) {
  if (!json || typeof json !== 'object') return { ok: false, reason: '檔案不是有效的 JSON 物件' };
  if (json.schema !== AUDIT_SCHEMA) return { ok: false, reason: `資料契約不符（需要 ${AUDIT_SCHEMA}）` };
  if (json.caseId !== caseData.id) return { ok: false, reason: `個案不符：檔案為 ${json.caseId}，目前為 ${caseData.id}` };
  const expected = batchIdFor(caseData, missingDocIds);
  if (json.batchId !== expected) {
    return { ok: false, reason: `稽核批次不符：檔案批次 ${json.batchId}，目前文件狀態應為 ${expected}。文件已變動，請重新匯出脫敏個案並取得新批次。` };
  }
  if (!Array.isArray(json.flags)) return { ok: false, reason: '缺少 flags 陣列' };
  const pii = detectUnmaskedPii(JSON.stringify(json));
  if (pii.length) return { ok: false, reason: `偵測到未遮罩個資（${pii.map(p => p.label).join('、')}），拒絕匯入` };
  if (legalSourceIds) {
    const unknown = json.flags.flatMap(f => f.sources || []).filter(id => !legalSourceIds.includes(id));
    if (unknown.length) return { ok: false, reason: `引用未收錄法源：${[...new Set(unknown)].join('、')}` };
  }
  return { ok: true, batchId: expected, count: json.flags.length };
}
