# 承典家族資產傳承顧問｜顧問後台 Dashboard

台灣 3,000 萬～1 億元準高資產家庭的傳承顧問工作流後台：文件盤點 → 本機個資遮罩 → AI 證據與紅旗 → 115 年法稅程式試算 → 顧問覆核。

**線上展示**：[https://huanglingwei.github.io/Wealth_Transfer/dashboard/](https://huanglingwei.github.io/Wealth_Transfer/dashboard/)

一份原始碼，兩種產出：

| 指令 | 產出 | 用途 |
|---|---|---|
| `npm run build` | `dist/` | 正式部署。17 個分頁各自打包，首次只載入約 25 KB（gzip） |
| `npm run build:single` | `承典家族資產傳承顧問-Dashboard.html` | 單一 HTML 檔，雙擊即可離線開啟 |
| `npm test` | — | 17 項領域測試：法稅規則（206.4／176.4／526.4／583.55 萬等）、AI 藍圖內容（含測試數同步檢查）、文件接收遮罩與雙向核對 |
| `npm run dev` | — | 本機開發伺服器 |

## 分頁

總覽｜家庭快篩｜文件盤點｜AI 法稅稽核（遮罩・估價・紅旗・HITL）｜顧問試算沙盤｜特留分檢核｜跨專業派工｜我的試算｜文件接收與證據鏈｜稽核批次交接｜顧問覆核報告｜AI 架構與落地藍圖｜市場數據｜法源索引｜規則驗算測試｜版本差異對照｜設定與關於

## 效能與資安

- 無框架、無外部字型與 CDN，系統字型直接渲染
- 路由按需載入（Vite code splitting），`assets/*` 一年 immutable 快取
- `public/_headers`：Cloudflare Pages 嚴格 CSP（`script-src 'self'`）、X-Frame-Options、Permissions-Policy
- 資料只存在瀏覽器 localStorage，不上傳

## 部署（GitHub Pages，自動）

推送到 `develop` 後，倉庫根目錄的 `.github/workflows/pages.yml` 會自動執行 `npm ci`、`npm test`、`npm run build`，並把 `dist/` 發布到 `/dashboard/`。測試失敗就不會部署。`dist/` 不提交進倉庫。

線上網址：https://huanglingwei.github.io/Wealth_Transfer/dashboard/

也可部署到 Cloudflare Pages：Root directory `dashboard-src`、Build command `npm run build`、Output directory `dist`。

## 來源

法稅規則、案例資料與法源索引沿用 [CJhangTW/Wealth_Transfer](https://github.com/CJhangTW/Wealth_Transfer)（MIT），「AI 落地深化」與「AI 架構與落地藍圖」內容取自官方 `site/js/domain/ai-blueprint-content.js`，AI 藍圖中的測試數與部署方式已改為本版實際數字；文件接收範本與遮罩規則取自官方 `samples/upload-demo/`；家庭快篩分群規則與「放在哪裡／誰知道」欄位取自 huanglingwei/Wealth_Transfer `feature/family-check-ux` 分支。

本系統僅供前期盤點與溝通試算，非執業律師或會計師正式意見，也非申報依據。
