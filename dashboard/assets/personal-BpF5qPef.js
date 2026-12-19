import{k as r,T as N,l as E,a as C,p as I,f as k,w as p,e as S,u as x,t as T,s as w}from"./index-CX4XJq4D.js";function c(e){return Number.isFinite(e)&&e>=0&&Number.isSafeInteger(Math.round(e*100))}function L(e,{complete:l,family:i}){const a=e.assets.filter(s=>s.category==="insurance_risk"),t=(s,n)=>r(s.reduce((o,d)=>o+d[n],0)),u=t(e.assets.filter(s=>s.marital),"taxWan");return{grossWan:l.taxableGrossWan,cashWan:l.availableCashWan,debtWan:l.debtDeductionWan,hasSpouse:i.hasSpouse,adultChildren:i.adultChildren,giftableWan:t(e.assets.filter(s=>s.liquidStock),"taxWan"),decedentMaritalNetWan:r(Math.max(0,u-l.debtDeductionWan)),spouseMaritalNetWan:i.spouseMaritalWan,removedInsuranceWan:a.length?t(a,"taxWan"):null,newInsuranceCashWan:a.length?t(a,"marketWan"):null}}function G(e,l={}){const i=N,a={base:[],gift:[],policy:[],spouse:[]},t=c(e.grossWan),u=c(e.cashWan),s=typeof e.hasSpouse=="boolean",n=Number.isSafeInteger(e.adultChildren)&&e.adultChildren>=0,o=e.debtWan??0;t||a.base.push("遺產計稅總額"),u||a.base.push("可用現金"),s||a.base.push("是否有生存配偶"),n||a.base.push("成年子女人數"),c(o)||a.base.push("可扣除債務");let d=0;const h=Math.min(10,Math.max(0,l.giftYears||0));h>0&&(c(e.giftableWan)?t&&e.giftableWan>e.grossWan?a.gift.push("可贈與資產金額超過遺產計稅總額"):t&&(d=r(Math.min(e.giftableWan,h*i.annualGiftExemptionWan))):a.gift.push("可用於分年贈與的資產金額"));let W=0,f=0;l.policy&&(c(e.removedInsuranceWan)||a.policy.push("預計自計稅總額移出的金額"),c(e.newInsuranceCashWan)||a.policy.push("預計新增的可用現金"),t&&c(e.removedInsuranceWan)&&e.removedInsuranceWan>r(e.grossWan-d)&&a.policy.push("保單移出金額超過贈與調整後的計稅總額"),t&&a.policy.length===0&&(W=e.removedInsuranceWan,f=e.newInsuranceCashWan));let m=0;l.spouseClaim&&e.hasSpouse===!0&&(c(e.decedentMaritalNetWan)||a.spouse.push("被繼承人的婚後財產淨額"),c(e.spouseMaritalNetWan)||a.spouse.push("生存配偶的婚後財產淨額"),a.spouse.length===0&&(l.spouseNeedsReview?a.spouse.push("重新確認婚後財產淨額"):m=r(Math.max(0,(e.decedentMaritalNetWan-e.spouseMaritalNetWan)/2))));const b=t?r(e.grossWan-d-W):null,g=s&&n&&c(o)?r(i.estateExemptionWan+i.funeralDeductionWan+(e.hasSpouse?i.spouseDeductionWan:0)+e.adultChildren*i.adultChildDeductionWan+o+m):null,v=b!==null&&g!==null?E(b,g):{taxWan:null,netTaxableWan:null,rateLabel:null,bracketText:null},$=u?r(e.cashWan+f):null,M=v.taxWan!==null&&$!==null?r(Math.max(0,v.taxWan-$)):null;return{...v,taxableGrossWan:b,deductionsWan:g,giftWan:d,insuranceWan:W,insuranceCashWan:f,spouseClaimWan:m,giftLimitReached:h>0&&t&&a.gift.length===0&&d>=e.giftableWan,availableCashWan:$,cashGapWan:M,pending:a}}const Y=[["grossWan","遺產計稅總額（萬）","不動產用公告現值＋評定價格；股票與存款用市價"],["cashWan","可用現金（萬）","可用來繳稅的存款等"],["debtWan","可扣除債務（萬）","需有銀行餘額證明"],["giftableWan","可分年贈與的流動資產（萬）","如台股、ETF"],["decedentMaritalNetWan","被繼承人婚後財產淨額（萬）","配偶差額分配用"],["spouseMaritalNetWan","生存配偶婚後財產淨額（萬）","配偶差額分配用"],["removedInsuranceWan","保單調整：自計稅總額移出（萬）",""],["newInsuranceCashWan","保單調整：新增可用現金（萬）",""]];function y(){const e=w();return{input:L(e.caseData,e),options:{giftYears:0,policy:!1,spouseClaim:!1}}}function A(e){C.personal||(C.personal=y());const{input:l,options:i}=C.personal,a=G(l,i),t=[...a.pending.base,...a.pending.gift,...a.pending.policy,...a.pending.spouse];e.innerHTML=`
    ${I("MY ESTIMATE","我的試算","輸入自己家的大概數字，估算 115 年遺產稅與繳稅現金缺口。資料只存在這台裝置的瀏覽器。",'<button class="btn" id="fromCase">帶入目前案例</button><button class="btn" id="clear">清空</button>')}
    <section class="grid g-main">
      <form class="card" id="pf" novalidate>
        <div class="grid g-2">
          <label class="switch"><input type="checkbox" name="hasSpouse" ${l.hasSpouse?"checked":""}/><span><strong>有生存配偶</strong></span></label>
          <label class="field"><span>成年子女人數</span><select name="adultChildren">${[0,1,2,3,4,5].map(s=>`<option ${s===l.adultChildren?"selected":""}>${s}</option>`).join("")}</select></label>
          ${Y.map(([s,n,o])=>`<label class="field"><span>${n}</span><input type="number" inputmode="decimal" min="0" step="1" name="${s}" value="${l[s]??""}" placeholder="未填" />${o?`<small class="muted">${o}</small>`:""}</label>`).join("")}
        </div>
        <h3>規劃選項</h3>
        <div class="grid g-3">
          <label class="field"><span>分年贈與年數</span><select name="giftYears">${Array.from({length:11},(s,n)=>`<option ${n===i.giftYears?"selected":""}>${n}</option>`).join("")}</select></label>
          <label class="switch"><input type="checkbox" name="policy" ${i.policy?"checked":""}/><span><strong>保單調整</strong></span></label>
          <label class="switch"><input type="checkbox" name="spouseClaim" ${i.spouseClaim?"checked":""} ${l.hasSpouse?"":"disabled"}/><span><strong>配偶差額分配</strong></span></label>
        </div>
      </form>
      <div class="stack">
        <div class="card kpi gold"><div class="kpi-label">預估遺產稅</div><div class="kpi-value num">${a.taxWan===null?"—":`${k(a.taxWan)}<small>萬</small>`}</div><div class="kpi-foot">${a.rateLabel?`邊際稅率 ${a.rateLabel}`:"資料不足"}</div></div>
        <div class="card kpi ${a.cashGapWan>0?"danger":"ok"}"><div class="kpi-label">繳稅現金缺口</div><div class="kpi-value num">${a.cashGapWan===null?"—":`${k(a.cashGapWan)}<small>萬</small>`}</div><div class="kpi-foot">可用現金 ${a.availableCashWan===null?"—":p(a.availableCashWan)}</div></div>
        <div class="card">
          <dl class="kv">
            <dt>計稅總額（調整後）</dt><dd>${a.taxableGrossWan===null?"—":p(a.taxableGrossWan)}</dd>
            <dt>扣除額合計</dt><dd>${a.deductionsWan===null?"—":p(a.deductionsWan)}</dd>
            <dt>分年贈與移轉</dt><dd>${p(a.giftWan)}${a.giftLimitReached?' <span class="pill pill-warn">已達上限</span>':""}</dd>
            <dt>保單移出</dt><dd>${p(a.insuranceWan)}</dd>
            <dt>配偶差額分配</dt><dd>${p(a.spouseClaimWan)}</dd>
            <dt>課稅遺產淨額</dt><dd>${a.netTaxableWan===null?"—":p(a.netTaxableWan)}</dd>
          </dl>
          ${a.bracketText?`<p class="small muted">${S(a.bracketText)}</p>`:""}
        </div>
        ${t.length?`<div class="alert alert-warn"><strong>還需要補的資料</strong>${t.map(s=>`<p>• ${S(s)}</p>`).join("")}</div>`:""}
        <p class="small muted">僅供前期溝通估算，非稅務申報依據。</p>
      </div>
    </section>`;const u=e.querySelector("#pf");u.addEventListener("change",s=>{const n=s.target;x(o=>{const d=o.personal;n.name==="hasSpouse"?d.input.hasSpouse=n.checked:n.name==="adultChildren"?d.input.adultChildren=Number(n.value):n.name==="giftYears"?d.options.giftYears=Number(n.value):n.name==="policy"||n.name==="spouseClaim"?d.options[n.name]=n.checked:d.input[n.name]=n.value===""?null:Number(n.value)})}),u.addEventListener("submit",s=>s.preventDefault()),e.querySelector("#fromCase").addEventListener("click",()=>{x(s=>s.personal=y(),"我的試算：帶入目前案例"),T("已帶入目前案例數字")}),e.querySelector("#clear").addEventListener("click",()=>{x(s=>s.personal={input:{hasSpouse:!0,adultChildren:2,debtWan:0},options:{giftYears:0,policy:!1,spouseClaim:!1}},"我的試算：清空")})}export{A as render};
