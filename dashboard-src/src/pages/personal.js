import { state, update, scenario } from '../core/store.js';
import { esc, fmt, wan, pageHead, toast } from '../core/ui.js';
import { getPersonalEstateSeed, calculatePersonalEstateScenario } from '../domain/personal-estate.js';

const FIELDS = [
  ['grossWan', '遺產計稅總額（萬）', '不動產用公告現值＋評定價格；股票與存款用市價'],
  ['cashWan', '可用現金（萬）', '可用來繳稅的存款等'],
  ['debtWan', '可扣除債務（萬）', '需有銀行餘額證明'],
  ['giftableWan', '可分年贈與的流動資產（萬）', '如台股、ETF'],
  ['decedentMaritalNetWan', '被繼承人婚後財產淨額（萬）', '配偶差額分配用'],
  ['spouseMaritalNetWan', '生存配偶婚後財產淨額（萬）', '配偶差額分配用'],
  ['removedInsuranceWan', '保單調整：自計稅總額移出（萬）', ''],
  ['newInsuranceCashWan', '保單調整：新增可用現金（萬）', '']
];

function seed() {
  const sc = scenario();
  return { input: getPersonalEstateSeed(sc.caseData, sc), options: { giftYears: 0, policy: false, spouseClaim: false } };
}

export function render(el) {
  if (!state.personal) state.personal = seed();
  const { input, options } = state.personal;
  const r = calculatePersonalEstateScenario(input, options);
  const pend = [...r.pending.base, ...r.pending.gift, ...r.pending.policy, ...r.pending.spouse];

  el.innerHTML = `
    ${pageHead('MY ESTIMATE', '我的試算', '輸入自己家的大概數字，估算 115 年遺產稅與繳稅現金缺口。資料只存在這台裝置的瀏覽器。',
      '<button class="btn" id="fromCase">帶入目前案例</button><button class="btn" id="clear">清空</button>')}
    <section class="grid g-main">
      <form class="card" id="pf" novalidate>
        <div class="grid g-2">
          <label class="switch"><input type="checkbox" name="hasSpouse" ${input.hasSpouse ? 'checked' : ''}/><span><strong>有生存配偶</strong></span></label>
          <label class="field"><span>成年子女人數</span><select name="adultChildren">${[0, 1, 2, 3, 4, 5].map(n => `<option ${n === input.adultChildren ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          ${FIELDS.map(([k, l, h]) => `<label class="field"><span>${l}</span><input type="number" inputmode="decimal" min="0" step="1" name="${k}" value="${input[k] ?? ''}" placeholder="未填" />${h ? `<small class="muted">${h}</small>` : ''}</label>`).join('')}
        </div>
        <h3>規劃選項</h3>
        <div class="grid g-3">
          <label class="field"><span>分年贈與年數</span><select name="giftYears">${Array.from({ length: 11 }, (_, n) => `<option ${n === options.giftYears ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <label class="switch"><input type="checkbox" name="policy" ${options.policy ? 'checked' : ''}/><span><strong>保單調整</strong></span></label>
          <label class="switch"><input type="checkbox" name="spouseClaim" ${options.spouseClaim ? 'checked' : ''} ${input.hasSpouse ? '' : 'disabled'}/><span><strong>配偶差額分配</strong></span></label>
        </div>
      </form>
      <div class="stack">
        <div class="card kpi gold"><div class="kpi-label">預估遺產稅</div><div class="kpi-value num">${r.taxWan === null ? '—' : `${fmt(r.taxWan)}<small>萬</small>`}</div><div class="kpi-foot">${r.rateLabel ? `邊際稅率 ${r.rateLabel}` : '資料不足'}</div></div>
        <div class="card kpi ${r.cashGapWan > 0 ? 'danger' : 'ok'}"><div class="kpi-label">繳稅現金缺口</div><div class="kpi-value num">${r.cashGapWan === null ? '—' : `${fmt(r.cashGapWan)}<small>萬</small>`}</div><div class="kpi-foot">可用現金 ${r.availableCashWan === null ? '—' : wan(r.availableCashWan)}</div></div>
        <div class="card">
          <dl class="kv">
            <dt>計稅總額（調整後）</dt><dd>${r.taxableGrossWan === null ? '—' : wan(r.taxableGrossWan)}</dd>
            <dt>扣除額合計</dt><dd>${r.deductionsWan === null ? '—' : wan(r.deductionsWan)}</dd>
            <dt>分年贈與移轉</dt><dd>${wan(r.giftWan)}${r.giftLimitReached ? ' <span class="pill pill-warn">已達上限</span>' : ''}</dd>
            <dt>保單移出</dt><dd>${wan(r.insuranceWan)}</dd>
            <dt>配偶差額分配</dt><dd>${wan(r.spouseClaimWan)}</dd>
            <dt>課稅遺產淨額</dt><dd>${r.netTaxableWan === null ? '—' : wan(r.netTaxableWan)}</dd>
          </dl>
          ${r.bracketText ? `<p class="small muted">${esc(r.bracketText)}</p>` : ''}
        </div>
        ${pend.length ? `<div class="alert alert-warn"><strong>還需要補的資料</strong>${pend.map(p => `<p>• ${esc(p)}</p>`).join('')}</div>` : ''}
        <p class="small muted">僅供前期溝通估算，非稅務申報依據。</p>
      </div>
    </section>`;

  const form = el.querySelector('#pf');
  form.addEventListener('change', e => {
    const t = e.target;
    update(s => {
      const p = s.personal;
      if (t.name === 'hasSpouse') p.input.hasSpouse = t.checked;
      else if (t.name === 'adultChildren') p.input.adultChildren = Number(t.value);
      else if (t.name === 'giftYears') p.options.giftYears = Number(t.value);
      else if (t.name === 'policy' || t.name === 'spouseClaim') p.options[t.name] = t.checked;
      else p.input[t.name] = t.value === '' ? null : Number(t.value);
    });
  });
  form.addEventListener('submit', e => e.preventDefault());
  el.querySelector('#fromCase').addEventListener('click', () => { update(s => (s.personal = seed()), '我的試算：帶入目前案例'); toast('已帶入目前案例數字'); });
  el.querySelector('#clear').addEventListener('click', () => {
    update(s => (s.personal = { input: { hasSpouse: true, adultChildren: 2, debtWan: 0 }, options: { giftYears: 0, policy: false, spouseClaim: false } }), '我的試算：清空');
  });
}
