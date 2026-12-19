import{s as h,p as b,w as e,f as r,e as n,d as g,h as f,u as k,D as y}from"./index-CX4XJq4D.js";const m=[["initial","長輩原意"],["advisor","顧問合規方案"],["statutory","法定應繼分均分"],["custom","自訂比例"]];function p(l,o){k(a=>a.sandbox[a.caseId]={...y,...a.sandbox[a.caseId],...l},o)}function S(l){const o=h(),{reserved:a,opts:u,caseData:$}=o,c=a.allocationSource==="statutory_fallback"?"statutory":a.allocationSource,v=Math.max(100/Math.max(1,a.heirs.length)*2.2,...a.heirs.map(s=>s.pct),a.floorPct*2);l.innerHTML=`
    ${b("RESERVED SHARE","特留分合規檢核",`依民法 §1144、§1223，特留分為法定應繼分的 1/2。以市價淨值 ${e(a.marketNetWan)} 計算，目前 ${a.heirs.length} 位繼承人，每人底線 ${r(a.floorPct)}%（${e(a.floorWan)}）。`)}
    ${a.missingIntentDoc?'<div class="alert alert-warn"><strong>缺件盲區：未繳交分配意願文件</strong><p>無法判讀長輩原意，暫依法定應繼分均分試算。請到文件盤點補件。</p></div>':""}

    <section class="grid g-3 mt">
      <div class="card kpi ${a.violated?"danger":"ok"}"><div class="kpi-label">合規狀態</div><div class="kpi-value">${a.violated?`侵害 ${a.violatedCount} 人`:"全員達標"}</div></div>
      <div class="card kpi gold"><div class="kpi-label">每人特留分底線</div><div class="kpi-value num">${r(a.floorPct)}<small>%</small></div><div class="kpi-foot">${e(a.floorWan)}</div></div>
      <div class="card kpi"><div class="kpi-label">市價淨值（特留分基數）</div><div class="kpi-value num">${r(a.marketNetWan)}<small>萬</small></div><div class="kpi-foot">${a.marketNetWan!==a.baselineMarketNetWan?`全件基準 ${e(a.baselineMarketNetWan)}`:"已扣除負債"}</div></div>
    </section>

    <section class="card mt">
      <div class="card-head"><h2>分配方案</h2>
        <div class="seg" role="group" aria-label="分配方案">${m.map(([s,i])=>`<button data-mode="${s}" aria-pressed="${c===s}" ${a.missingIntentDoc&&s!=="statutory"?"disabled":""}>${i}</button>`).join("")}</div>
      </div>
      <div role="list">
        ${a.heirs.map(s=>`
          <div class="share-row" role="listitem">
            <div><strong>${n(s.label)}</strong>${s.violated?' <span class="pill pill-danger">低於底線</span>':""}</div>
            <div class="share-track" aria-hidden="true">
              <div class="share-fill ${s.violated?"bad":""}" style="width:${Math.min(100,s.pct/v*100)}%"></div>
              <div class="share-floor" style="left:${a.floorPct/v*100}%" title="特留分底線"></div>
            </div>
            <div class="num r"><strong>${e(s.assignedWan)}</strong>（${r(s.pct)}%）</div>
          </div>
          ${c==="custom"?`<input type="range" min="0" max="100" step="0.5" value="${s.pct}" data-heir="${s.id}" aria-label="${n(s.label)}比例" />`:""}`).join("")}
      </div>
      <div class="legend"><span><i style="background:var(--navy-3)"></i>分配額</span><span><i style="background:var(--danger)"></i>低於底線</span><span><i style="background:var(--gold)"></i>特留分底線</span></div>
      ${c==="custom"?'<p class="small muted">拖拉滑桿即時聯動，其餘繼承人依原比例分攤，總和恆為 100%。</p>':""}
      ${g(["tw-civil-art1144","tw-civil-art1223"])}
    </section>

    <section class="grid g-2 mt">
      <div class="card">
        <h3 style="margin-top:0">長輩原意與顧問方案對照</h3>
        <div class="table-wrap"><table><thead><tr><th>繼承人</th><th class="r">原意</th><th class="r">顧問方案</th></tr></thead><tbody>
          ${$.heirs.map(s=>`<tr><td>${n(s.label)}</td><td class="r num">${e(s.initialWan)}</td><td class="r num">${e(s.advisorWan)}</td></tr>`).join("")}
        </tbody></table></div>
        <p class="small muted mt">家庭人數調整後，系統依原意比例與底線動態重建分配。</p>
      </div>
      <div class="card">
        <h3 style="margin-top:0">提醒</h3>
        <ul class="small">
          <li>特留分是法律保障的最低份額，遺囑無法排除。</li>
          <li>子女對父母有重大虐待或侮辱，可依民法第 1145 條由父母表示不得繼承，須由律師評估舉證。</li>
          <li>有配偶、0 子女時，須排查父母或兄弟姊妹（第二、三順位）。</li>
        </ul>
        <div class="row"><a class="btn" href="#/sandbox">調整家庭條件</a><a class="btn btn-primary" href="#/dispatch">查看律師派工 →</a></div>
      </div>
    </section>`,l.querySelectorAll("[data-mode]").forEach(s=>s.addEventListener("click",()=>{const i=s.dataset.mode,d={allocationMode:i,enableAdvisorAllocation:i==="advisor"};i==="custom"&&!u.customShares&&(d.customShares=Object.fromEntries(a.heirs.map(t=>[t.id,t.pct]))),p(d,`分配方案：${m.find(t=>t[0]===i)[1]}`)})),l.querySelectorAll("[data-heir]").forEach(s=>s.addEventListener("change",()=>{const i=a.heirs.map(t=>t.id),d=Object.fromEntries(a.heirs.map(t=>[t.id,t.pct]));p({customShares:f(d,s.dataset.heir,Number(s.value),i),allocationMode:"custom"},"調整自訂分配比例")}))}export{S as render};
