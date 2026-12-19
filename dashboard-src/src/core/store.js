// 全域狀態：存在本機 localStorage，不上傳任何伺服器
import caseA from '../data/case-a-taipei-retiree.json';
import caseB from '../data/case-b-sme-owner.json';
import legal from '../data/legal-sources.json';
import wealth from '../data/wealth-distribution.json';
import { evaluateDynamicAuditFlags } from '../domain/dynamic-audit.js';
import { buildDispatchChecklist } from '../domain/dispatch-plan.js';

export const CASES = { [caseA.id]: caseA, [caseB.id]: caseB };
export const LEGAL = legal.sources;
export const LEGAL_META = { version: legal.version, updatedAt: legal.updatedAt };
export const WEALTH = wealth;

const KEY = 'chengdian-dashboard:v1';

export const DEFAULT_SANDBOX = Object.freeze({
  enableSpouseClaim: false,
  annualGiftYears: 0,
  restructurePolicy: false,
  enableClosedCompany: false,
  allocationMode: 'initial',
  customShares: null
});

function fresh() {
  return {
    caseId: caseA.id,
    theme: null,
    missing: { [caseA.id]: [], [caseB.id]: [] },
    sandbox: { [caseA.id]: { ...DEFAULT_SANDBOX }, [caseB.id]: { ...DEFAULT_SANDBOX } },
    family: { [caseA.id]: null, [caseB.id]: null },
    screening: { parentAge: 72, health: 'chronic_stable', capacity: 'self', marital: 'both', trigger: 'none', assetBand: 'over3000', assetType: 'property' },
    personal: null,
    batches: { [caseA.id]: null, [caseB.id]: null },
    review: { [caseA.id]: { decisions: {} }, [caseB.id]: { decisions: {} } },
    tour: {},
    tourDismissed: false,
    log: []
  };
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!raw || typeof raw !== 'object') return fresh();
    const base = fresh();
    const merged = { ...base, ...raw };
    for (const k of ['missing', 'sandbox', 'family', 'batches', 'review']) merged[k] = { ...base[k], ...(raw[k] || {}) };
    if (!CASES[merged.caseId]) merged.caseId = caseA.id;
    merged.tour = { ...(raw.tour || {}) };
    return merged;
  } catch {
    return fresh();
  }
}

export const state = load();
const listeners = new Set();
let saveTimer = 0;

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function update(mutator, logText) {
  mutator(state);
  if (logText) {
    state.log.unshift({ t: new Date().toISOString(), caseId: state.caseId, text: logText });
    state.log = state.log.slice(0, 80);
  }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 私密模式等情況忽略 */ }
  }, 120);
  listeners.forEach(fn => fn(state));
}

export function resetAll() {
  const f = fresh();
  f.theme = state.theme;
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, f);
  update(() => {}, '已重設所有本機資料');
}

// 可復原操作：記下試算相關狀態，Undo 時還原
export function snapshot() {
  return JSON.stringify({ caseId: state.caseId, missing: state.missing, sandbox: state.sandbox, family: state.family });
}
export function restore(snap, logText = '復原上一個操作') {
  const d = JSON.parse(snap);
  update(s => Object.assign(s, d), logText);
}

// 新手上手清單進度（render 中呼叫也安全：延後到下一個 microtask）
export function markTour(key) {
  if (state.tour && state.tour[key]) return;
  queueMicrotask(() => { if (!state.tour[key]) update(s => (s.tour = { ...s.tour, [key]: true })); });
}

export const currentCase = () => CASES[state.caseId];
export const missingOf = (id = state.caseId) => state.missing[id] || [];
export const sandboxOf = (id = state.caseId) => ({ ...DEFAULT_SANDBOX, ...(state.sandbox[id] || {}) });
export const familyOf = (id = state.caseId) => state.family[id] || null;

// 一次算出所有頁面需要的衍生資料（確定性、可重現）
export function scenario(id = state.caseId) {
  const caseData = CASES[id];
  const missing = missingOf(id);
  const opts = sandboxOf(id);
  const family = familyOf(id);
  const audit = evaluateDynamicAuditFlags(caseData, { sandboxOptions: opts, missingDocs: missing, familyOverrides: family });
  const dispatch = buildDispatchChecklist(caseData, opts, family, audit.reserved);
  return { caseData, missing, opts, family, ...audit, dispatch };
}
