import{s as G,p as Y,w as c,b as D,e as g,f as o,T as I,d as x,g as T,c as b,u as v,t as h,r as f,D as w,m as O}from"./index-CX4XJq4D.js";function u(s,n){v(e=>e.sandbox[e.caseId]={...w,...e.sandbox[e.caseId],...s},n)}function y(s,n){v(e=>{const d=e.family[e.caseId]||{};e.family[e.caseId]={...d,...s}},n)}function _(s){const n=G(),{caseData:e,opts:d,display:l,complete:M,missingDocDelta:m,family:i}=n,$=e.assets.filter(a=>a.liquidStock).reduce((a,t)=>a+t.taxWan,0),W=10,q=e.assets.find(a=>a.category==="insurance_risk"),r=(a,t,L,C,{disabled:E=!1,extra:A=""}={})=>`
    <div class="card">
      <label class="switch"><input type="checkbox" data-opt="${a}" ${d[a]?"checked":""} ${E?"disabled":""} />
        <span><strong>${t}</strong><br/><span class="small muted">${L}</span></span></label>
      ${A}${x(C)}
    </div>`;s.innerHTML=`
    ${Y("STAGE 3","資深顧問試算沙盤","調整策略與家庭條件，稅額、現金缺口與特留分由 115 年確定性規則即時重算，同樣輸入永遠得到同樣結果。",'<button class="btn" id="resetOpt">還原基準</button><button class="btn btn-gold" id="applyAll">套用完整建議</button>')}

    ${m.hasMissingDocs?`<div class="alert alert-danger" role="alert"><strong>缺件警報：依手上文件試算 ${c(l.taxWan)}，全件基準 ${c(M.taxWan)}（差額 ${D(m.taxDiffWan)} 萬）</strong>
      ${m.warnings.map(a=>`<p>• ${g(a)}</p>`).join("")}
      <div class="row mt"><button class="btn btn-sm btn-primary" id="fixMissing">一鍵補齊缺件重算</button></div></div>`:""}

    <section class="grid g-4 mt">
      <div class="card kpi gold"><div class="kpi-label">預估 115 年遺產稅</div><div class="kpi-value num">${o(l.taxWan)}<small>萬</small></div><div class="kpi-foot">邊際稅率 ${l.rateLabel}</div></div>
      <div class="card kpi ${l.liquidityGapWan>0?"danger":"ok"}"><div class="kpi-label">繳稅現金缺口</div><div class="kpi-value num">${o(l.liquidityGapWan)}<small>萬</small></div><div class="kpi-foot">可用現金 ${c(l.availableCashWan)}</div></div>
      <div class="card kpi"><div class="kpi-label">課稅遺產淨額</div><div class="kpi-value num">${o(l.netTaxableWan)}<small>萬</small></div><div class="kpi-foot">計稅總額 ${c(l.taxableGrossWan)}</div></div>
      <div class="card kpi ok"><div class="kpi-label">策略節稅（相對未規劃）</div><div class="kpi-value num" id="saving">—</div><div class="kpi-foot">與全部策略關閉相比</div></div>
    </section>

    <section class="grid g-main mt">
      <div class="stack">
        <h2 style="margin:0">顧問規劃策略</h2>
        ${r("enableSpouseClaim","1. 啟動配偶剩餘財產差額分配請求權",`生存配偶請求婚後財產差額一半（目前配偶婚後財產 ${c(i.spouseMaritalWan)}），自遺產總額扣除。${i.hasSpouse?"":"（無生存配偶，不適用）"}`,["tw-civil-art1030-1","tw-egta-art17-1"],{disabled:!i.hasSpouse})}
        ${r("annualGiftYearsOn",`2. 提早分年免稅贈與（每年 ${I.annualGiftExemptionWan} 萬）`,`保守模型：優先移轉流動台股（上限 ${c($)}），不動用不動產與應急現金。`,["tw-egta-art22"],{extra:`<div class="field mt"><span>贈與年數：<b id="giftLabel">${d.annualGiftYears} 年（移轉 ${c(Math.min(d.annualGiftYears*244,$))}）</b></span>
            <input type="range" id="giftYears" min="0" max="${W}" step="1" value="${d.annualGiftYears}" aria-label="分年贈與年數" />
            ${l.giftLimitReached?'<span class="pill pill-warn">已達可贈與流動部位上限</span>':""}</div>`})}
        ${e.hasPolicySwitch?r("restructurePolicy","3. 調整高齡保單為合規預留稅源架構",`事前採合規保障型壽險：移出遺產計稅 ${c(q?.taxWan)} 並增加可用現金稅源。已生效舊保單須評估解約損失與核保。`,["tw-mof-substance-tax","tw-egta-art16-9"]):""}
        ${e.hasCompanySwitch?r("enableClosedCompany","3. 改制閉鎖性公司＋家族股權信託","章程限制股份自由轉讓、設計複數表決權特別股，達成分家不離業（不影響稅額，影響派工與紅旗）。",["tw-company-closed","tw-trust-act"]):""}
        ${r("advisorAlloc","4. 改採顧問建議之合規遺囑分配方案",`確保全體繼承人皆符合法定特留分底線（${o(n.reserved.floorPct)}%）。細部調整請到特留分檢核頁。`,["tw-civil-art1223"])}

        <div class="card">
          <div class="card-head"><h3>自訂家庭條件</h3>${i.isModified?'<span class="pill pill-gold">已調整</span>':'<span class="pill">案例原始家庭</span>'}</div>
          <div class="grid g-3">
            <label class="switch"><input type="checkbox" id="hasSpouse" ${i.hasSpouse?"checked":""}/><span><strong>有生存配偶</strong><br/><span class="small muted">配偶扣除額 553 萬</span></span></label>
            <label class="field"><span>成年子女人數</span><select id="children">${[0,1,2,3,4,5].map(a=>`<option ${a===i.adultChildren?"selected":""}>${a}</option>`).join("")}</select></label>
            <label class="field"><span>配偶婚後財產（萬）</span><input type="number" id="spouseMarital" min="0" max="5000" step="50" value="${i.spouseMaritalWan}" ${i.hasSpouse?"":"disabled"}/></label>
          </div>
          ${i.noChildrenWithSpouse?'<div class="alert alert-warn mt small">有配偶、0 子女：須排查父母或兄弟姊妹（第二、三順位）特留分。</div>':""}
          <div class="row mt"><button class="btn btn-sm" id="resetFamily" ${i.isModified?"":"disabled"}>還原案例家庭</button></div>
        </div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head"><h2>115 年完整算稅公式</h2><span class="sub">供現場即時驗算</span></div>
          <table class="formula"><tbody>
            ${l.formulaSteps.map(a=>`<tr class="${a.emphasis?"em":""}"><td>${g(a.label)}</td><td>${o(a.amountWan)} 萬</td></tr>`).join("")}
          </tbody></table>
          ${x(["tw-egta-art12-1","tw-egta-art17"])}
        </div>
        <div class="card navy">
          <div class="eyebrow">法律與 AI 邊界聲明</div>
          <p class="small">${g(e.disclaimer)}</p>
        </div>
        <div class="row"><a class="btn" href="#/reserved">特留分檢核 →</a><a class="btn" href="#/dispatch">跨專業派工 →</a></div>
      </div>
    </section>`;{const a=T(e,{},n.missing,n.family.isModified?N(n):null),t=m.hasMissingDocs?a.reported:a.complete;s.querySelector("#saving").innerHTML=`${o(Math.max(0,t.taxWan-l.taxWan))}<small>萬</small>`}s.querySelectorAll("[data-opt]").forEach(a=>a.addEventListener("change",()=>{const t=a.dataset.opt;if(t==="annualGiftYearsOn")return u({annualGiftYears:a.checked?3:0},`分年贈與：${a.checked?"開啟 3 年":"關閉"}`);if(t==="advisorAlloc")return u({allocationMode:a.checked?"advisor":"initial",enableAdvisorAllocation:a.checked},`合規遺囑分配：${a.checked?"開啟":"關閉"}`);u({[t]:a.checked},`${a.closest(".switch").querySelector("strong").textContent}：${a.checked?"開啟":"關閉"}`)}));const k=s.querySelector('[data-opt="annualGiftYearsOn"]');k&&(k.checked=d.annualGiftYears>0);const S=s.querySelector('[data-opt="advisorAlloc"]');S&&(S.checked=d.allocationMode==="advisor");const p=s.querySelector("#giftYears");p.addEventListener("input",()=>{const a=Number(p.value);s.querySelector("#giftLabel").textContent=`${a} 年（移轉 ${c(Math.min(a*244,$))}）`}),p.addEventListener("change",()=>u({annualGiftYears:Number(p.value)},`分年贈與調整為 ${p.value} 年`)),s.querySelector("#hasSpouse").addEventListener("change",a=>y({hasSpouse:a.target.checked},`生存配偶：${a.target.checked?"有":"無"}`)),s.querySelector("#children").addEventListener("change",a=>y({adultChildren:Number(a.target.value)},`成年子女調整為 ${a.target.value} 人`)),s.querySelector("#spouseMarital").addEventListener("change",a=>y({spouseMaritalWan:Number(a.target.value)},`配偶婚後財產調整為 ${a.target.value} 萬`)),s.querySelector("#resetFamily").addEventListener("click",()=>{const a=b();v(t=>t.family[t.caseId]=null,"還原案例原始家庭"),h("已還原案例原始家庭","ok",{action:{label:"復原",fn:()=>f(a)}})}),s.querySelector("#resetOpt").addEventListener("click",()=>{const a=b();v(t=>t.sandbox[t.caseId]={...w},"還原沙盤基準"),h("已還原基準","ok",{action:{label:"復原",fn:()=>f(a)}})}),s.querySelector("#applyAll").addEventListener("click",()=>{const a=b();u({enableSpouseClaim:i.hasSpouse,annualGiftYears:3,restructurePolicy:!!e.hasPolicySwitch,enableClosedCompany:!!e.hasCompanySwitch,allocationMode:"advisor",enableAdvisorAllocation:!0},"套用完整建議"),h("已套用完整顧問建議","ok",{action:{label:"復原",fn:()=>f(a)}})}),s.querySelector("#fixMissing")?.addEventListener("click",()=>{const a=b();O("recalculated"),v(t=>t.missing[t.caseId]=[],"一鍵補齊缺件重算"),h("已補齊缺件並重算","ok",{action:{label:"復原",fn:()=>f(a)}})})}function N(s){return{hasSpouse:s.family.hasSpouse,adultChildren:s.family.adultChildren,spouseMaritalWan:s.family.spouseMaritalWan}}export{_ as render};
