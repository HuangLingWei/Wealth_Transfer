// 法稅規則回歸測試：數字需與 Demo Day 簡報、系統邊界說明一致。
// 執行：npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculateEstateScenario } from '../src/domain/tax-engine.js';
import { evaluateReservedShares } from '../src/domain/reserved-share.js';
import { evaluateDynamicAuditFlags } from '../src/domain/dynamic-audit.js';
import { redactPiiText, detectUnmaskedPii } from '../src/domain/pii-gateway.js';
import { classifyFamily } from '../src/domain/family-segment.js';
import { calcTaiwanEstateTax } from '../src/domain/tax-rules-2026.js';
import { buildBatchId, validateAuditImport, buildAuditBatch } from '../src/domain/audit-batch.js';

const load = f => JSON.parse(readFileSync(new URL(`../src/data/${f}.json`, import.meta.url), 'utf8'));
const A = load('case-a-taipei-retiree');
const B = load('case-b-sme-owner');

test('案例 A 全件基準 206.4 萬', () => {
  assert.equal(calculateEstateScenario(A).complete.taxWan, 206.4);
});

test('案例 A 漏交匯款紀錄 → 176.4 萬，低估 30 萬', () => {
  const r = calculateEstateScenario(A, {}, ['doc-a07']);
  assert.equal(r.reported.taxWan, 176.4);
  assert.equal(r.missingDocDelta.taxDiffWan, -30);
});

test('案例 B 基準稅 526.4 萬（扣 500 萬負債）', () => {
  assert.equal(calculateEstateScenario(B).complete.taxWan, 526.4);
});

test('案例 B 漏交貸款證明 → 583.55 萬，多算 57.15 萬，跳 15% 級距', () => {
  const r = calculateEstateScenario(B, {}, ['doc-b06']);
  assert.equal(r.reported.taxWan, 583.55);
  assert.equal(r.missingDocDelta.taxDiffWan, 57.15);
  assert.equal(r.reported.rateLabel, '15%');
});

test('115 年三級距', () => {
  assert.equal(calcTaiwanEstateTax(0).taxWan, 0);
  assert.equal(calcTaiwanEstateTax(5621).taxWan, 562.1);
  assert.equal(calcTaiwanEstateTax(10000).taxWan, 1218.95);
  assert.equal(calcTaiwanEstateTax(20000).taxWan, 3156.85);
});

test('案例 A 原意侵害次女特留分，顧問方案合規', () => {
  assert.equal(evaluateReservedShares(A).violatedCount, 1);
  assert.equal(evaluateReservedShares(A, { allocationMode: 'advisor' }).violated, false);
});

test('動態稽核：缺件產生盲區紅旗', () => {
  const r = evaluateDynamicAuditFlags(A, { missingDocs: ['doc-a07'] });
  assert.ok(r.flags.some(f => f.id.startsWith('blindspot-gift2yr')));
});

test('PII 閘道遮罩身分證、手機與帳號', () => {
  const { redactedText } = redactPiiText('A123456789 0912-345-678 00412345678901');
  assert.equal(detectUnmaskedPii(redactedText).length, 0);
  assert.match(redactedText, /A123\*\*\*789/);
});

test('家庭快篩：80 歲以上為急迫型 B', () => {
  assert.equal(classifyFamily({ parentAge: 82, health: 'healthy' }).segmentId, 'B');
  assert.equal(classifyFamily({ parentAge: 70, capacity: 'unable' }).segmentId, 'excluded');
});

test('稽核批次：補件後拒絕舊批次', () => {
  const oldBatch = buildAuditBatch(A, ['doc-a07']);
  assert.equal(validateAuditImport(oldBatch, A, ['doc-a07']).ok, true);
  const res = validateAuditImport(oldBatch, A, []);
  assert.equal(res.ok, false);
  assert.match(res.reason, /批次/);
  assert.notEqual(buildBatchId(A.id, []), buildBatchId(A.id, ['doc-a07']));
});
