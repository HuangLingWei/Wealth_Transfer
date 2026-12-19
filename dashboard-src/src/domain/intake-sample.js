// 文件接收與去識別化示範（移植自官方 samples/upload-demo 的解析規則，純函數、可在 Node 測試）
// 範本為虛構證券存摺；原文只在瀏覽器記憶體處理，不上傳、不寫入 localStorage。
import { redactPiiText } from './pii-gateway.js';

export const INTAKE_CATEGORIES = Object.freeze(['身分與親屬', '不動產與公司股權', '金融投資與現金', '保單負債與近 2 年往來', '家族分配意願']);
export const INTAKE_EXPECTED_CATEGORY = INTAKE_CATEGORIES[2];
export const INTAKE_SOURCE_DOC_ID = 'doc-a04';

const FIELD_RULES = [
  { pattern: /^(帳號\s*:\s*)(\d{11})$/mu, type: 'securities_account', label: '集保帳號', mask: v => `${v.slice(0, 4)}-****-${v.slice(-4)}` },
  { pattern: /^(戶名\s*:\s*)(\S+)$/mu, type: 'account_holder', label: '戶名', mask: v => `${v.slice(0, 1)}＊＊` },
  { pattern: /^(通訊地址\s*:\s*)([^\n]+)$/mu, type: 'mailing_address', label: '通訊地址', mask: () => '＊＊＊' }
];

/** 解析範本：抽出需遮罩的欄位與累計市值，回傳原文節錄、遮罩後文字與遮罩紀錄。 */
export function readIntakeSample(text) {
  const lines = String(text).normalize('NFKC').split(/\r?\n/u);
  const fields = lines.filter(line => /^(帳號|戶名|身分證字號|通訊地址)\s*:/u.test(line));
  const totalLine = lines.find(line => /^累計市值\s*:/u.test(line));
  const amount = Number(totalLine?.split(':')[1].replaceAll(',', '').trim());
  if (fields.length !== 4 || !Number.isSafeInteger(amount) || amount <= 0) throw new Error('範本欄位不完整');

  const holdings = lines
    .map(line => line.match(/^\d+\s+(\S+)\s+(\S+)\s+[\d,]+\s+TWD\s+[\d.,]+\s+\S+\s+([\d,]+)$/u))
    .filter(Boolean)
    .map(([, code, name, value]) => ({ code, name, value: Number(value.replaceAll(',', '')) }));

  const original = [lines.find(line => line === '證券存摺庫存資料'), '', ...fields, '', totalLine].join('\n');
  const { redactedText, redactions } = redactPiiText(original);
  const masked = FIELD_RULES.reduce(
    (result, rule) =>
      result.replace(rule.pattern, (_, prefix, value) => {
        const replacement = rule.mask(value);
        redactions.push({ type: rule.type, label: rule.label, original: value, masked: replacement });
        return prefix + replacement;
      }),
    redactedText
  );
  if (redactions.length !== 5) throw new Error('遮罩欄位不完整');
  return { original, masked, redactions, amount, holdings };
}

/** 與離線 AI 抽取結果雙向核對：範本累計市值（元）對照抽取欄位（萬元）。 */
export function crossCheck(amountYuan, extractedWan) {
  const sampleWan = amountYuan / 10000;
  const diffWan = Math.round((sampleWan - extractedWan) * 100) / 100 || 0;
  const diffRatio = extractedWan ? Math.abs(diffWan) / extractedWan : 1;
  return { sampleWan: Math.round(sampleWan * 100) / 100, extractedWan, diffWan, diffRatio, match: diffRatio < 0.001 };
}

/** 交給離線 Agent 的結構化 JSON：只含遮罩後欄位類型，不含任何原文個資。 */
export function intakeExport(snapshot, selected) {
  return {
    mode: 'sample',
    sourceDocId: INTAKE_SOURCE_DOC_ID,
    documentType: '證券存摺庫存資料',
    selectedCategory: selected,
    expectedCategory: INTAKE_EXPECTED_CATEGORY,
    categoryMatch: selected === INTAKE_EXPECTED_CATEGORY,
    marketValue: { amount: snapshot.amount, currency: 'TWD' },
    holdingsCount: snapshot.holdings.length,
    piiRedactionLog: snapshot.redactions.map(({ type, label }) => ({ type, label }))
  };
}
