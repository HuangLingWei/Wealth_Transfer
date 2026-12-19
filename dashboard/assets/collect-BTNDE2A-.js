import{s as I,m as o,p as j,e as s,w as k,b as D,c as u,u as g,t as b,r as h,o as T}from"./index-CX4XJq4D.js";let v="all",w="cards";function M(e){T("modal",`<div class="overlay-head"><div><div class="eyebrow">${s(e.category)}｜模擬脫敏原件</div><h2>${s(e.name)}</h2></div>
      <button class="icon-btn" data-close aria-label="關閉">✕</button></div>
     <pre>${s(e.preview)}</pre>
     <p class="small muted">所有畫面均為虛構個案資料，證號與帳號已於本機遮罩。</p>`,{label:e.name})}function y(e){const E=I(),{caseData:i,missing:d,missingDocDelta:f,display:A,complete:S}=E,n=new Set(d),m=i.documents.filter(t=>v==="all"?!0:v==="missing"?n.has(t.id):!n.has(t.id)),r=i.documents.find(t=>t.classicMissing);o("picked");const L=t=>{const a=n.has(t.id);return`<article class="card doc ${a?"missing":""}">
      <div class="row between"><span class="pill ${a?"pill-danger":"pill-ok"}">${a?"未繳交":"已繳交"}</span>
        <span class="small muted">${s(t.category)}・${s(t.estimatedTime)}</span></div>
      <h3>${s(t.name)} ${t.classicMissing?'<span class="pill pill-gold">經典實測</span>':""}</h3>
      <p>${s(t.summary)}</p>
      <dl>
        <dt>調閱管道</dt><dd>${s(t.acquisitionGuide)}</dd>
        ${t.storedAt?`<dt>放在哪裡</dt><dd>${s(t.storedAt)}</dd>`:""}
        ${t.whoKnows?`<dt>誰知道</dt><dd>${s(t.whoKnows)}</dd>`:""}
      </dl>
      ${a&&t.missingImpact?`<div class="alert alert-danger small">${s(t.missingImpact)}</div>`:""}
      <div class="row">
        <button class="btn btn-sm" data-preview="${t.id}">檢視模擬原件</button>
        <button class="btn btn-sm ${a?"btn-primary":"btn-danger"}" data-toggle="${t.id}" aria-pressed="${a}">${a?"標記為已補件":"模擬未繳交"}</button>
      </div>
    </article>`},q=()=>`<div class="table-wrap"><table>
    <thead><tr><th>狀態</th><th>文件</th><th>類別</th><th>放在哪裡</th><th>誰知道</th><th>預估時間</th><th class="r">操作</th></tr></thead>
    <tbody>${m.map(t=>{const a=n.has(t.id);return`<tr><td><span class="pill ${a?"pill-danger":"pill-ok"}">${a?"未繳交":"已繳交"}</span></td>
        <td><strong>${s(t.name)}</strong></td><td>${s(t.category)}</td><td>${s(t.storedAt||"—")}</td><td>${s(t.whoKnows||"—")}</td><td>${s(t.estimatedTime)}</td>
        <td class="r"><div class="row" style="justify-content:flex-end"><button class="btn btn-sm" data-preview="${t.id}">原件</button><button class="btn btn-sm" data-toggle="${t.id}">${a?"補件":"缺件"}</button></div></td></tr>`}).join("")}</tbody></table></div>`;e.innerHTML=`
    ${j("STAGE 1","客戶文件盤點",`${s(i.shortLabel)}：每份文件附台灣在地線上調閱管道（集保 e 手掌握、保險存摺、地政電子謄本、國稅局歸戶清單），目標把 2～3 週準備期壓縮到 1～2 天。任一文件可反選為「未繳交」測試缺件衝擊。`,`${r?'<button class="btn btn-gold" id="classic">一鍵測試經典漏件</button>':""}<button class="btn" id="fillAll" ${d.length?"":"disabled"}>全部補齊</button>`)}

    <section class="grid g-4">
      <div class="card kpi"><div class="kpi-label">已繳交</div><div class="kpi-value num">${i.documents.length-d.length}<small>/ ${i.documents.length}</small></div></div>
      <div class="card kpi ${d.length?"danger":"ok"}"><div class="kpi-label">缺件</div><div class="kpi-value num">${d.length}<small>份</small></div></div>
      <div class="card kpi gold"><div class="kpi-label">依手上文件試算</div><div class="kpi-value num">${k(A.taxWan)}</div><div class="kpi-foot">全件基準 ${k(S.taxWan)}</div></div>
      <div class="card kpi ${f.taxDiffWan?"danger":"ok"}"><div class="kpi-label">缺件造成的稅額差</div><div class="kpi-value num">${D(f.taxDiffWan)}<small>萬</small></div></div>
    </section>

    <div class="alert alert-gold mt"><strong>家庭清冊視角</strong>每份文件同時記下「放在哪裡、誰知道」，父母突然住院時其他家人也找得到。系統只記放置位置與知情人，不記密碼、印鑑內容或完整帳號。</div>

    <div class="row between mt">
      <div class="seg" role="group" aria-label="篩選">
        ${[["all","全部"],["ok","已繳交"],["missing","未繳交"]].map(([t,a])=>`<button data-filter="${t}" aria-pressed="${v===t}">${a}</button>`).join("")}
      </div>
      <div class="seg" role="group" aria-label="檢視方式">
        ${[["cards","卡片"],["table","表格"]].map(([t,a])=>`<button data-view="${t}" aria-pressed="${w===t}">${a}</button>`).join("")}
      </div>
    </div>

    <section class="mt">
      ${m.length?w==="cards"?`<div class="doc-grid">${m.map(L).join("")}</div>`:q():'<div class="empty">沒有符合條件的文件</div>'}
    </section>`,e.querySelectorAll("[data-toggle]").forEach(t=>t.addEventListener("click",()=>{const a=t.dataset.toggle,p=i.documents.find(l=>l.id===a),c=!n.has(a),x=u();c?o("simulated"):o("recalculated"),g(l=>{const $=new Set(l.missing[l.caseId]||[]);c?$.add(a):$.delete(a),l.missing[l.caseId]=[...$]},`${c?"模擬未繳交":"補件"}：${p.name}`),b(c?`已模擬未繳交：${p.name}`:`已補件：${p.name}`,c?"err":"ok",{action:{label:"復原",fn:()=>h(x)}})})),e.querySelectorAll("[data-preview]").forEach(t=>t.addEventListener("click",()=>M(i.documents.find(a=>a.id===t.dataset.preview)))),e.querySelectorAll("[data-filter]").forEach(t=>t.addEventListener("click",()=>{v=t.dataset.filter,y(e)})),e.querySelectorAll("[data-view]").forEach(t=>t.addEventListener("click",()=>{w=t.dataset.view,y(e)})),e.querySelector("#classic")?.addEventListener("click",()=>{const t=u();o("simulated"),g(a=>a.missing[a.caseId]=[r.id],`一鍵測試經典漏件：${r.name}`),b(`已模擬漏交：${r.name}`,"err",{action:{label:"復原",fn:()=>h(t)}})}),e.querySelector("#fillAll")?.addEventListener("click",()=>{const t=u();o("recalculated"),g(a=>a.missing[a.caseId]=[],"全部補齊缺件"),b("已全部補齊","ok",{action:{label:"復原",fn:()=>h(t)}})})}export{y as render};
