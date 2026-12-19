import { update, scenario, snapshot, restore, markTour } from '../core/store.js';
import { esc, wan, signed, pageHead, openOverlay, toast } from '../core/ui.js';
import { aiDeepDiveButton } from '../core/ai-deepdive.js';

let filter = 'all';
let view = 'cards';

function preview(doc) {
  openOverlay(
    'modal',
    `<div class="overlay-head"><div><div class="eyebrow">${esc(doc.category)}｜模擬脫敏原件</div><h2>${esc(doc.name)}</h2></div>
      <button class="icon-btn" data-close aria-label="關閉">✕</button></div>
     <pre>${esc(doc.preview)}</pre>
     <p class="small muted">所有畫面均為虛構個案資料，證號與帳號已於本機遮罩。</p>`,
    { label: doc.name }
  );
}

export function render(el) {
  const sc = scenario();
  const { caseData, missing, missingDocDelta: delta, display, complete } = sc;
  const miss = new Set(missing);
  const docs = caseData.documents.filter(d => (filter === 'all' ? true : filter === 'missing' ? miss.has(d.id) : !miss.has(d.id)));
  const classic = caseData.documents.find(d => d.classicMissing);
  markTour('picked');

  const card = d => {
    const m = miss.has(d.id);
    return `<article class="card doc ${m ? 'missing' : ''}">
      <div class="row between"><span class="pill ${m ? 'pill-danger' : 'pill-ok'}">${m ? '未繳交' : '已繳交'}</span>
        <span class="small muted">${esc(d.category)}・${esc(d.estimatedTime)}</span></div>
      <h3>${esc(d.name)} ${d.classicMissing ? '<span class="pill pill-gold">經典實測</span>' : ''}</h3>
      <p>${esc(d.summary)}</p>
      <dl>
        <dt>調閱管道</dt><dd>${esc(d.acquisitionGuide)}</dd>
        ${d.storedAt ? `<dt>放在哪裡</dt><dd>${esc(d.storedAt)}</dd>` : ''}
        ${d.whoKnows ? `<dt>誰知道</dt><dd>${esc(d.whoKnows)}</dd>` : ''}
      </dl>
      ${m && d.missingImpact ? `<div class="alert alert-danger small">${esc(d.missingImpact)}</div>` : ''}
      <div class="row">
        <button class="btn btn-sm" data-preview="${d.id}">檢視模擬原件</button>
        <button class="btn btn-sm ${m ? 'btn-primary' : 'btn-danger'}" data-toggle="${d.id}" aria-pressed="${m}">${m ? '標記為已補件' : '模擬未繳交'}</button>
      </div>
    </article>`;
  };

  const table = () => `<div class="table-wrap"><table>
    <thead><tr><th>狀態</th><th>文件</th><th>類別</th><th>放在哪裡</th><th>誰知道</th><th>預估時間</th><th class="r">操作</th></tr></thead>
    <tbody>${docs.map(d => {
      const m = miss.has(d.id);
      return `<tr><td><span class="pill ${m ? 'pill-danger' : 'pill-ok'}">${m ? '未繳交' : '已繳交'}</span></td>
        <td><strong>${esc(d.name)}</strong></td><td>${esc(d.category)}</td><td>${esc(d.storedAt || '—')}</td><td>${esc(d.whoKnows || '—')}</td><td>${esc(d.estimatedTime)}</td>
        <td class="r"><div class="row" style="justify-content:flex-end"><button class="btn btn-sm" data-preview="${d.id}">原件</button><button class="btn btn-sm" data-toggle="${d.id}">${m ? '補件' : '缺件'}</button></div></td></tr>`;
    }).join('')}</tbody></table></div>`;

  el.innerHTML = `
    ${pageHead('STAGE 1', '客戶文件盤點', `${esc(caseData.shortLabel)}：每份文件附台灣在地線上調閱管道（集保 e 手掌握、保險存摺、地政電子謄本、國稅局歸戶清單），目標把 2～3 週準備期壓縮到 1～2 天。任一文件可反選為「未繳交」測試缺件衝擊。`,
      `${aiDeepDiveButton('collect')}${classic ? '<button class="btn btn-gold" id="classic">一鍵測試經典漏件</button>' : ''}<button class="btn" id="fillAll" ${missing.length ? '' : 'disabled'}>全部補齊</button>`)}

    <section class="grid g-4">
      <div class="card kpi"><div class="kpi-label">已繳交</div><div class="kpi-value num">${caseData.documents.length - missing.length}<small>/ ${caseData.documents.length}</small></div></div>
      <div class="card kpi ${missing.length ? 'danger' : 'ok'}"><div class="kpi-label">缺件</div><div class="kpi-value num">${missing.length}<small>份</small></div></div>
      <div class="card kpi gold"><div class="kpi-label">依手上文件試算</div><div class="kpi-value num">${wan(display.taxWan)}</div><div class="kpi-foot">全件基準 ${wan(complete.taxWan)}</div></div>
      <div class="card kpi ${delta.taxDiffWan ? 'danger' : 'ok'}"><div class="kpi-label">缺件造成的稅額差</div><div class="kpi-value num">${signed(delta.taxDiffWan)}<small>萬</small></div></div>
    </section>

    <div class="alert alert-gold mt"><strong>家庭清冊視角</strong>每份文件同時記下「放在哪裡、誰知道」，父母突然住院時其他家人也找得到。系統只記放置位置與知情人，不記密碼、印鑑內容或完整帳號。</div>

    <div class="row between mt">
      <div class="seg" role="group" aria-label="篩選">
        ${[['all', '全部'], ['ok', '已繳交'], ['missing', '未繳交']].map(([k, l]) => `<button data-filter="${k}" aria-pressed="${filter === k}">${l}</button>`).join('')}
      </div>
      <div class="seg" role="group" aria-label="檢視方式">
        ${[['cards', '卡片'], ['table', '表格']].map(([k, l]) => `<button data-view="${k}" aria-pressed="${view === k}">${l}</button>`).join('')}
      </div>
    </div>

    <section class="mt">
      ${docs.length ? (view === 'cards' ? `<div class="doc-grid">${docs.map(card).join('')}</div>` : table()) : '<div class="empty">沒有符合條件的文件</div>'}
    </section>`;

  el.querySelectorAll('[data-toggle]').forEach(b =>
    b.addEventListener('click', () => {
      const id = b.dataset.toggle;
      const doc = caseData.documents.find(d => d.id === id);
      const nowMissing = !miss.has(id);
      const snap = snapshot();
      if (nowMissing) markTour('simulated'); else markTour('recalculated');
      update(s => {
        const set = new Set(s.missing[s.caseId] || []);
        nowMissing ? set.add(id) : set.delete(id);
        s.missing[s.caseId] = [...set];
      }, `${nowMissing ? '模擬未繳交' : '補件'}：${doc.name}`);
      toast(nowMissing ? `已模擬未繳交：${doc.name}` : `已補件：${doc.name}`, nowMissing ? 'err' : 'ok', { action: { label: '復原', fn: () => restore(snap) } });
    })
  );
  el.querySelectorAll('[data-preview]').forEach(b =>
    b.addEventListener('click', () => preview(caseData.documents.find(d => d.id === b.dataset.preview)))
  );
  el.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => { filter = b.dataset.filter; render(el); }));
  el.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; render(el); }));
  el.querySelector('#classic')?.addEventListener('click', () => {
    const snap = snapshot();
    markTour('simulated');
    update(s => (s.missing[s.caseId] = [classic.id]), `一鍵測試經典漏件：${classic.name}`);
    toast(`已模擬漏交：${classic.name}`, 'err', { action: { label: '復原', fn: () => restore(snap) } });
  });
  el.querySelector('#fillAll')?.addEventListener('click', () => {
    const snap = snapshot();
    markTour('recalculated');
    update(s => (s.missing[s.caseId] = []), '全部補齊缺件');
    toast('已全部補齊', 'ok', { action: { label: '復原', fn: () => restore(snap) } });
  });
}
