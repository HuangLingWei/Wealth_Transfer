import { scenario } from '../core/store.js';
import { esc, pageHead, srcButtons, download, stamp, toast } from '../core/ui.js';

export function render(el) {
  const sc = scenario();
  const list = sc.dispatch;
  const md = () =>
    `# 跨專業派工清單｜${sc.caseData.shortLabel}\n\n產出時間：${new Date().toLocaleString('zh-TW')}\n\n` +
    list.map(d => `- [${d.priority}] ${d.partyLabel}：${d.task}`).join('\n') +
    `\n\n> ${sc.caseData.disclaimer}\n`;

  el.innerHTML = `
    ${pageHead('FAMILY PM', '跨專業落地派工清單', '中立 Family PM 統籌律師、會計師、地政士與信託銀行的執行順序。清單依沙盤策略、特留分結果與缺件狀態自動產生。',
      '<button class="btn" id="copy">複製清單</button><button class="btn btn-primary" id="dl">下載 Markdown</button>')}
    <section class="grid g-4">
      <div class="card kpi danger"><div class="kpi-label">P0 優先</div><div class="kpi-value num">${list.filter(d => d.priority === 'P0').length}</div></div>
      <div class="card kpi"><div class="kpi-label">P1 排程</div><div class="kpi-value num">${list.filter(d => d.priority === 'P1').length}</div></div>
      <div class="card kpi gold"><div class="kpi-label">合作專業</div><div class="kpi-value num">${new Set(list.map(d => d.party)).size}</div></div>
      <div class="card kpi ${sc.reserved.violated ? 'danger' : 'ok'}"><div class="kpi-label">特留分</div><div class="kpi-value">${sc.reserved.violated ? '需律師處理' : '合規'}</div></div>
    </section>
    <section class="stack mt">
      ${list.map((d, i) => `
        <article class="card">
          <div class="row between"><div class="row"><span class="pill ${d.priority === 'P0' ? 'pill-danger' : 'pill-info'}">${d.priority}</span><strong>${esc(d.partyLabel)}</strong></div><span class="small muted">#${i + 1}</span></div>
          <p style="margin:8px 0 0">${esc(d.task)}</p>${srcButtons(d.sourceIds)}
        </article>`).join('')}
    </section>
    <div class="alert alert-gold mt"><strong>專業邊界</strong>AI 提供證據整理與風險初篩，金額由確定性規則計算，顧問覆核證據與判斷。正式法律意見與稅務申報由執業專業人員辦理。</div>`;

  el.querySelector('#dl').addEventListener('click', () => { download(`派工清單-${sc.caseData.id}-${stamp()}.md`, md(), 'text/markdown'); toast('已下載派工清單'); });
  el.querySelector('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(md()); toast('已複製到剪貼簿'); } catch { toast('瀏覽器不允許複製，請改用下載', 'err'); }
  });
}
