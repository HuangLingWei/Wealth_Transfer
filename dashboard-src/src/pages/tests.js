import { CASES } from '../core/store.js';
import { esc, pageHead } from '../core/ui.js';
import { calculateEstateScenario } from '../domain/tax-engine.js';
import { calcTaiwanEstateTax } from '../domain/tax-rules-2026.js';
import { evaluateReservedShares } from '../domain/reserved-share.js';
import { redactPiiText, detectUnmaskedPii } from '../domain/pii-gateway.js';
import { classifyFamily } from '../domain/family-segment.js';
import { buildAuditBatch, validateAuditImport } from '../domain/audit-batch.js';

const A = CASES['case-a-taipei-retiree'];
const B = CASES['case-b-sme-owner'];

// 與 tests/domain.test.mjs 相同的規則，在瀏覽器即時跑一次
const CASES_LIST = [
  ['案例 A 全件基準 206.4 萬', () => calculateEstateScenario(A).complete.taxWan, 206.4],
  ['案例 A 漏交匯款紀錄 → 176.4 萬', () => calculateEstateScenario(A, {}, ['doc-a07']).reported.taxWan, 176.4],
  ['案例 A 缺件低估 30 萬', () => calculateEstateScenario(A, {}, ['doc-a07']).missingDocDelta.taxDiffWan, -30],
  ['案例 B 基準稅 526.4 萬', () => calculateEstateScenario(B).complete.taxWan, 526.4],
  ['案例 B 漏交貸款證明 → 583.55 萬', () => calculateEstateScenario(B, {}, ['doc-b06']).reported.taxWan, 583.55],
  ['案例 B 缺件多算 57.15 萬', () => calculateEstateScenario(B, {}, ['doc-b06']).missingDocDelta.taxDiffWan, 57.15],
  ['案例 B 缺件跳至 15% 級距', () => calculateEstateScenario(B, {}, ['doc-b06']).reported.rateLabel, '15%'],
  ['級距：淨額 5,621 萬 → 562.1 萬', () => calcTaiwanEstateTax(5621).taxWan, 562.1],
  ['級距：淨額 1 億 → 1,218.95 萬', () => calcTaiwanEstateTax(10000).taxWan, 1218.95],
  ['級距：淨額 2 億 → 3,156.85 萬', () => calcTaiwanEstateTax(20000).taxWan, 3156.85],
  ['案例 A 原意侵害 1 位特留分', () => evaluateReservedShares(A).violatedCount, 1],
  ['案例 A 顧問方案合規', () => evaluateReservedShares(A, { allocationMode: 'advisor' }).violated, false],
  ['PII 遮罩後無殘留', () => detectUnmaskedPii(redactPiiText('A123456789 0912-345-678 00412345678901').redactedText).length, 0],
  ['快篩：82 歲為急迫型 B', () => classifyFamily({ parentAge: 82 }).segmentId, 'B'],
  ['補件後拒絕舊稽核批次', () => validateAuditImport(buildAuditBatch(A, ['doc-a07']), A, []).ok, false],
  ['同批次稽核可匯入', () => validateAuditImport(buildAuditBatch(A, ['doc-a07']), A, ['doc-a07']).ok, true]
];

export function render(el) {
  const t0 = performance.now();
  const results = CASES_LIST.map(([name, fn, expected]) => {
    try {
      const got = fn();
      return { name, got, expected, pass: Object.is(got, expected) };
    } catch (e) {
      return { name, got: e.message, expected, pass: false };
    }
  });
  const ms = (performance.now() - t0).toFixed(1);
  const passed = results.filter(r => r.pass).length;
  el.innerHTML = `
    ${pageHead('VERIFY', '規則驗算測試', '在你的瀏覽器即時執行法稅規則回歸測試，數字與 Demo Day 簡報、系統邊界說明一致。命令列可執行 npm test。', '<button class="btn btn-primary" id="rerun">重新執行</button>')}
    <section class="grid g-3">
      <div class="card kpi ${passed === results.length ? 'ok' : 'danger'}"><div class="kpi-label">通過</div><div class="kpi-value num">${passed}<small>/ ${results.length}</small></div></div>
      <div class="card kpi"><div class="kpi-label">執行時間</div><div class="kpi-value num">${ms}<small>ms</small></div></div>
      <div class="card kpi gold"><div class="kpi-label">規則版本</div><div class="kpi-value" style="font-size:20px">民國 115 年（2026）</div></div>
    </section>
    <section class="card mt">
      ${results.map(r => `<div class="test-row"><span class="${r.pass ? 'pass' : 'fail'}">${r.pass ? '✓ PASS' : '✗ FAIL'}</span><span>${esc(r.name)}</span><span class="muted small" style="margin-left:auto">預期 ${esc(String(r.expected))}・實得 ${esc(String(r.got))}</span></div>`).join('')}
    </section>`;
  el.querySelector('#rerun').addEventListener('click', () => render(el));
}
