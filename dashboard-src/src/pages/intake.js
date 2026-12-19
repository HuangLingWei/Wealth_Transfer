import SAMPLE from '../data/doc-a04-securities-statement.sample.txt?raw';
import { CASES } from '../core/store.js';
import { esc, fmt, pageHead, srcButtons, download, toast } from '../core/ui.js';
import { aiDeepDiveButton } from '../core/ai-deepdive.js';
import { INTAKE_CATEGORIES, INTAKE_EXPECTED_CATEGORY, INTAKE_SOURCE_DOC_ID, readIntakeSample, crossCheck, intakeExport } from '../domain/intake-sample.js';

// 文件接收與去識別化：原始文件 → 本機遮罩 → 離線 AI 抽取欄位與雙向核對 → 法條與交接 JSON
const STEPS = ['選擇文件分類', '本機遮罩', 'AI 抽取與雙向核對', '法條與交接 JSON'];
const ACTIONS = ['讀取範本文字', '執行本機遮罩', '比對 AI 抽取結果', '產生交接 JSON'];
const DRAG = 'application/x-wealth-transfer-intake';
const CAT = { stock: '上市櫃股票', real_estate: '不動產', cash: '現金存款', insurance_risk: '人身保險', gift_2yr: '2 年內贈與', company_equity: '未上市股權' };

let stage = 0; // 0 選分類、1 已讀範本、2 已遮罩、3 已核對
let selected = '';
let snap = null; // 原文只留在記憶體，不寫入 localStorage

const caseA = () => Object.values(CASES).find(c => c.documents.some(d => d.id === INTAKE_SOURCE_DOC_ID));

// 把指定字串包成 <mark>（先跳脫，再依出現順序標記）
function highlight(text, values) {
  let out = '';
  let rest = text;
  for (const v of [...new Set(values)].sort((a, b) => text.indexOf(a) - text.indexOf(b))) {
    const i = rest.indexOf(v);
    if (i < 0) continue;
    out += esc(rest.slice(0, i)) + `<mark>${esc(v)}</mark>`;
    rest = rest.slice(i + v.length);
  }
  return out + esc(rest);
}

export function render(el) {
  const c = caseA();
  const doc = c?.documents.find(d => d.id === INTAKE_SOURCE_DOC_ID);
  const asset = c?.assets.find(a => a.sourceDocId === INTAKE_SOURCE_DOC_ID);
  const check = snap && asset ? crossCheck(snap.amount, asset.marketWan) : null;
  const holdSum = snap ? snap.holdings.reduce((s, h) => s + h.value, 0) : 0;
  const catOk = selected === INTAKE_EXPECTED_CATEGORY;

  el.innerHTML = `
    ${pageHead('STAGE 1 → 2', '文件接收與 AI 證據鏈', '用一份虛構證券存摺走完整條證據鏈：原始文件先在瀏覽器本機遮罩個資，再和離線 AI 抽取的欄位雙向核對，最後連到計稅法條，產出不含個資的交接 JSON。',
      `${aiDeepDiveButton('audit')}<button class="btn" id="intakeReset" ${selected ? '' : 'disabled'}>重新開始</button>`)}
    <ol class="intake-steps" aria-label="證據鏈進度">${STEPS.map((s, i) => `<li class="${i < stage ? 'done' : i === stage ? 'now' : ''}" ${i === stage ? 'aria-current="step"' : ''}><b>${i < stage ? '✓' : i + 1}</b>${s}</li>`).join('')}</ol>

    <section class="grid g-2-1">
      <div class="card">
        <div class="card-head"><h2>1. 這份文件屬於哪一類？</h2><span class="sub">拖曳範本到分類，或直接點選</span></div>
        <div class="intake-sample" draggable="true" id="intakeSample" tabindex="0" aria-label="範本文件：證券存摺庫存資料">
          <span class="intake-doc-ico" aria-hidden="true">▤</span>
          <div><strong>證券存摺庫存資料.pdf</strong><div class="small muted">虛構示範文件・人名、證號、帳號、地址皆為虛構</div></div>
        </div>
        <div class="intake-cats mt" role="group" aria-label="文件分類">${INTAKE_CATEGORIES.map(k => `<button class="intake-cat" data-cat="${esc(k)}" aria-pressed="${selected === k}">${esc(k)}</button>`).join('')}</div>
        <div class="row mt"><button class="btn btn-primary" id="intakeNext" ${selected ? '' : 'disabled'} ${stage === 3 ? 'data-final' : ''}>${ACTIONS[stage]}</button>
          <span class="small muted" role="status">${selected ? `已選擇「${esc(selected)}」` : '尚未選擇分類'}</span></div>
      </div>
      <div class="card">
        <div class="card-head"><h3>這頁示範什麼</h3></div>
        <ul class="ai-dd-list">
          <li><strong>確定性遮罩：</strong>身分證、手機、帳號、戶名、地址在瀏覽器內遮罩，原文不上傳、不存檔。</li>
          <li><strong>AI 抽取：</strong>欄位來自離線 AI 的抽取結果（公開版不即時呼叫模型）。</li>
          <li><strong>雙向核對：</strong>拿原件金額和 AI 抽取值互相比對，抓少打一個零這類錯誤。</li>
          <li><strong>法源綁定：</strong>每個結論連到全國法規資料庫原文。</li>
        </ul>
      </div>
    </section>

    <section class="grid g-2 mt">
      <div class="card"><div class="card-head"><h3>原始文字節錄</h3>${stage >= 2 ? '<span class="pill pill-danger">含個資・只在本機</span>' : ''}</div>
        <pre class="intake-pre">${snap ? (stage >= 2 ? highlight(snap.original, snap.redactions.map(r => r.original)) : esc(snap.original)) : '<span class="muted">選擇分類後，按「讀取範本文字」。</span>'}</pre></div>
      <div class="card"><div class="card-head"><h3>遮罩後文字</h3>${stage >= 2 ? `<span class="pill pill-ok">已遮罩 ${snap.redactions.length} 個欄位</span>` : ''}</div>
        <pre class="intake-pre">${stage >= 2 ? highlight(snap.masked, snap.redactions.map(r => r.masked)) : '<span class="muted">等待執行本機遮罩。</span>'}</pre></div>
    </section>

    ${stage >= 2 ? `
    <section class="card mt">
      <div class="card-head"><h3>2. 本機遮罩紀錄</h3><span class="sub">交出去的只有「遮罩了哪類欄位」，沒有原文</span></div>
      <div class="table-wrap"><table><thead><tr><th>欄位類型</th><th>原文</th><th>遮罩後</th><th>處理</th></tr></thead><tbody>
        ${snap.redactions.map(r => `<tr><td>${esc(r.label)}</td><td class="muted">${esc(r.original.replace(/./g, '•'))}</td><td><strong>${esc(r.masked)}</strong></td><td><span class="pill pill-info">本機遮罩</span></td></tr>`).join('')}
      </tbody></table></div>
    </section>` : ''}

    ${stage >= 3 && check ? `
    <section class="grid g-2 mt">
      <div class="card">
        <div class="card-head"><h3>3. 離線 AI 抽取欄位</h3><span class="pill pill-info">來源 ${esc(INTAKE_SOURCE_DOC_ID)}</span></div>
        <div class="table-wrap"><table><tbody>
          <tr><td>資產名稱</td><td><strong>${esc(asset.name)}</strong></td></tr>
          <tr><td>資產類別</td><td>${CAT[asset.category] || esc(asset.category)}</td></tr>
          <tr><td>市價</td><td class="num">${fmt(asset.marketWan)} 萬</td></tr>
          <tr><td>計稅值</td><td class="num">${fmt(asset.taxWan)} 萬</td></tr>
          <tr><td>高流動性</td><td>${asset.liquidStock ? '是' : '否'}</td></tr>
        </tbody></table></div>
        <p class="small muted mt">對應文件：${esc(doc?.name || '')}（${esc(c.shortLabel)}）</p>
      </div>
      <div class="card">
        <div class="card-head"><h3>雙向核對</h3><span class="pill ${check.match && holdSum === snap.amount && catOk ? 'pill-ok' : 'pill-danger'}">${check.match && holdSum === snap.amount && catOk ? '全部相符' : '有項目待確認'}</span></div>
        <div class="stack">
          <div class="flag ${catOk ? 'ok' : 'warn'}"><h4>分類核對</h4><p>${catOk ? `相符：${esc(INTAKE_EXPECTED_CATEGORY)}` : `不符：你選了「${esc(selected)}」，建議歸入「${esc(INTAKE_EXPECTED_CATEGORY)}」。`}</p></div>
          <div class="flag ${holdSum === snap.amount ? 'ok' : 'danger'}"><h4>明細加總 vs 累計市值</h4><p>${snap.holdings.length} 檔明細加總 ${fmt(holdSum)} 元，原件累計市值 ${fmt(snap.amount)} 元：${holdSum === snap.amount ? '一致' : '不一致，請人工檢查'}。</p></div>
          <div class="flag ${check.match ? 'ok' : 'danger'}"><h4>原件金額 vs AI 抽取值</h4><p>原件 ${fmt(check.sampleWan)} 萬，AI 抽取 ${fmt(check.extractedWan)} 萬，差額 ${fmt(Math.abs(check.diffWan))} 萬：${check.match ? '一致' : '差距超過 0.1%，退回人工核對'}。</p></div>
        </div>
      </div>
    </section>
    <section class="card mt">
      <div class="card-head"><h3>4. 綁定法條與下一步</h3></div>
      <div class="stack">
        <div class="flag ok"><h4>上市櫃股票以死亡日收盤價（市價）計入遺產</h4><p>這筆 ${fmt(asset.marketWan)} 萬會直接進入階段 3 的遺產總額；缺了這份文件，稅額會被低估。</p>${srcButtons(['tw-egta-art10'])}</div>
        <div class="flag warn"><h4>高流動性資產：可作為生前分年贈與的來源</h4><p>由顧問評估是否運用每年贈與免稅額提前移轉，AI 只提示、不做決定。</p>${srcButtons(['tw-egta-art22'])}</div>
      </div>
      <div class="row mt"><button class="btn btn-primary" id="intakeJson">下載交接 JSON</button><a class="btn" href="#/collect">回到文件盤點</a><a class="btn" href="#/audit">前往 AI 法稅稽核 →</a></div>
    </section>` : ''}`;

  const rerender = () => render(el);
  const pick = k => { selected = k; rerender(); el.querySelector(`[data-cat="${CSS.escape(k)}"]`)?.focus(); };

  el.querySelectorAll('[data-cat]').forEach(b => {
    b.addEventListener('click', () => pick(b.dataset.cat));
    b.addEventListener('dragover', e => { if (e.dataTransfer.types.includes(DRAG)) { e.preventDefault(); b.classList.add('drop'); } });
    b.addEventListener('dragleave', () => b.classList.remove('drop'));
    b.addEventListener('drop', e => { e.preventDefault(); b.classList.remove('drop'); if (e.dataTransfer.getData(DRAG) === INTAKE_SOURCE_DOC_ID) pick(b.dataset.cat); });
  });
  el.querySelector('#intakeSample').addEventListener('dragstart', e => { e.dataTransfer.setData(DRAG, INTAKE_SOURCE_DOC_ID); e.dataTransfer.effectAllowed = 'copy'; });
  el.querySelector('#intakeNext').addEventListener('click', () => {
    if (stage === 3) {
      download(`intake-${INTAKE_SOURCE_DOC_ID}.json`, JSON.stringify(intakeExport(snap, selected), null, 2));
      toast('已下載交接 JSON（只含遮罩紀錄，不含原文）');
      return;
    }
    if (!snap) {
      try { snap = readIntakeSample(SAMPLE); } catch (err) { toast(`範本讀取失敗：${err.message}`, 'warn'); return; }
    }
    stage += 1;
    rerender();
    el.querySelector('#intakeNext')?.focus();
  });
  el.querySelector('#intakeReset').addEventListener('click', () => { stage = 0; selected = ''; snap = null; rerender(); });
  el.querySelector('#intakeJson')?.addEventListener('click', () => el.querySelector('#intakeNext').click());
}
