import { update, scenario, DEFAULT_SANDBOX, snapshot, restore, markTour } from '../core/store.js';
import { esc, fmt, wan, signed, pageHead, srcButtons, toast } from '../core/ui.js';
import { aiDeepDiveButton } from '../core/ai-deepdive.js';
import { TAX_RULES_2026 } from '../domain/tax-rules-2026.js';
import { calculateEstateScenario } from '../domain/tax-engine.js';

function setOpt(patch, log) {
  update(s => (s.sandbox[s.caseId] = { ...DEFAULT_SANDBOX, ...s.sandbox[s.caseId], ...patch }), log);
}
function setFamily(patch, log) {
  update(s => {
    const c = s.family[s.caseId] || {};
    s.family[s.caseId] = { ...c, ...patch };
  }, log);
}

export function render(el) {
  const sc = scenario();
  const { caseData, opts, display, complete, missingDocDelta: delta, family } = sc;
  const liquidStock = caseData.assets.filter(a => a.liquidStock).reduce((s, a) => s + a.taxWan, 0);
  const maxYears = 10;
  const policy = caseData.assets.find(a => a.category === 'insurance_risk');

  const strategy = (key, title, desc, sources, { disabled = false, extra = '' } = {}) => `
    <div class="card">
      <label class="switch"><input type="checkbox" data-opt="${key}" ${opts[key] ? 'checked' : ''} ${disabled ? 'disabled' : ''} />
        <span><strong>${title}</strong><br/><span class="small muted">${desc}</span></span></label>
      ${extra}${srcButtons(sources)}
    </div>`;

  el.innerHTML = `
    ${pageHead('STAGE 3', '資深顧問試算沙盤', '調整策略與家庭條件，稅額、現金缺口與特留分由 115 年確定性規則即時重算，同樣輸入永遠得到同樣結果。',
      `${aiDeepDiveButton('sandbox')}<button class="btn" id="resetOpt">還原基準</button><button class="btn btn-gold" id="applyAll">套用完整建議</button>`)}

    ${delta.hasMissingDocs ? `<div class="alert alert-danger" role="alert"><strong>缺件警報：依手上文件試算 ${wan(display.taxWan)}，全件基準 ${wan(complete.taxWan)}（差額 ${signed(delta.taxDiffWan)} 萬）</strong>
      ${delta.warnings.map(w => `<p>• ${esc(w)}</p>`).join('')}
      <div class="row mt"><button class="btn btn-sm btn-primary" id="fixMissing">一鍵補齊缺件重算</button></div></div>` : ''}

    <section class="grid g-4 mt">
      <div class="card kpi gold"><div class="kpi-label">預估 115 年遺產稅</div><div class="kpi-value num">${fmt(display.taxWan)}<small>萬</small></div><div class="kpi-foot">邊際稅率 ${display.rateLabel}</div></div>
      <div class="card kpi ${display.liquidityGapWan > 0 ? 'danger' : 'ok'}"><div class="kpi-label">繳稅現金缺口</div><div class="kpi-value num">${fmt(display.liquidityGapWan)}<small>萬</small></div><div class="kpi-foot">可用現金 ${wan(display.availableCashWan)}</div></div>
      <div class="card kpi"><div class="kpi-label">課稅遺產淨額</div><div class="kpi-value num">${fmt(display.netTaxableWan)}<small>萬</small></div><div class="kpi-foot">計稅總額 ${wan(display.taxableGrossWan)}</div></div>
      <div class="card kpi ok"><div class="kpi-label">策略節稅（相對未規劃）</div><div class="kpi-value num" id="saving">—</div><div class="kpi-foot">與全部策略關閉相比</div></div>
    </section>

    <section class="grid g-main mt">
      <div class="stack">
        <h2 style="margin:0">顧問規劃策略</h2>
        ${strategy('enableSpouseClaim', '1. 啟動配偶剩餘財產差額分配請求權', `生存配偶請求婚後財產差額一半（目前配偶婚後財產 ${wan(family.spouseMaritalWan)}），自遺產總額扣除。${family.hasSpouse ? '' : '（無生存配偶，不適用）'}`, ['tw-civil-art1030-1', 'tw-egta-art17-1'], { disabled: !family.hasSpouse })}
        ${strategy('annualGiftYearsOn', `2. 提早分年免稅贈與（每年 ${TAX_RULES_2026.annualGiftExemptionWan} 萬）`, `保守模型：優先移轉流動台股（上限 ${wan(liquidStock)}），不動用不動產與應急現金。`, ['tw-egta-art22'], {
          extra: `<div class="field mt"><span>贈與年數：<b id="giftLabel">${opts.annualGiftYears} 年（移轉 ${wan(Math.min(opts.annualGiftYears * 244, liquidStock))}）</b></span>
            <input type="range" id="giftYears" min="0" max="${maxYears}" step="1" value="${opts.annualGiftYears}" aria-label="分年贈與年數" />
            ${display.giftLimitReached ? '<span class="pill pill-warn">已達可贈與流動部位上限</span>' : ''}</div>`
        })}
        ${caseData.hasPolicySwitch ? strategy('restructurePolicy', '3. 調整高齡保單為合規預留稅源架構', `事前採合規保障型壽險：移出遺產計稅 ${wan(policy?.taxWan)} 並增加可用現金稅源。已生效舊保單須評估解約損失與核保。`, ['tw-mof-substance-tax', 'tw-egta-art16-9']) : ''}
        ${caseData.hasCompanySwitch ? strategy('enableClosedCompany', '3. 改制閉鎖性公司＋家族股權信託', '章程限制股份自由轉讓、設計複數表決權特別股，達成分家不離業（不影響稅額，影響派工與紅旗）。', ['tw-company-closed', 'tw-trust-act']) : ''}
        ${strategy('advisorAlloc', '4. 改採顧問建議之合規遺囑分配方案', `確保全體繼承人皆符合法定特留分底線（${fmt(sc.reserved.floorPct)}%）。細部調整請到特留分檢核頁。`, ['tw-civil-art1223'])}

        <div class="card">
          <div class="card-head"><h3>自訂家庭條件</h3>${family.isModified ? '<span class="pill pill-gold">已調整</span>' : '<span class="pill">案例原始家庭</span>'}</div>
          <div class="grid g-3">
            <label class="switch"><input type="checkbox" id="hasSpouse" ${family.hasSpouse ? 'checked' : ''}/><span><strong>有生存配偶</strong><br/><span class="small muted">配偶扣除額 553 萬</span></span></label>
            <label class="field"><span>成年子女人數</span><select id="children">${[0, 1, 2, 3, 4, 5].map(n => `<option ${n === family.adultChildren ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
            <label class="field"><span>配偶婚後財產（萬）</span><input type="number" id="spouseMarital" min="0" max="5000" step="50" value="${family.spouseMaritalWan}" ${family.hasSpouse ? '' : 'disabled'}/></label>
          </div>
          ${family.noChildrenWithSpouse ? '<div class="alert alert-warn mt small">有配偶、0 子女：須排查父母或兄弟姊妹（第二、三順位）特留分。</div>' : ''}
          <div class="row mt"><button class="btn btn-sm" id="resetFamily" ${family.isModified ? '' : 'disabled'}>還原案例家庭</button></div>
        </div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head"><h2>115 年完整算稅公式</h2><span class="sub">供現場即時驗算</span></div>
          <table class="formula"><tbody>
            ${display.formulaSteps.map(s => `<tr class="${s.emphasis ? 'em' : ''}"><td>${esc(s.label)}</td><td>${fmt(s.amountWan)} 萬</td></tr>`).join('')}
          </tbody></table>
          ${srcButtons(['tw-egta-art12-1', 'tw-egta-art17'])}
        </div>
        <div class="card navy">
          <div class="eyebrow">法律與 AI 邊界聲明</div>
          <p class="small">${esc(caseData.disclaimer)}</p>
        </div>
        <div class="row"><a class="btn" href="#/reserved">特留分檢核 →</a><a class="btn" href="#/dispatch">跨專業派工 →</a></div>
      </div>
    </section>`;

  // 策略節稅：與全部關閉的同一文件狀態比較
  {
    const base = calculateEstateScenario(caseData, {}, sc.missing, sc.family.isModified ? state_family(sc) : null);
    const b = delta.hasMissingDocs ? base.reported : base.complete;
    el.querySelector('#saving').innerHTML = `${fmt(Math.max(0, b.taxWan - display.taxWan))}<small>萬</small>`;
  }

  el.querySelectorAll('[data-opt]').forEach(i =>
    i.addEventListener('change', () => {
      const k = i.dataset.opt;
      if (k === 'annualGiftYearsOn') return setOpt({ annualGiftYears: i.checked ? 3 : 0 }, `分年贈與：${i.checked ? '開啟 3 年' : '關閉'}`);
      if (k === 'advisorAlloc') return setOpt({ allocationMode: i.checked ? 'advisor' : 'initial', enableAdvisorAllocation: i.checked }, `合規遺囑分配：${i.checked ? '開啟' : '關閉'}`);
      setOpt({ [k]: i.checked }, `${i.closest('.switch').querySelector('strong').textContent}：${i.checked ? '開啟' : '關閉'}`);
    })
  );
  const gift = el.querySelector('[data-opt="annualGiftYearsOn"]');
  if (gift) gift.checked = opts.annualGiftYears > 0;
  const alloc = el.querySelector('[data-opt="advisorAlloc"]');
  if (alloc) alloc.checked = opts.allocationMode === 'advisor';

  const range = el.querySelector('#giftYears');
  range.addEventListener('input', () => {
    const y = Number(range.value);
    el.querySelector('#giftLabel').textContent = `${y} 年（移轉 ${wan(Math.min(y * 244, liquidStock))}）`;
  });
  range.addEventListener('change', () => setOpt({ annualGiftYears: Number(range.value) }, `分年贈與調整為 ${range.value} 年`));

  el.querySelector('#hasSpouse').addEventListener('change', e => setFamily({ hasSpouse: e.target.checked }, `生存配偶：${e.target.checked ? '有' : '無'}`));
  el.querySelector('#children').addEventListener('change', e => setFamily({ adultChildren: Number(e.target.value) }, `成年子女調整為 ${e.target.value} 人`));
  el.querySelector('#spouseMarital').addEventListener('change', e => setFamily({ spouseMaritalWan: Number(e.target.value) }, `配偶婚後財產調整為 ${e.target.value} 萬`));
  el.querySelector('#resetFamily').addEventListener('click', () => { const snap = snapshot(); update(s => (s.family[s.caseId] = null), '還原案例原始家庭'); toast('已還原案例原始家庭', 'ok', { action: { label: '復原', fn: () => restore(snap) } }); });
  el.querySelector('#resetOpt').addEventListener('click', () => { const snap = snapshot(); update(s => (s.sandbox[s.caseId] = { ...DEFAULT_SANDBOX }), '還原沙盤基準'); toast('已還原基準', 'ok', { action: { label: '復原', fn: () => restore(snap) } }); });
  el.querySelector('#applyAll').addEventListener('click', () => {
    const snap = snapshot();
    setOpt({
      enableSpouseClaim: family.hasSpouse,
      annualGiftYears: 3,
      restructurePolicy: Boolean(caseData.hasPolicySwitch),
      enableClosedCompany: Boolean(caseData.hasCompanySwitch),
      allocationMode: 'advisor',
      enableAdvisorAllocation: true
    }, '套用完整建議');
    toast('已套用完整顧問建議', 'ok', { action: { label: '復原', fn: () => restore(snap) } });
  });
  el.querySelector('#fixMissing')?.addEventListener('click', () => { const snap = snapshot(); markTour('recalculated'); update(s => (s.missing[s.caseId] = []), '一鍵補齊缺件重算'); toast('已補齊缺件並重算', 'ok', { action: { label: '復原', fn: () => restore(snap) } }); });
}

function state_family(sc) {
  return { hasSpouse: sc.family.hasSpouse, adultChildren: sc.family.adultChildren, spouseMaritalWan: sc.family.spouseMaritalWan };
}
