import{W as o,p as h,f as n,e as i,C as d,u as k}from"./index-CX4XJq4D.js";function u(){const r=a=>56+a*684/(o.deciles.length-1),t=a=>20+(1-Math.min(a,10500)/10500)*280,$=o.deciles.map((a,e)=>`${r(e)},${t(a.netWorthWan)}`).join(" "),p={gold:"var(--gold)",navy:"var(--navy-3)",danger:"var(--danger)"},m=[0,2500,5e3,7500,1e4],g=Object.values(d);return`<svg viewBox="0 0 760 340" role="img" aria-label="全台十分位淨值曲線與稅率警戒線">
    ${m.map(a=>`<line x1="56" x2="740" y1="${t(a)}" y2="${t(a)}" stroke="var(--border)"/><text x="48" y="${t(a)+4}" font-size="11" text-anchor="end" fill="var(--muted)">${n(a)}</text>`).join("")}
    ${o.thresholds.map(a=>`<line x1="56" x2="740" y1="${t(a.amountWan)}" y2="${t(a.amountWan)}" stroke="${p[a.colorToken]}" stroke-dasharray="5 4" stroke-width="1.5"/>`).join("")}
    <polyline points="${$}" fill="none" stroke="var(--navy-2)" stroke-width="3"/>
    ${o.deciles.map((a,e)=>`<circle cx="${r(e)}" cy="${t(a.netWorthWan)}" r="4" fill="var(--navy-2)"><title>${a.label}：${n(a.netWorthWan)} 萬</title></circle><text x="${r(e)}" y="322" font-size="11" text-anchor="middle" fill="var(--muted)">D${e+1}</text>`).join("")}
    ${g.map((a,e)=>`<g><circle cx="${680-e*110}" cy="${t(a.marketTotalWan)}" r="7" fill="var(--gold)" stroke="#fff" stroke-width="2"/><text x="${680-e*110}" y="${t(a.marketTotalWan)-12}" font-size="12" font-weight="700" text-anchor="middle" fill="currentColor">${i(a.shortLabel.split("｜")[0])} ${i(a.amountLabel)}</text></g>`).join("")}
  </svg>`}function b(c){const l=o;c.innerHTML=`
    ${h("MARKET EVIDENCE","台灣家庭財富分布與雙在地案例座標","依主計總處《家庭財富分配統計》與財政部 115 年遺產稅公告，鎖定 3,000 萬～1 億元最缺乏中立顧問服務的準高資產家庭。")}
    <section class="grid g-4">
      <div class="card kpi"><div class="kpi-label">全台每戶淨值中位數</div><div class="kpi-value num">${n(l.medianWan)}<small>萬</small></div><div class="kpi-foot">主計總處家庭財富統計</div></div>
      <div class="card kpi gold"><div class="kpi-label">前 20% 家庭財富門檻</div><div class="kpi-value num">2,134<small>萬</small></div><div class="kpi-foot">115 年家庭情境門檻約 2,136 萬</div></div>
      <div class="card kpi"><div class="kpi-label">最高 20% 平均淨值</div><div class="kpi-value num">${n(l.top20MeanWan)}<small>萬</small></div><div class="kpi-foot">掌握全台 ${l.top20SharePct}% 總財富</div></div>
      <div class="card kpi gold"><div class="kpi-label">已進行規劃／正在考慮</div><div class="kpi-value num">${l.planningPct}% / ${l.consideringPct}%</div><div class="kpi-foot">${i(l.planningSource)}</div></div>
    </section>
    <section class="card mt chart">
      <div class="card-head"><h2>全台十分位淨值曲線（D1～D9）與稅率警戒線</h2><span class="sub">單位：萬元</span></div>
      ${u()}
      <div class="legend">${l.thresholds.map(s=>`<span><i style="background:${s.colorToken==="gold"?"var(--gold)":s.colorToken==="navy"?"var(--navy-3)":"var(--danger)"}"></i>${i(s.label)}</span>`).join("")}</div>
      <p class="small muted">資料來源：${i(l.source)}</p>
    </section>
    <section class="grid g-2 mt">
      ${Object.values(d).map(s=>`<article class="card">
        <div class="row between"><span class="pill pill-gold">${i(s.tagLabel)}</span><strong class="num">${i(s.amountLabel)}</strong></div>
        <h3>${i(s.title)}</h3><p class="small muted">${i(s.familyDesc)}</p>
        <button class="btn btn-primary" data-go="${s.id}">以此案例進入流程 →</button></article>`).join("")}
    </section>
    <section class="card mt">
      <h3 style="margin-top:0">三大傳承現場斷點</h3>
      <ol><li><strong>文件散落：</strong>房地、股票、保單得跨機構調閱，容易漏件。</li>
      <li><strong>銷售立場衝突：</strong>銀行理專與保險通路仰賴抽佣，客戶難信中立性。</li>
      <li><strong>專業碎片無總包：</strong>律師、會計師、地政士各看一角，欠缺整合窗口。</li></ol>
    </section>`,c.querySelectorAll("[data-go]").forEach(s=>s.addEventListener("click",()=>{k(v=>v.caseId=s.dataset.go,`切換為 ${d[s.dataset.go].shortLabel}`),location.hash="#/collect"}))}export{b as render};
