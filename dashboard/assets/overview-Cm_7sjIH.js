import{s as w,w as f,a as g,e as r,f as u,C as k,b as D,L as W,u as y,c as M,m as L,t as j,r as H,W as A}from"./index-CX4XJq4D.js";function C(t){const e=t.complete,s=t.display,n=Math.max(e.taxWan,s.taxWan,e.availableCashWan,1)*1.15,o=[{label:"全件基準稅額",v:e.taxWan,color:"var(--navy-3)"},{label:"依手上文件試算",v:s.taxWan,color:t.missingDocDelta.hasMissingDocs?"var(--danger)":"var(--navy-3)"},{label:"可用現金稅源",v:s.availableCashWan,color:"var(--gold)"}],i=560,d=46;return`<svg viewBox="0 0 ${i} ${o.length*d+10}" role="img" aria-label="稅額與現金比較長條圖">
    ${o.map((c,$)=>{const v=Math.max(2,c.v/n*(i-220)),l=$*d+8;return`<text x="0" y="${l+19}" font-size="13" fill="currentColor">${r(c.label)}</text>
          <rect x="130" y="${l+4}" width="${v}" height="22" rx="4" fill="${c.color}"></rect>
          <text x="${136+v}" y="${l+20}" font-size="13" font-weight="700" fill="currentColor">${u(c.v)} 萬</text>`}).join("")}
  </svg>`}function x(t){let e=`M${t[0][0]},${t[0][1]}`;for(let s=0;s<t.length-1;s++){const n=t[s-1]||t[s],o=t[s],i=t[s+1],d=t[s+2]||i;e+=` C${o[0]+(i[0]-n[0])/6},${o[1]+(i[1]-n[1])/6} ${i[0]-(d[0]-o[0])/6},${i[1]-(d[1]-o[1])/6} ${i[0]},${i[1]}`}return e}function T(){const s=[...A.deciles.map(l=>l.netWorthWan),...Object.values(k).map(l=>l.marketTotalWan).sort((l,p)=>l-p)],n=Math.sqrt(Math.max(...s)),o=(l,p,b)=>s.map((a,m)=>[b+m/(s.length-1)*(1600-b*2)*p+0,370-Math.sqrt(a)/n*330*l]),i=l=>`${l} L1600,400 L0,400 Z`,d=o(1,1,0),c=o(.82,1,40),$=o(.55,1,90),v=d.slice(-4);return`<svg viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" role="img" aria-label="全台家庭淨值分布抽象主視覺">
    <defs>
      <linearGradient id="sky" x1="0" x2="1"><stop offset="0" stop-color="#c8bfae"/><stop offset=".55" stop-color="#d9cfb8"/><stop offset="1" stop-color="#f4c430"/></linearGradient>
      <linearGradient id="gold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f4c430"/><stop offset="1" stop-color="#e8b520"/></linearGradient>
      <pattern id="streak" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect width="22" height="22" fill="url(#gold)"/><rect width="8" height="22" fill="#b8c8d0" opacity=".85"/></pattern>
    </defs>
    <rect width="1600" height="400" y="60" fill="url(#sky)"/>
    <path d="${i(x(d))}" fill="#b8c8d0"/>
    <path d="${i(x(c))}" fill="url(#streak)"/>
    <path d="${i(x($))}" fill="#efe7d4" opacity=".92"/>
    <g stroke="#f6efdf" stroke-width="2.2" fill="none" stroke-linecap="round">
      ${v.map((l,p)=>`<path d="M${120+p*380},400 L${l[0]},${l[1]+8}"/>`).join("")}
      <path d="${x(d.map(([l,p])=>[l,p-6]))}" opacity=".7"/>
    </g>
    <g fill="#f6efdf">${v.map(l=>`<path d="M${l[0]},${l[1]-6} l-8,16 h16 z"/>`).join("")}</g>
  </svg>`}function E(t){if(!t)return"剛剛";const e=Math.round((Date.now()-new Date(t))/6e4);return e<1?"剛剛":e<60?`${e} 分鐘前`:e<1440?`${Math.round(e/60)} 小時前`:`${Math.round(e/1440)} 天前`}const h=[["picked","選擇案例，進入文件盤點","從案例 A：雙北退休家庭開始","collect"],["simulated","模擬缺件","把「近 2 年大額匯款紀錄」設為未繳交","collect"],["audited","查看缺件提醒與法規依據","到法稅稽核看紅旗，點 § 開啟法源","audit"],["recalculated","比較補件前後","到試算沙盤按「一鍵補齊缺件重算」","sandbox"],["reviewed","匯出顧問覆核報告（進階）","匯入同批次稽核，填寫決定後匯出","batches"]];function S(){if(g.tourDismissed)return"";const t=h.filter(s=>g.tour[s[0]]).length,e=h.findIndex(s=>!g.tour[s[0]]);return`<section class="card tour mt" aria-label="3 分鐘上手">
    <div class="card-head">
      <div><div class="eyebrow">GET STARTED｜3 分鐘上手</div><h2 style="margin-top:4px">${t===h.length?"全部完成，你已經走完整個傳承工作流":"跟著 5 個步驟體驗整個工作流"}</h2></div>
      <div class="row"><span class="pill ${t===h.length?"pill-ok":"pill-gold"}">${t} / ${h.length}</span><button class="btn btn-sm btn-ghost" id="tourHide">${t===h.length?"關閉":"稍後再說"}</button></div>
    </div>
    <div class="bar"><span style="width:${t/h.length*100}%"></span></div>
    <ol class="tour-list">
      ${h.map((s,n)=>`<li class="${g.tour[s[0]]?"done":n===e?"next":""}">
        <a href="#/${s[3]}"><span class="tour-dot" aria-hidden="true">${g.tour[s[0]]?"✓":n+1}</span>
        <span><strong>${s[1]}</strong><small>${s[2]}</small></span>${n===e?'<span class="pill pill-navy">下一步</span>':""}</a></li>`).join("")}
    </ol>
  </section>`}function G(t){const e=w(),{caseData:s,display:n,complete:o,missingDocDelta:i,counts:d,reserved:c}=e,$=s.documents.length,v=$-e.missing.length,l=[{n:"01",t:"文件盤點",s:`${v} / ${$} 份已收`,href:"collect",st:e.missing.length?"attn":"done"},{n:"02",t:"本機遮罩",s:`${s.piiLogs.length} 個欄位已遮罩`,href:"audit?tab=pii",st:"done"},{n:"03",t:"AI 證據與紅旗",s:`${d.danger} 高風險・${d.blindspot} 盲區`,href:"audit",st:d.danger+d.blindspot?"attn":"done"},{n:"04",t:"程式試算",s:`預估 ${f(n.taxWan)}`,href:"sandbox",st:"done"},{n:"05",t:"顧問覆核",s:`${Object.keys(g.review[s.id]?.decisions||{}).length} 筆決定`,href:"review",st:""}],p=e.flags.filter(a=>a.level!=="ok").slice(0,4),b=g.log.slice(0,6);t.innerHTML=`
    <section class="hero" aria-label="首頁主視覺">
      <div class="eyebrow">承典 is for 3,000 萬～1 億元的台灣家族</div>
      <h1>以可稽核的法稅證據鏈，守護家族每一分傳承安排</h1>
      <p>AI 整理證據，程式試算，顧問覆核。以下數字依目前案例、文件狀態與沙盤策略即時重算。</p>
      <div class="hero-actions"><a class="btn" href="#/collect">管理文件</a><a class="btn btn-primary" href="#/sandbox">開啟試算沙盤</a></div>
      <div class="hero-art">
        ${T()}
        <a class="float-card" href="#/${i.hasMissingDocs?"collect":"sandbox"}" style="text-decoration:none;color:inherit">
          <div class="row"><span class="pill ${i.hasMissingDocs?"pill-danger":"pill-info"}">${i.hasMissingDocs?"缺件警報":"試算"}</span><time>${E(g.log[0]?.t)}</time></div>
          <strong>${r(s.shortLabel)} — 預估遺產稅 ${u(n.taxWan)} 萬</strong>
        </a>
      </div>
    </section>

    ${S()}

    <section class="card case-card mt">
      <div>
        <div class="eyebrow">目前案例｜${r(s.tagLabel)}</div>
        <h2>${r(s.title)}</h2>
        <p>${r(s.familyDesc)}</p>
      </div>
      <div class="seg" role="group" aria-label="切換案例">
        ${Object.values(k).map(a=>`<button data-case="${a.id}" aria-pressed="${a.id===s.id}">${r(a.shortLabel)}</button>`).join("")}
      </div>
    </section>

    <section class="grid g-4 mt" aria-label="關鍵指標">
      <div class="card kpi ${i.hasMissingDocs?"danger":"gold"}">
        <div class="kpi-label">預估 115 年遺產稅</div>
        <div class="kpi-value num">${u(n.taxWan)}<small>萬</small></div>
        <div class="kpi-foot">${i.hasMissingDocs?`全件基準 ${f(o.taxWan)}・差額 <span class="delta-up">${D(i.taxDiffWan)} 萬（${i.taxDiffWan>0?"高估":"低估"}）</span>`:`邊際稅率 ${n.rateLabel}`}</div>
      </div>
      <div class="card kpi ${n.liquidityGapWan>0?"danger":"ok"}">
        <div class="kpi-label">繳稅現金缺口</div>
        <div class="kpi-value num">${u(n.liquidityGapWan)}<small>萬</small></div>
        <div class="kpi-foot">可用現金稅源 ${f(n.availableCashWan)}</div>
      </div>
      <div class="card kpi">
        <div class="kpi-label">文件完成度</div>
        <div class="kpi-value num">${v}<small>/ ${$}</small></div>
        <div class="bar mt" aria-hidden="true"><span style="width:${v/$*100}%"></span></div>
      </div>
      <div class="card kpi ${c.violated?"danger":"ok"}">
        <div class="kpi-label">特留分狀態</div>
        <div class="kpi-value">${c.violated?`${c.violatedCount} 人低於底線`:"全員達標"}</div>
        <div class="kpi-foot">底線 ${u(c.floorPct)}%（${f(c.floorWan)}）</div>
      </div>
    </section>

    <section class="card mt">
      <div class="card-head"><h2>三層驗證流程</h2><span class="sub">文件盤點 → 本機遮罩 → AI 證據與紅旗 → 程式試算 → 顧問覆核</span></div>
      <div class="steps">
        ${l.map(a=>`<a class="step ${a.st}" href="#/${a.href}"><b>${a.n}</b><span>${a.t}</span><small>${a.s}</small></a>`).join("")}
      </div>
    </section>

    ${i.hasMissingDocs?`
    <div class="alert alert-danger mt" role="alert">
      <strong>缺件警報：${i.missingCount} 份文件未繳交，試算 ${i.taxDiffWan>0?"高估":"低估"} ${f(Math.abs(i.taxDiffWan))}</strong>
      <p>依手上文件試算 ${f(n.taxWan)}，全件基準 ${f(o.taxWan)}。</p>
      <div class="row mt"><button class="btn btn-sm btn-primary" id="fixAll">一鍵補齊缺件重算</button><a class="btn btn-sm" href="#/collect">查看缺件</a></div>
    </div>`:""}

    <section class="grid g-main mt">
      <div class="card">
        <div class="card-head"><h2>稅額與現金稅源</h2><span class="sub">單位：萬元</span></div>
        <div class="chart">${C(e)}</div>
        <table class="formula mt"><tbody>
          ${n.formulaSteps.map(a=>`<tr class="${a.emphasis?"em":""}"><td>${r(a.label)}</td><td>${u(a.amountWan)} 萬</td></tr>`).join("")}
        </tbody></table>
      </div>
      <div class="card">
        <div class="card-head"><h2>待處理紅旗</h2><a class="btn btn-sm" href="#/audit">全部 ${e.flags.length} 項</a></div>
        <div class="stack">
          ${p.length?p.map(a=>`<div class="flag ${a.level}"><span class="pill ${W[a.level].pill}">${W[a.level].label}</span><h4 class="mt" style="margin-top:6px">${r(a.title)}</h4></div>`).join(""):'<div class="empty">目前沒有待處理紅旗</div>'}
        </div>
      </div>
    </section>

    <section class="grid g-2 mt">
      <div class="card">
        <div class="card-head"><h2>跨專業派工</h2><a class="btn btn-sm" href="#/dispatch">查看</a></div>
        <div class="stack">${e.dispatch.map(a=>`<div class="row between"><span><span class="pill ${a.priority==="P0"?"pill-danger":"pill-info"}">${a.priority}</span> <strong>${r(a.partyLabel)}</strong></span></div><div class="small muted">${r(a.task)}</div>`).join("")}</div>
      </div>
      <div class="card">
        <div class="card-head"><h2>最近操作紀錄</h2><span class="sub">只存在這台裝置</span></div>
        ${b.length?`<ul class="log">${b.map(a=>`<li><time>${new Date(a.t).toLocaleTimeString("zh-TW",{hour12:!1})}</time><span>${r(a.text)}</span></li>`).join("")}</ul>`:'<div class="empty">尚無操作紀錄。試試到文件盤點「模擬未繳交」。</div>'}
      </div>
    </section>`,t.querySelectorAll("[data-case]").forEach(a=>a.addEventListener("click",()=>y(m=>m.caseId=a.dataset.case,`切換為 ${k[a.dataset.case].shortLabel}`))),t.querySelector("#tourHide")?.addEventListener("click",()=>y(a=>a.tourDismissed=!0)),t.querySelector("#fixAll")?.addEventListener("click",()=>{const a=M();L("recalculated"),y(m=>m.missing[m.caseId]=[],"一鍵補齊缺件重算"),j("已補齊缺件並重算","ok",{action:{label:"復原",fn:()=>H(a)}})})}export{G as render};
