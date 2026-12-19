import { state, update } from '../core/store.js';
import { esc, pageHead } from '../core/ui.js';
import {
  classifyFamily, HEALTH_OPTIONS, CAPACITY_OPTIONS, MARITAL_OPTIONS, TRIGGER_OPTIONS, ASSET_OPTIONS, ASSET_TYPE_OPTIONS
} from '../domain/family-segment.js';

const AGE_OPTIONS = [
  { value: 60, label: '未滿 65 歲' },
  { value: 72, label: '65～79 歲' },
  { value: 82, label: '80～84 歲' },
  { value: 87, label: '85 歲以上' }
];

const FOUR_THINGS = [
  ['意定監護', '預先指定將來失智或失能時由誰擔任監護人，避免日後只能由法院選定。', '轉介：執業律師'],
  ['安養信託', '把養老資金交由銀行信託專款專用，降低詐騙與被不當挪用的風險。', '轉介：銀行信託部'],
  ['指定聯絡人', '大額交易或保單異動時通知家人；目前需在每家銀行、保險公司分別設定。', '辦理：各往來金融機構'],
  ['開通保險存摺', '查詢父母名下所有人身保險；只能由本人以自然人憑證等方式登入，子女無法代查。', '辦理：壽險公會保險存摺']
];

function group(key, label, options) {
  const cur = state.screening[key];
  return `<div class="field"><span>${label}</span><div class="chip-group" role="group" aria-label="${label}">
    ${options.map(o => `<button class="chip" data-k="${key}" data-v="${o.value}" aria-pressed="${String(cur) === String(o.value)}">${esc(o.label)}</button>`).join('')}
  </div></div>`;
}

export function render(el) {
  const r = classifyFamily(state.screening);
  const urgentCls = r.segmentId === 'B' || r.segmentId === 'excluded' ? 'danger' : r.segmentId === 'C' ? 'gold' : 'ok';
  el.innerHTML = `
    ${pageHead('FAMILY CHECK', '1 分鐘家庭快篩', '勾選父母目前的狀況，判斷家裡該多快開始整理、下一步該看哪裡。依固定規則判斷，選擇只存在這台裝置。')}
    <div class="grid g-main">
      <section class="card stack" aria-label="快篩問卷">
        ${group('parentAge', '父母年齡（較年長的一方）', AGE_OPTIONS)}
        ${group('health', '健康狀態', HEALTH_OPTIONS)}
        ${group('capacity', '判斷能力', CAPACITY_OPTIONS)}
        ${group('marital', '婚姻狀態', MARITAL_OPTIONS)}
        ${group('trigger', '最近發生的事', TRIGGER_OPTIONS)}
        ${group('assetBand', '家庭資產大約', ASSET_OPTIONS)}
        ${state.screening.assetBand === 'over3000' ? group('assetType', '資產型態', ASSET_TYPE_OPTIONS) : ''}
      </section>
      <section class="card kpi ${urgentCls}" aria-live="polite">
        <div class="kpi-label">你家的分群結果</div>
        <div class="kpi-value">${esc(r.code)}｜${esc(r.label)}</div>
        <div class="row mt"><span class="pill ${urgentCls === 'danger' ? 'pill-danger' : urgentCls === 'gold' ? 'pill-gold' : 'pill-ok'}">急迫度：${esc(r.urgency)}</span></div>
        <p class="small muted">觸發原因：${r.reasons.map(esc).join('；')}</p>
        <h3>建議下一步</h3>
        <ol>${r.nextSteps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
        <div class="alert alert-gold">${esc(r.track.text)}</div>
        <div class="row mt">
          ${r.track.caseId ? `<button class="btn btn-primary" id="goCase">進入${esc(r.track.caseLabel)}</button>` : '<a class="btn btn-primary" href="#/collect">從文件盤點開始整理家庭清冊</a>'}
          <a class="btn" href="#/personal">用我家的數字試算</a>
        </div>
        <p class="small muted mt">以上為一般資訊提醒，不構成個案法律或稅務意見。</p>
      </section>
    </div>
    <section class="card mt">
      <div class="card-head"><h2>趁父母還能自己決定時，先辦好這四件事</h2><span class="sub">需本人意識清楚時親自辦理</span></div>
      <div class="grid g-4">
        ${FOUR_THINGS.map((t, i) => `<div class="card"><div class="eyebrow">0${i + 1}</div><h3 style="margin:4px 0">${t[0]}</h3><p class="small">${t[1]}</p><span class="pill pill-navy">${t[2]}</span></div>`).join('')}
      </div>
    </section>`;

  el.querySelectorAll('[data-k]').forEach(b =>
    b.addEventListener('click', () => {
      const k = b.dataset.k;
      const v = k === 'parentAge' ? Number(b.dataset.v) : b.dataset.v;
      update(s => (s.screening[k] = v));
    })
  );
  el.querySelector('#goCase')?.addEventListener('click', () => {
    update(s => (s.caseId = r.track.caseId), `快篩結果：進入${r.track.caseLabel}`);
    location.hash = '#/collect';
  });
}
