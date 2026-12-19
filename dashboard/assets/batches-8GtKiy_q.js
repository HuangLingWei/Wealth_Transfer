import{s as h,a as $,p as y,e as c,L as p,d as k,i as g,u as v,t as n,j as S,n as f,q as I}from"./index-CX4XJq4D.js";import{b as L,a as w,c as b,v as E}from"./audit-batch--95JbaEh.js";import"./pii-gateway-BYfx9NDv.js";let r="";function m(i,e){const t=E(e,i.caseData,i.missing,Object.keys(I));if(!t.ok){r=t.reason,v(()=>{},`拒絕匯入稽核批次：${t.reason.slice(0,40)}`),n("拒絕匯入："+t.reason,"err");return}r="",v(l=>l.batches[l.caseId]={batchId:e.batchId,importedAt:new Date().toISOString(),agent:e.agent||"",flags:e.flags},`匯入稽核批次 ${e.batchId}（${t.count} 筆紅旗）`),n(`已匯入同批次稽核：${t.count} 筆紅旗`)}function O(i){const e=h(),{caseData:t,missing:l}=e,d=L(t.id,l,t),s=$.batches[t.id],o=s&&s.batchId!==d;i.innerHTML=`
    ${y("LOCAL WORKBENCH","稽核批次交接","本機工作台流程：匯出已收文件的脫敏個案 JSON → 交給離線 Agent 稽核 → 匯入同批次稽核 JSON。匯入時核對個案、批次、法源與個資，文件變動後舊批次一律拒絕。")}
    <section class="grid g-3">
      <div class="card kpi gold"><div class="kpi-label">目前文件狀態批次</div><div class="kpi-value num" style="font-size:22px">${d}</div><div class="kpi-foot">${t.documents.length-l.length} 份已收・${l.length} 份缺件</div></div>
      <div class="card kpi ${s?o?"danger":"ok":""}"><div class="kpi-label">已匯入稽核批次</div><div class="kpi-value num" style="font-size:22px">${s?c(s.batchId):"尚未匯入"}</div><div class="kpi-foot">${s?o?"文件已變動，此批次已失效":`與目前文件狀態一致・${new Date(s.importedAt).toLocaleString("zh-TW")}`:"請先完成步驟 1～3"}</div></div>
      <div class="card kpi"><div class="kpi-label">紅旗筆數</div><div class="kpi-value num">${s?s.flags.length:0}</div></div>
    </section>

    <section class="grid g-3 mt">
      <div class="card">
        <div class="eyebrow">STEP 1</div><h3 style="margin:4px 0">匯出脫敏個案</h3>
        <p class="small muted">只含已收文件，預覽文字再跑一次 PII 閘道遮罩。</p>
        <button class="btn btn-primary" id="exportCase">下載脫敏個案 JSON</button>
      </div>
      <div class="card">
        <div class="eyebrow">STEP 2</div><h3 style="margin:4px 0">離線 Agent 稽核</h3>
        <p class="small muted">公開版不連即時 AI，以確定性規則模擬離線 Agent 產出同批次稽核 JSON。</p>
        <div class="row"><button class="btn" id="genBatch">下載示範稽核批次</button><button class="btn btn-gold" id="quickImport">直接匯入示範批次</button></div>
      </div>
      <div class="card">
        <div class="eyebrow">STEP 3</div><h3 style="margin:4px 0">匯入稽核 JSON</h3>
        <p class="small muted">核對資料契約、個案、批次、法源與未遮罩個資。</p>
        <label class="btn btn-primary" for="importFile">選擇 JSON 檔匯入</label>
        <input type="file" id="importFile" accept="application/json,.json" class="sr-only" />
      </div>
    </section>

    ${r?`<div class="alert alert-danger mt" role="alert"><strong>已拒絕匯入</strong><p>${c(r)}</p></div>`:""}
    ${o?'<div class="alert alert-warn mt"><strong>舊批次已失效</strong><p>文件狀態已變更（例如補件），請重新匯出脫敏個案並匯入新批次，顧問才能填寫覆核決定。</p></div>':""}

    <section class="card mt">
      <div class="card-head"><h2>已匯入的紅旗</h2>${s&&!o?'<a class="btn btn-sm btn-primary" href="#/review">前往顧問覆核 →</a>':""}</div>
      ${s?`<div class="stack">${s.flags.map(a=>`<div class="flag ${c(a.level)}"><span class="pill ${(p[a.level]||p.warn).pill}">${(p[a.level]||p.warn).label}</span><h4 style="margin-top:6px">${c(a.title)}</h4><p>${c(a.detail)}</p>${k(a.sources)}</div>`).join("")}</div>`:'<div class="empty">尚未匯入稽核批次</div>'}
      ${s?'<div class="row mt"><button class="btn btn-sm btn-danger" id="clearBatch">清除已匯入批次</button></div>':""}
    </section>`,i.querySelector("#exportCase").addEventListener("click",()=>{g(`deidentified-${t.id}-${d}.json`,JSON.stringify(w(t,l),null,2)),v(()=>{},`匯出脫敏個案 ${d}`),n("已下載脫敏個案 JSON")}),i.querySelector("#genBatch").addEventListener("click",()=>{g(`audit-batch-${t.id}-${d}-${S()}.json`,JSON.stringify(b(t,l,e.opts),null,2)),n("已下載示範稽核批次")}),i.querySelector("#quickImport").addEventListener("click",()=>m(e,b(t,l,e.opts))),i.querySelector("#importFile").addEventListener("change",async a=>{try{m(e,await f(a.target.files[0]))}catch(u){r=u.message,n(u.message,"err"),O(i)}a.target.value=""}),i.querySelector("#clearBatch")?.addEventListener("click",()=>v(a=>a.batches[a.caseId]=null,"清除已匯入稽核批次"))}export{O as render};
