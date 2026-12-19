import{s as n,p as c,e as r,d as o,i as p,j as v,t as e}from"./index-CX4XJq4D.js";function k(t){const i=n(),s=i.dispatch,l=()=>`# 跨專業派工清單｜${i.caseData.shortLabel}

產出時間：${new Date().toLocaleString("zh-TW")}

`+s.map(a=>`- [${a.priority}] ${a.partyLabel}：${a.task}`).join(`
`)+`

> ${i.caseData.disclaimer}
`;t.innerHTML=`
    ${c("FAMILY PM","跨專業落地派工清單","中立 Family PM 統籌律師、會計師、地政士與信託銀行的執行順序。清單依沙盤策略、特留分結果與缺件狀態自動產生。",'<button class="btn" id="copy">複製清單</button><button class="btn btn-primary" id="dl">下載 Markdown</button>')}
    <section class="grid g-4">
      <div class="card kpi danger"><div class="kpi-label">P0 優先</div><div class="kpi-value num">${s.filter(a=>a.priority==="P0").length}</div></div>
      <div class="card kpi"><div class="kpi-label">P1 排程</div><div class="kpi-value num">${s.filter(a=>a.priority==="P1").length}</div></div>
      <div class="card kpi gold"><div class="kpi-label">合作專業</div><div class="kpi-value num">${new Set(s.map(a=>a.party)).size}</div></div>
      <div class="card kpi ${i.reserved.violated?"danger":"ok"}"><div class="kpi-label">特留分</div><div class="kpi-value">${i.reserved.violated?"需律師處理":"合規"}</div></div>
    </section>
    <section class="stack mt">
      ${s.map((a,d)=>`
        <article class="card">
          <div class="row between"><div class="row"><span class="pill ${a.priority==="P0"?"pill-danger":"pill-info"}">${a.priority}</span><strong>${r(a.partyLabel)}</strong></div><span class="small muted">#${d+1}</span></div>
          <p style="margin:8px 0 0">${r(a.task)}</p>${o(a.sourceIds)}
        </article>`).join("")}
    </section>
    <div class="alert alert-gold mt"><strong>專業邊界</strong>AI 提供證據整理與風險初篩，金額由確定性規則計算，顧問覆核證據與判斷。正式法律意見與稅務申報由執業專業人員辦理。</div>`,t.querySelector("#dl").addEventListener("click",()=>{p(`派工清單-${i.caseData.id}-${v()}.md`,l(),"text/markdown"),e("已下載派工清單")}),t.querySelector("#copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(l()),e("已複製到剪貼簿")}catch{e("瀏覽器不允許複製，請改用下載","err")}})}export{k as render};
