import{p,e as a,v as c,q as u}from"./index-CX4XJq4D.js";let d="",s="all";function $(l){const r=Object.values(u),o=[...new Set(r.map(e=>e.statute))],n=()=>{const e=d.trim(),i=r.filter(t=>(s==="all"||t.statute===s)&&(!e||`${t.statute}${t.article}${t.title}${t.summary}`.includes(e)));l.querySelector("#srcBody").innerHTML=i.length?i.map(t=>`<tr><td><strong>${a(t.statute)}</strong><br/>${a(t.article)}</td><td>${a(t.title)}<div class="small muted">${a(t.summary.slice(0,80))}…</div></td><td><span class="pill pill-gold">${a(t.effectiveYear)}</span></td>
          <td class="r"><div class="row" style="justify-content:flex-end"><button class="btn btn-sm" data-src="${a(t.id)}">摘要</button><a class="btn btn-sm" href="${a(t.officialUrl)}" target="_blank" rel="noopener noreferrer">原文 ↗</a></div></td></tr>`).join(""):'<tr><td colspan="4"><div class="empty">沒有符合的法源</div></td></tr>',l.querySelector("#srcCount").textContent=`${i.length} / ${r.length} 條`};l.innerHTML=`
    ${p("LEGAL SOURCES","官方法源索引",`單一 .gov.tw 真值庫，所有紅旗與試算結論都連到全國法規資料庫原文。版本 ${a(c.version)}，更新於 ${a(c.updatedAt)}。`)}
    <div class="card">
      <div class="row between">
        <div class="row">
          <input class="input" id="srcQ" placeholder="搜尋條號、關鍵字（例如：特留分、§15）" value="${a(d)}" aria-label="搜尋法源" style="min-width:260px" />
          <select class="input" id="srcLaw" aria-label="依法規篩選" style="width:auto"><option value="all">全部法規</option>${o.map(e=>`<option ${e===s?"selected":""}>${a(e)}</option>`).join("")}</select>
        </div>
        <span class="pill" id="srcCount"></span>
      </div>
      <div class="table-wrap mt"><table><thead><tr><th>法規</th><th>重點</th><th>效力</th><th class="r">查看</th></tr></thead><tbody id="srcBody"></tbody></table></div>
    </div>`,n(),l.querySelector("#srcQ").addEventListener("input",e=>{d=e.target.value,n()}),l.querySelector("#srcLaw").addEventListener("change",e=>{s=e.target.value,n()})}export{$ as render};
