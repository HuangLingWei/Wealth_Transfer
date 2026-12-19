import{a as n,p,e as l,u as r}from"./index-CX4XJq4D.js";import{c as v,H as g,C as $,M as u,T as m,A as b,a as I}from"./family-segment-CRCaUjdC.js";const T=[{value:60,label:"未滿 65 歲"},{value:72,label:"65～79 歲"},{value:82,label:"80～84 歲"},{value:87,label:"85 歲以上"}],S=[["意定監護","預先指定將來失智或失能時由誰擔任監護人，避免日後只能由法院選定。","轉介：執業律師"],["安養信託","把養老資金交由銀行信託專款專用，降低詐騙與被不當挪用的風險。","轉介：銀行信託部"],["指定聯絡人","大額交易或保單異動時通知家人；目前需在每家銀行、保險公司分別設定。","辦理：各往來金融機構"],["開通保險存摺","查詢父母名下所有人身保險；只能由本人以自然人憑證等方式登入，子女無法代查。","辦理：壽險公會保險存摺"]];function t(c,a,i){const s=n.screening[c];return`<div class="field"><span>${a}</span><div class="chip-group" role="group" aria-label="${a}">
    ${i.map(e=>`<button class="chip" data-k="${c}" data-v="${e.value}" aria-pressed="${String(s)===String(e.value)}">${l(e.label)}</button>`).join("")}
  </div></div>`}function O(c){const a=v(n.screening),i=a.segmentId==="B"||a.segmentId==="excluded"?"danger":a.segmentId==="C"?"gold":"ok";c.innerHTML=`
    ${p("FAMILY CHECK","1 分鐘家庭快篩","勾選父母目前的狀況，判斷家裡該多快開始整理、下一步該看哪裡。依固定規則判斷，選擇只存在這台裝置。")}
    <div class="grid g-main">
      <section class="card stack" aria-label="快篩問卷">
        ${t("parentAge","父母年齡（較年長的一方）",T)}
        ${t("health","健康狀態",g)}
        ${t("capacity","判斷能力",$)}
        ${t("marital","婚姻狀態",u)}
        ${t("trigger","最近發生的事",m)}
        ${t("assetBand","家庭資產大約",b)}
        ${n.screening.assetBand==="over3000"?t("assetType","資產型態",I):""}
      </section>
      <section class="card kpi ${i}" aria-live="polite">
        <div class="kpi-label">你家的分群結果</div>
        <div class="kpi-value">${l(a.code)}｜${l(a.label)}</div>
        <div class="row mt"><span class="pill ${i==="danger"?"pill-danger":i==="gold"?"pill-gold":"pill-ok"}">急迫度：${l(a.urgency)}</span></div>
        <p class="small muted">觸發原因：${a.reasons.map(l).join("；")}</p>
        <h3>建議下一步</h3>
        <ol>${a.nextSteps.map(s=>`<li>${l(s)}</li>`).join("")}</ol>
        <div class="alert alert-gold">${l(a.track.text)}</div>
        <div class="row mt">
          ${a.track.caseId?`<button class="btn btn-primary" id="goCase">進入${l(a.track.caseLabel)}</button>`:'<a class="btn btn-primary" href="#/collect">從文件盤點開始整理家庭清冊</a>'}
          <a class="btn" href="#/personal">用我家的數字試算</a>
        </div>
        <p class="small muted mt">以上為一般資訊提醒，不構成個案法律或稅務意見。</p>
      </section>
    </div>
    <section class="card mt">
      <div class="card-head"><h2>趁父母還能自己決定時，先辦好這四件事</h2><span class="sub">需本人意識清楚時親自辦理</span></div>
      <div class="grid g-4">
        ${S.map((s,e)=>`<div class="card"><div class="eyebrow">0${e+1}</div><h3 style="margin:4px 0">${s[0]}</h3><p class="small">${s[1]}</p><span class="pill pill-navy">${s[2]}</span></div>`).join("")}
      </div>
    </section>`,c.querySelectorAll("[data-k]").forEach(s=>s.addEventListener("click",()=>{const e=s.dataset.k,d=e==="parentAge"?Number(s.dataset.v):s.dataset.v;r(o=>o.screening[e]=d)})),c.querySelector("#goCase")?.addEventListener("click",()=>{r(s=>s.caseId=a.track.caseId,`快篩結果：進入${a.track.caseLabel}`),location.hash="#/collect"})}export{O as render};
