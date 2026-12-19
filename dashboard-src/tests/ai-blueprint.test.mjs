import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { detectUnmaskedPii } from '../src/domain/pii-gateway.js';
import {
  STAGE_AI_DEEPDIVES,
  WORKFLOW_COMPARISON_ROWS,
  ENTERPRISE_ROADMAP_STEPS,
  ROLE_BOUNDARY_CARDS,
  getStageAiDeepDive,
  normalizeGovernanceTab
} from '../src/domain/ai-blueprint.js';
import { readIntakeSample, crossCheck, intakeExport, INTAKE_EXPECTED_CATEGORY } from '../src/domain/intake-sample.js';

const SAMPLE = readFileSync(new URL('../src/data/doc-a04-securities-statement.sample.txt', import.meta.url), 'utf8');
const caseA = JSON.parse(readFileSync(new URL('../src/data/case-a-taipei-retiree.json', import.meta.url), 'utf8'));

// 以下三項沿用官方 tests/ai-blueprint.test.mjs 的檢查
test('AI 落地深化涵蓋三階段，未知階段回傳 null', () => {
  for (const key of ['collect', 'audit', 'sandbox']) {
    const item = getStageAiDeepDive(key);
    assert.ok(item, `缺少 ${key}`);
    assert.equal(item.stageKey, key);
    assert.ok(item.mvpItems.length >= 2);
    assert.ok(item.enterpriseItems.length >= 2);
    assert.equal(normalizeGovernanceTab(item.targetGovernanceTab), item.targetGovernanceTab);
  }
  assert.equal(getStageAiDeepDive('unknown'), null);
  assert.equal(getStageAiDeepDive(''), null);
  assert.equal(getStageAiDeepDive(null), null);
});

test('藍圖分頁只接受 comparison／roadmap／roles，其餘退回 comparison', () => {
  for (const t of ['comparison', 'roadmap', 'roles']) assert.equal(normalizeGovernanceTab(t), t);
  assert.equal(normalizeGovernanceTab('bad-tab'), 'comparison');
  assert.equal(normalizeGovernanceTab(''), 'comparison');
});

test('流程對照 a～d、藍圖 3 步、分工 4 張卡，內容零個資、零 emoji', () => {
  assert.deepEqual(WORKFLOW_COMPARISON_ROWS.map(r => r.stepCode), ['a', 'b', 'c', 'd']);
  assert.equal(ENTERPRISE_ROADMAP_STEPS.length, 3);
  assert.equal(ROLE_BOUNDARY_CARDS.length, 4);
  const serialized = JSON.stringify({ STAGE_AI_DEEPDIVES, WORKFLOW_COMPARISON_ROWS, ENTERPRISE_ROADMAP_STEPS, ROLE_BOUNDARY_CARDS });
  assert.deepEqual(detectUnmaskedPii(serialized), []);
  assert.equal(/\p{Extended_Pictographic}/u.test(serialized), false);
});

test('文件接收：範本遮罩 5 個欄位，遮罩後不殘留原文個資', () => {
  const s = readIntakeSample(SAMPLE);
  assert.equal(s.redactions.length, 5);
  assert.deepEqual(s.redactions.map(r => r.label).sort(), ['身分證字號', '戶名', '手機號碼', '通訊地址', '集保帳號'].sort());
  for (const r of s.redactions) assert.equal(s.masked.includes(r.original), false, `${r.label} 未遮罩`);
  assert.deepEqual(detectUnmaskedPii(s.masked), []);
  assert.throws(() => readIntakeSample('沒有欄位的文字'), /範本欄位不完整/);
});

test('文件接收：明細加總、原件金額與 AI 抽取值雙向核對', () => {
  const s = readIntakeSample(SAMPLE);
  assert.equal(s.holdings.length, 10);
  assert.equal(s.holdings.reduce((sum, h) => sum + h.value, 0), s.amount);
  const asset = caseA.assets.find(a => a.sourceDocId === 'doc-a04');
  const ok = crossCheck(s.amount, asset.marketWan);
  assert.equal(ok.match, true);
  assert.equal(ok.diffWan, 0);
  assert.equal(crossCheck(s.amount, 130).match, false, '少打一個零必須被抓出');
});

test('文件接收：交接 JSON 只含欄位類型，不含原文', () => {
  const s = readIntakeSample(SAMPLE);
  const out = intakeExport(s, INTAKE_EXPECTED_CATEGORY);
  assert.equal(out.categoryMatch, true);
  assert.equal(intakeExport(s, '身分與親屬').categoryMatch, false);
  const json = JSON.stringify(out);
  for (const r of s.redactions) assert.equal(json.includes(r.original), false);
  assert.deepEqual(detectUnmaskedPii(json), []);
});

test('藍圖寫的測試數與實際一致（新增測試時記得同步更新 ai-blueprint.js）', () => {
  const dir = new URL('./', import.meta.url);
  const nodeCount = readdirSync(dir)
    .filter(f => f.endsWith('.test.mjs'))
    .reduce((n, f) => n + (readFileSync(new URL(f, dir), 'utf8').match(/^test\(/gm) || []).length, 0);
  const page = readFileSync(new URL('../src/pages/tests.js', import.meta.url), 'utf8');
  const list = page.slice(page.indexOf('const CASES_LIST = ['), page.indexOf('];', page.indexOf('const CASES_LIST = [')));
  const browserCount = (list.match(/^\s+\['/gm) || []).length;
  const text = getStageAiDeepDive('sandbox').mvpItems.join('');
  assert.ok(text.includes(`${nodeCount} 項自動化測試`), `自動化測試應為 ${nodeCount} 項`);
  assert.ok(text.includes(`${browserCount} 項瀏覽器即時驗算`), `瀏覽器驗算應為 ${browserCount} 項`);
  assert.ok(JSON.stringify(ENTERPRISE_ROADMAP_STEPS).includes('GitHub Pages'));
});
