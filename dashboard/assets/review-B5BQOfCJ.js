import{s as W,a as S,p as f,e as l,w as x,f as u,L as v,i as y,j as k,m as w,u as b,t as I}from"./index-CX4XJq4D.js";import{b as D}from"./audit-batch--95JbaEh.js";import"./pii-gateway-BYfx9NDv.js";const L=[["confirm","確認紅旗"],["followup","需補件／轉介"],["dismiss","不採納 AI 初判"]];function h(a,s){const e=S.review[a]||{};return e.batchId===s?e:{batchId:s,decisions:{},overall:{status:"",note:""}}}function E(a,s,e){return{schema:"chengdian.advisor-review/v1",caseId:a.caseData.id,caseLabel:a.caseData.shortLabel,batchId:s.batchId,exportedAt:new Date().toISOString(),calculation:{taxWan:a.display.taxWan,completeTaxWan:a.complete.taxWan,taxDiffWan:a.missingDocDelta.taxDiffWan,liquidityGapWan:a.display.liquidityGapWan,rateLabel:a.display.rateLabel,formula:a.display.formulaSteps},reservedShare:{violated:a.reserved.violated,floorPct:a.reserved.floorPct,heirs:a.reserved.heirs},flags:s.flags.map(d=>({...d,decision:e.decisions[d.id]||null})),overall:e.overall,disclaimer:a.caseData.disclaimer}}function q(a){const s=(e,d)=>`<tr><td>${l(e)}</td><td style="text-align:right">${d}</td></tr>`;return`<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>顧問覆核報告｜${l(a.caseLabel)}</title>
  <style>body{font-family:'Noto Sans TC','Microsoft JhengHei',sans-serif;max-width:820px;margin:32px auto;color:#142033;line-height:1.7;padding:0 16px}h1{font-size:24px;border-bottom:3px solid #c8a23e;padding-bottom:8px}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #e3e7ee;padding:6px 8px;text-align:left}.flag{border-left:4px solid #c0392b;padding:8px 12px;margin:10px 0;background:#f8f9fb}small{color:#6b778c}</style></head><body>
  <h1>承典家族資產傳承顧問｜顧問覆核報告</h1>
  <p>${l(a.caseLabel)}・稽核批次 ${l(a.batchId)}・匯出 ${new Date(a.exportedAt).toLocaleString("zh-TW")}</p>
  <h2>程式試算（民國 115 年）</h2><table>${a.calculation.formula.map(e=>s(e.label,`${u(e.amountWan)} 萬`)).join("")}${s("全件基準差額",`${u(a.calculation.taxDiffWan)} 萬`)}${s("繳稅現金缺口",`${u(a.calculation.liquidityGapWan)} 萬`)}</table>
  <h2>稽核紅旗與顧問決定</h2>${a.flags.map(e=>`<div class="flag"><strong>${l(e.title)}</strong><br>${l(e.detail)}<br><b>決定：</b>${l(L.find(d=>d[0]===e.decision?.status)?.[1]||"未填")}　<b>理由：</b>${l(e.decision?.note||"—")}</div>`).join("")}
  <h2>總結</h2><p><b>${l(a.overall.status==="approve"?"同意放行":a.overall.status==="hold"?"暫緩，待補件":"未填")}</b>：${l(a.overall.note||"—")}</p>
  <p><small>${l(a.disclaimer)}</small></p></body></html>`}function j(a){const s=W(),{caseData:e,missing:d}=s,m=D(e.id,d,e),o=S.batches[e.id];if(!(o&&o.batchId===m)){a.innerHTML=`${f("ADVISOR REVIEW","顧問覆核報告","顧問核對證據，記錄判斷與理由，匯出含稽核及試算的覆核報告。")}
      <div class="card"><div class="empty">
        <h2 style="margin-top:0">${o?"目前的稽核批次已失效":"尚未匯入稽核批次"}</h2>
        <p>${o?`已匯入批次 ${l(o.batchId)}，但文件狀態已變動（目前應為 ${m}）。`:"覆核需要與目前文件狀態一致的稽核批次。"}</p>
        <a class="btn btn-primary" href="#/batches">前往稽核批次交接 →</a>
      </div></div>`;return}const n=h(e.id,o.batchId),g=o.flags.filter(t=>n.decisions[t.id]?.status).length,c=(t,i)=>b(r=>{const p=h(r.caseId,o.batchId);t(p),r.review[r.caseId]=p},i);a.innerHTML=`
    ${f("ADVISOR REVIEW","顧問覆核報告",`稽核批次 ${l(o.batchId)}。逐筆確認 AI 紅旗並寫下理由，完成後匯出覆核報告。`,'<button class="btn" id="printBtn">列印</button><button class="btn" id="exportJson">匯出 JSON</button><button class="btn btn-primary" id="exportHtml">匯出覆核報告</button>')}
    <section class="grid g-4">
      <div class="card kpi gold"><div class="kpi-label">預估遺產稅</div><div class="kpi-value num">${x(s.display.taxWan)}</div><div class="kpi-foot">全件基準差額 ${u(s.missingDocDelta.taxDiffWan)} 萬</div></div>
      <div class="card kpi"><div class="kpi-label">覆核進度</div><div class="kpi-value num">${g}<small>/ ${o.flags.length}</small></div><div class="bar mt"><span style="width:${o.flags.length?g/o.flags.length*100:100}%"></span></div></div>
      <div class="card kpi ${s.display.liquidityGapWan>0?"danger":"ok"}"><div class="kpi-label">現金缺口</div><div class="kpi-value num">${x(s.display.liquidityGapWan)}</div></div>
      <div class="card kpi ${n.overall.status==="approve"?"ok":""}"><div class="kpi-label">總結決定</div><div class="kpi-value" style="font-size:20px">${n.overall.status==="approve"?"同意放行":n.overall.status==="hold"?"暫緩":"未填"}</div></div>
    </section>
    <section class="stack mt">
      ${o.flags.map(t=>{const i=n.decisions[t.id]||{};return`<article class="flag ${l(t.level)}">
          <span class="pill ${(v[t.level]||v.warn).pill}">${(v[t.level]||v.warn).label}</span>
          <h4 style="margin-top:6px">${l(t.title)}</h4><p>${l(t.detail)}</p>
          <div class="grid g-2 mt">
            <div class="seg" role="group" aria-label="決定">${L.map(([r,p])=>`<button data-flag="${l(t.id)}" data-status="${r}" aria-pressed="${i.status===r}">${p}</button>`).join("")}</div>
            <label class="field"><span class="sr-only">理由</span><input id="note-${l(t.id)}" data-note="${l(t.id)}" value="${l(i.note||"")}" placeholder="覆核理由（例如：已請會計師核對婚前財產）" /></label>
          </div>
        </article>`}).join("")}
    </section>
    <section class="card mt">
      <h3 style="margin-top:0">總結</h3>
      <div class="grid g-2">
        <div class="seg" role="group" aria-label="總結決定">
          <button data-overall="approve" aria-pressed="${n.overall.status==="approve"}">同意放行</button>
          <button data-overall="hold" aria-pressed="${n.overall.status==="hold"}">暫緩，待補件</button>
        </div>
        <label class="field"><span class="sr-only">總結理由</span><input id="overallNote" value="${l(n.overall.note||"")}" placeholder="總結理由" /></label>
      </div>
    </section>`,a.querySelectorAll("[data-status]").forEach(t=>t.addEventListener("click",()=>c(i=>i.decisions[t.dataset.flag]={...i.decisions[t.dataset.flag]||{},status:t.dataset.status},`覆核決定：${t.textContent}`))),a.querySelectorAll("[data-note]").forEach(t=>t.addEventListener("change",()=>c(i=>i.decisions[t.dataset.note]={...i.decisions[t.dataset.note]||{},note:t.value.slice(0,300)}))),a.querySelectorAll("[data-overall]").forEach(t=>t.addEventListener("click",()=>c(i=>i.overall={...i.overall,status:t.dataset.overall},`總結決定：${t.textContent}`))),a.querySelector("#overallNote").addEventListener("change",t=>c(i=>i.overall={...i.overall,note:t.target.value.slice(0,500)}));const $=()=>E(s,o,h(e.id,o.batchId));a.querySelector("#exportJson").addEventListener("click",()=>{y(`advisor-review-${e.id}-${k()}.json`,JSON.stringify($(),null,2)),w("reviewed"),b(()=>{},"匯出覆核報告 JSON"),I("覆核報告匯出成功")}),a.querySelector("#exportHtml").addEventListener("click",()=>{y(`顧問覆核報告-${e.id}-${k()}.html`,q($()),"text/html"),w("reviewed"),b(()=>{},"匯出覆核報告"),I("覆核報告匯出成功")}),a.querySelector("#printBtn").addEventListener("click",()=>window.print())}export{j as render};
