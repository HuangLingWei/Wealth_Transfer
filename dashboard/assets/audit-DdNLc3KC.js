import{s as x,m as W,L as f,e as t,d as u,f as r,p as j}from"./index-CX4XJq4D.js";import{r as A}from"./pii-gateway-BYfx9NDv.js";const w=[["flags","2.3 法稅紅旗與缺件盲區"],["pii","2.1 個資預脫敏"],["valuation","2.2 市價與稅法估價"],["hitl","2.4 資深顧問人工覆核"]];let h="all",b=`林Ｏ國 身分證 A123456789，手機 0912-345-678，臺灣銀行帳號 004123456789012。
前年匯給長子頭期款 300 萬，另有 64 歲一次躉繳壽險。`;const L={real_estate:"不動產",stock:"上市櫃股票",cash:"現金存款",insurance_risk:"人身保險",gift_2yr:"2 年內贈與",company_equity:"未上市股權"};function T(){const i=location.hash.match(/tab=(\w+)/);return i&&w.some(d=>d[0]===i[1])?i[1]:"flags"}function y(){const i=A(b);return`<h3>遮罩結果</h3><pre>${t(i.redactedText)}</pre>
    ${i.redactions.length?`<div class="table-wrap"><table><thead><tr><th>類型</th><th>原始</th><th>遮罩後</th></tr></thead><tbody>
      ${i.redactions.map(d=>`<tr><td>${t(d.label)}</td><td class="muted">${t(d.original.replace(/./g,"•"))}</td><td><strong>${t(d.masked)}</strong></td></tr>`).join("")}
    </tbody></table></div>`:'<div class="empty">沒有偵測到身分證、手機或帳號</div>'}
    ${i.riskHints.length?`<h3 class="mt">規則法源提示</h3><div class="stack">${i.riskHints.map(d=>`<div class="flag warn"><p>${t(d.title)}</p>${u([d.sourceId])}</div>`).join("")}</div>`:""}`}function D(i){const d=x(),{caseData:n,missing:k,counts:e}=d,p=new Set(k),v=T();k.length&&W("audited");let o="";if(v==="flags"){const s=d.flags.filter(l=>h==="all"||l.level===h);o=`
      <div class="row between"><div class="seg" role="group" aria-label="依等級篩選">
        ${[["all",`全部 ${d.flags.length}`],["danger",`高風險 ${e.danger}`],["blindspot",`缺件盲區 ${e.blindspot}`],["warn",`法規留意 ${e.warn}`],["ok",`已控管 ${e.ok}`]].map(([l,c])=>`<button data-level="${l}" aria-pressed="${h===l}">${c}</button>`).join("")}
      </div><span class="small muted">紅旗隨文件狀態、家庭條件與沙盤策略即時重算</span></div>
      <div class="stack mt">${s.length?s.map(l=>`
        <div class="flag ${l.level}">
          <div class="row between"><span class="pill ${f[l.level].pill}">${f[l.level].label}</span>${l.relatedDocId?'<a class="small" href="#/collect">前往補件 →</a>':""}</div>
          <h4 style="margin-top:6px">${t(l.title)}</h4><p>${t(l.detail)}</p>${u(l.sources)}
        </div>`).join(""):'<div class="empty">此等級沒有項目</div>'}</div>`}else if(v==="pii")o=`<div class="grid g-2">
      <div class="card">
        <div class="card-head"><h3>本機遮罩紀錄</h3><span class="pill pill-ok">${n.piiLogs.length} 欄位</span></div>
        <div class="table-wrap"><table><thead><tr><th>文件</th><th>欄位</th><th>遮罩後</th><th>處理</th></tr></thead><tbody>
          ${n.piiLogs.map(s=>`<tr><td>${t(s.doc)}</td><td>${t(s.field)}<div class="small muted">${t(s.rawPattern)}</div></td><td><strong>${t(s.masked)}</strong></td><td><span class="pill pill-info">${t(s.action)}</span></td></tr>`).join("")}
        </tbody></table></div>
        <p class="small muted mt">格式遮罩涵蓋已知欄位；地址、公司名稱或跨文件比對仍可能辨識個人，企業端規劃以人工確認處理。</p>
      </div>
      <div class="card">
        <div class="card-head"><h3>現場實測盒</h3><span class="sub">輸入假身分證、手機或帳號</span></div>
        <label class="field"><span class="sr-only">測試文字</span><textarea id="piiInput" spellcheck="false">${t(b)}</textarea></label>
        <div id="piiOut" class="mt">${y()}</div>
      </div></div>`;else if(v==="valuation"){const s=n.assets,l=s.filter(a=>!p.has(a.sourceDocId)),c=a=>l.reduce((m,$)=>m+(Number($[a])||0),0);o=`<div class="table-wrap"><table>
      <thead><tr><th>資產</th><th>類別</th><th class="r">市價</th><th class="r">計稅值</th><th class="r">落差</th><th>來源文件</th></tr></thead>
      <tbody>${s.map(a=>{const m=p.has(a.sourceDocId),$=n.documents.find(I=>I.id===a.sourceDocId);return`<tr class="${m?"is-missing":""}"><td><strong>${t(a.name)}</strong></td><td>${L[a.category]||t(a.category)}</td>
          <td class="r num">${r(a.marketWan)}</td><td class="r num">${r(a.taxWan)}</td><td class="r num">${r(a.marketWan-a.taxWan)}</td>
          <td>${m?'<span class="pill pill-danger">缺件・未計入</span>':t($?$.name:"")}</td></tr>`}).join("")}
      ${(n.debts||[]).map(a=>`<tr class="${p.has(a.sourceDocId)?"is-missing":""}"><td><strong>${t(a.name)}</strong></td><td>負債</td><td class="r num">-${r(a.amountWan)}</td><td class="r num">-${r(a.amountWan)}</td><td class="r">—</td><td>${p.has(a.sourceDocId)?'<span class="pill pill-danger">缺件・無法扣除</span>':"遺贈稅法 §17 扣除"}</td></tr>`).join("")}
      <tr class="em"><td>計入合計（資產）</td><td></td><td class="r num">${r(c("marketWan"))}</td><td class="r num">${r(c("taxWan"))}</td><td class="r num">${r(c("marketWan")-c("taxWan"))}</td><td></td></tr>
      </tbody></table></div>
      <p class="small muted mt">單位：萬元。不動產以土地公告現值＋房屋評定價格計稅（遺贈稅法 §10），特留分則以市價淨值計算。</p>${u(["tw-egta-art10"])}`}else o=`<div class="stack">${n.advisorHitl.map(s=>`
      <div class="card">
        <h3 style="margin:0 0 10px">${t(s.topic)}</h3>
        <div class="grid g-2">
          <div class="alert alert-info"><strong>AI 初判</strong><p>${t(s.aiDraft)}</p></div>
          <div class="alert alert-gold"><strong>資深顧問覆核</strong><p>${t(s.advisorFix)}</p></div>
        </div>${u(s.sources)}
      </div>`).join("")}
      <div class="row"><a class="btn btn-primary" href="#/review">前往填寫覆核決定 →</a></div></div>`;i.innerHTML=`
    ${j("STAGE 2","本機 AI 法稅稽核","文件先在本機遮罩，再交離線 AI 稽核：整理證據、初篩紅旗並連結官方法源；金額由確定性規則計算，顧問覆核判斷。公開站未串接即時 AI。",'<a class="btn" href="#/batches">稽核批次交接</a><a class="btn btn-primary" href="#/sandbox">下一步：顧問沙盤 →</a>')}
    <section class="grid g-4">
      <div class="card kpi danger"><div class="kpi-label">高風險紅旗</div><div class="kpi-value num">${e.danger}</div></div>
      <div class="card kpi"><div class="kpi-label">缺件盲區</div><div class="kpi-value num">${e.blindspot}</div></div>
      <div class="card kpi gold"><div class="kpi-label">法規留意</div><div class="kpi-value num">${e.warn}</div></div>
      <div class="card kpi ok"><div class="kpi-label">已控管</div><div class="kpi-value num">${e.ok}</div></div>
    </section>
    <div class="tabs mt" role="tablist">${w.map(([s,l])=>`<a class="tab" role="tab" href="#/audit?tab=${s}" aria-selected="${v===s}">${l}</a>`).join("")}</div>
    <section role="tabpanel">${o}</section>`,i.querySelectorAll("[data-level]").forEach(s=>s.addEventListener("click",()=>{h=s.dataset.level,D(i)}));const g=i.querySelector("#piiInput");g&&g.addEventListener("input",()=>{b=g.value,i.querySelector("#piiOut").innerHTML=y()})}export{D as render};
