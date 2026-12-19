import { LEGAL, LEGAL_META } from '../core/store.js';
import { esc, pageHead } from '../core/ui.js';

let q = '';
let law = 'all';

export function render(el) {
  const all = Object.values(LEGAL);
  const laws = [...new Set(all.map(s => s.statute))];
  const draw = () => {
    const k = q.trim();
    const list = all.filter(s => (law === 'all' || s.statute === law) && (!k || `${s.statute}${s.article}${s.title}${s.summary}`.includes(k)));
    el.querySelector('#srcBody').innerHTML = list.length
      ? list.map(s => `<tr><td><strong>${esc(s.statute)}</strong><br/>${esc(s.article)}</td><td>${esc(s.title)}<div class="small muted">${esc(s.summary.slice(0, 80))}…</div></td><td><span class="pill pill-gold">${esc(s.effectiveYear)}</span></td>
          <td class="r"><div class="row" style="justify-content:flex-end"><button class="btn btn-sm" data-src="${esc(s.id)}">摘要</button><a class="btn btn-sm" href="${esc(s.officialUrl)}" target="_blank" rel="noopener noreferrer">原文 ↗</a></div></td></tr>`).join('')
      : '<tr><td colspan="4"><div class="empty">沒有符合的法源</div></td></tr>';
    el.querySelector('#srcCount').textContent = `${list.length} / ${all.length} 條`;
  };
  el.innerHTML = `
    ${pageHead('LEGAL SOURCES', '官方法源索引', `單一 .gov.tw 真值庫，所有紅旗與試算結論都連到全國法規資料庫原文。版本 ${esc(LEGAL_META.version)}，更新於 ${esc(LEGAL_META.updatedAt)}。`)}
    <div class="card">
      <div class="row between">
        <div class="row">
          <input class="input" id="srcQ" placeholder="搜尋條號、關鍵字（例如：特留分、§15）" value="${esc(q)}" aria-label="搜尋法源" style="min-width:260px" />
          <select class="input" id="srcLaw" aria-label="依法規篩選" style="width:auto"><option value="all">全部法規</option>${laws.map(l => `<option ${l === law ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
        </div>
        <span class="pill" id="srcCount"></span>
      </div>
      <div class="table-wrap mt"><table><thead><tr><th>法規</th><th>重點</th><th>效力</th><th class="r">查看</th></tr></thead><tbody id="srcBody"></tbody></table></div>
    </div>`;
  draw();
  el.querySelector('#srcQ').addEventListener('input', e => { q = e.target.value; draw(); });
  el.querySelector('#srcLaw').addEventListener('change', e => { law = e.target.value; draw(); });
}
