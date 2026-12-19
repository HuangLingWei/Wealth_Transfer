import { esc, pageHead } from '../core/ui.js';

// 版本差異對照（2026-12-19 比對）
//   你的版本：huanglingwei.github.io/Wealth_Transfer/site/（feature/family-check-ux 分支 c06e381）
//   正式站：wealth-transfer.cjhang.com（CJhangTW/Wealth_Transfer 0cf65bc）
const ROWS = [
  ['品牌名稱', '世代財策師（GENERATIONAL WEALTH PLANNER）', '承典家族資產傳承顧問（FAMILY WEALTH ADVISORY）', '改回「承典家族資產傳承顧問」，標題、頁尾、圖示全部統一', 'data'],
  ['規劃意願數據', '85% / 3.7%「規劃意願 vs 實際落地」（KPMG 2026）', '53% / 32%「已進行規劃／正在考慮」（玉山銀行與 KPMG 2026）', '採用正式站與簡報的 53% / 32%', 'data'],
  ['首頁主文案', '父母突然住院時，子女常常不知道錢在哪…（家庭情境）', '台灣前 20% 家庭資產已踩上遺產稅起徵線…（市場論述）', '總覽頁採正式站論述；你的情境文案保留在家庭快篩頁', 'design'],
  ['文件可否模擬缺件', '只有「近 2 年大額匯款紀錄」可模擬忘記交（toggleable 其餘皆 false）', '全部 8／7 份文件都可「模擬未繳交」，並附缺件影響說明', '採正式站：每份文件都能反選缺件，即時連動稽核與試算', 'data'],
  ['缺件影響說明 missingImpact', '其餘文件為空字串', '每份文件都有具體金額影響說明', '採正式站資料', 'data'],
  ['家庭清冊（放在哪裡／誰知道）', '有', '無', '保留你的欄位，合併進正式站資料', 'feature'],
  ['1 分鐘家庭快篩（A／B／C 分群）', '有', '無', '保留，獨立成「家庭快篩」頁', 'feature'],
  ['四件要趁早辦的事、住院情境故事', '有', '無', '四件事保留在家庭快篩頁', 'feature'],
  ['家庭成員設定', '可改子女稱呼、新增或移除、勾選「只留特留分」', '「自訂試算」：有無配偶、子女人數、配偶婚後財產', '採正式站的家庭參數（連動稅額、紅旗、特留分、派工）', 'feature'],
  ['我的試算（personal sandbox）', '無', '有', '保留，獨立成「我的試算」頁', 'feature'],
  ['動態稽核紅旗', '固定紅旗清單', '紅旗依缺件、家庭條件、策略即時重算（含缺件盲區）', '採正式站邏輯', 'feature'],
  ['AI 流程優化與企業落地藍圖', '無', '有（傳統 vs AI 四階段、Demo→企業落地、專業分工）', '獨立成「AI 架構與落地藍圖」頁（三分頁），文件盤點／AI 稽核／試算沙盤各有「本階段 AI 落地深化」視窗', 'feature'],
  ['文件接收與去識別化示範', '無', '只在本機示範頁（samples/upload-demo），公開站無', '新增「文件接收與證據鏈」頁：原件 → 本機遮罩 → AI 抽取雙向核對 → 法條 → 交接 JSON', 'feature'],
  ['特留分自訂比例', '無', '有（滑桿聯動，總和恆為 100%）', '保留，獨立成「特留分檢核」頁', 'feature'],
  ['聯絡我們', '無', '有', '後台不需要，未納入', 'design'],
  ['頁面結構', '單頁長捲動（全部區塊在同一頁）', '單頁＋hash 錨點（三階段同頁）', '後台改為 17 個獨立分頁＋頂部導覽與下拉選單＋Ctrl K 搜尋', 'design'],
  ['本機工作台（匯出／匯入稽核 JSON、覆核報告）', '無', '只在本機工作台，公開站無', '新增「稽核批次交接」與「顧問覆核報告」兩頁，公開即可操作', 'feature'],
  ['規則驗算', 'verify.html 獨立頁', 'verify.html 獨立頁', '整合為「規則驗算測試」頁＋ npm test', 'feature']
];

const TAG = { data: ['資料不同', 'pill-danger'], design: ['設計不同', 'pill-info'], feature: ['功能不同', 'pill-gold'] };

export function render(el) {
  el.innerHTML = `
    ${pageHead('VERSION DIFF', '版本差異對照', '比對你的 GitHub Pages 版本、正式站 wealth-transfer.cjhang.com 與這個後台，列出資料、設計、功能三類差異，以及這版的處理方式。')}
    <section class="grid g-3">
      <div class="card kpi danger"><div class="kpi-label">資料不同</div><div class="kpi-value num">${ROWS.filter(r => r[4] === 'data').length}</div></div>
      <div class="card kpi"><div class="kpi-label">設計不同</div><div class="kpi-value num">${ROWS.filter(r => r[4] === 'design').length}</div></div>
      <div class="card kpi gold"><div class="kpi-label">功能不同</div><div class="kpi-value num">${ROWS.filter(r => r[4] === 'feature').length}</div></div>
    </section>
    <section class="card mt">
      <div class="table-wrap"><table class="diff-table">
        <thead><tr><th>項目</th><th>類型</th><th>你的版本（GitHub Pages）</th><th>正式站</th><th>這個後台的處理</th></tr></thead>
        <tbody>${ROWS.map(r => `<tr><td>${esc(r[0])}</td><td><span class="pill ${TAG[r[4]][1]}">${TAG[r[4]][0]}</span></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody>
      </table></div>
      <p class="small muted mt">法稅規則（115 年三級距、免稅額 1,333 萬、配偶 553 萬、子女 56 萬、喪葬 138 萬）與案例金額在兩個版本相同，試算結果一致。</p>
    </section>`;
}
