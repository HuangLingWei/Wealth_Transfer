import{p as d,a as o,e as n,u as i,i as c,j as g,t as a,n as u,A as b}from"./index-CX4XJq4D.js";const m=[["公開靜態 Demo","已上線","使用虛構案例。可模擬缺件、重算及查閱既有稽核與顧問覆核紀錄。"],["本機工作台","案例 A 已驗證","手動匯入同批次稽核、補件重算，並匯出顧問覆核報告。"],["企業內網","規劃中","按文件、稽核、試算及覆核分工（DDD 模組）。先驗證放行條件與覆核留痕。"]];function h(e){e.innerHTML=`
    ${d("SETTINGS","設定與關於","所有資料只存在這台裝置的瀏覽器（localStorage），不會上傳。")}
    <section class="grid g-2">
      <div class="card">
        <h3 style="margin-top:0">外觀</h3>
        <div class="seg" role="group" aria-label="主題">
          ${[["","跟隨系統"],["light","淺色"],["dark","深色"]].map(([s,t])=>`<button data-theme-set="${s}" aria-pressed="${(o.theme||"")===s}">${t}</button>`).join("")}
        </div>
        <h3>本機資料</h3>
        <div class="row">
          <button class="btn" id="backup">備份成 JSON</button>
          <label class="btn" for="restore">從 JSON 還原</label><input type="file" id="restore" accept=".json,application/json" class="sr-only" />
          <button class="btn" id="tourShow">重新顯示 3 分鐘上手</button>
          <button class="btn btn-danger" id="reset">重設全部資料</button>
        </div>
        <p class="small muted">備份包含案例缺件狀態、沙盤策略、快篩選項、稽核批次與覆核紀錄。</p>
      </div>
      <div class="card">
        <h3 style="margin-top:0">鍵盤快捷鍵</h3>
        <dl class="kv"><dt><kbd>Ctrl</kbd> + <kbd>K</kbd></dt><dd>搜尋並跳到任一頁</dd><dt><kbd>Esc</kbd></dt><dd>關閉視窗、抽屜</dd></dl>
        <h3>團隊</h3>
        <p class="small"><strong>張晟</strong>｜系統架構、PII 預脫敏、本地 Agent 證據管線、CI 與 Cloudflare Pages 部署<br/>
        <strong>黃齡緯</strong>｜市場數據、雙在地案例、115 年遺贈稅／特留分規則檢核、文件調閱指引與跨專業派工<br/>
        其他團隊成員：施鈞元、黃姵臻</p>
      </div>
    </section>
    <section class="card mt">
      <h3 style="margin-top:0">三層展示與驗證範圍</h3>
      <div class="grid g-3">${m.map(s=>`<div class="card navy"><div class="eyebrow">${n(s[1])}</div><h3 style="margin:4px 0">${n(s[0])}</h3><p class="small muted">${n(s[2])}</p></div>`).join("")}</div>
    </section>
    <section class="card mt">
      <h3 style="margin-top:0">目前限制與專業邊界</h3>
      <ol class="small">
        <li><strong>執業專業邊界：</strong>提供前期盤點、試算與溝通輔助。正式法律意見與稅務申報由執業專業人員辦理。</li>
        <li><strong>缺件、估值與再識別風險：</strong>缺件及估值時點會影響結果。地址、公司名稱與跨文件比對仍可能辨識個人。</li>
        <li><strong>配偶差額給付與保單限制：</strong>配偶差額給付原則上自稽徵機關核發繳清或免稅證明書起算一年。保單調整須評估解約損失與核保。</li>
        <li><strong>企業端控制措施待驗證：</strong>資料存取權限、儲存與網路隔離待部署驗證。</li>
      </ol>
    </section>`,e.querySelectorAll("[data-theme-set]").forEach(s=>s.addEventListener("click",()=>i(t=>t.theme=s.dataset.themeSet||null))),e.querySelector("#backup").addEventListener("click",()=>{c(`chengdian-backup-${g()}.json`,JSON.stringify(o,null,2)),a("已下載備份")}),e.querySelector("#restore").addEventListener("change",async s=>{try{const t=await u(s.target.files[0]);if(!t||!t.missing||!t.sandbox||t.caseId&&!["case-a-taipei-retiree","case-b-sme-owner"].includes(t.caseId))throw new Error("不是本系統的備份檔");i(l=>{for(const r of["caseId","missing","sandbox","family","screening","personal","batches","review","log"])r in t&&(l[r]=t[r])},"從備份還原"),a("已還原備份")}catch(t){a(t.message,"err")}s.target.value=""}),e.querySelector("#reset").addEventListener("click",()=>{confirm("確定要重設所有本機資料嗎？此動作無法復原。")&&(b(),a("已重設"))}),e.querySelector("#tourShow")?.addEventListener("click",()=>{i(s=>{s.tourDismissed=!1,s.tour={}}),location.hash="#/overview"})}export{h as render};
