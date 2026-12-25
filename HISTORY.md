# HISTORY — feebee-line-plus1-teardown

記錄研究歷程、決策脈絡與待辦。（依 GitHub 工作流程規範：每次推進後 push + 更新本檔）

---

## 2026-08-25 — Binaried 技術提案入庫 + 近期進度整理

### 新增：Binaried（Ashwini）技術提案
- 來自印度合作方 Binaried（Ashwini Kumar 協調），與 母公司/OP 討論用的正式提案，全文存 `TECHNICAL-PROPOSAL-Binaried.md`。
- 核心主張：LINE+1 做成**獨立新 repo 服務**（不塞進 OP），透過小而版本化的 REST 合約把訂單送進 OP。
- 路線：**Phase A 先驗證官方 bot 能否進 OpenChat 收 +1 webhook（在 母公司 實際 Community 環境）→ 若不行 Phase B 才估非官方元件工時 → Phase C 最小訂單管線**。MVP 解析採 deterministic（純規則，非 AI）。
- **治理立場與我方研究一致**：官方優先、crawler 不預設、未經法遵/隱私審查與帳號歸屬定義不上 production、不繞過平台控制、spike 不得用真實客戶資料。
- system-of-record 邊界：LINE+1 掌管原始事件/解讀訂單意圖/投遞；OP 掌管商品主檔與正式營運訂單/庫存/金流/出貨。

### 近期進度彙整（自 08-16 專案歸檔擴充後）
1. **OpenChat 邀請網址行為研究**（08-21）：邀請 URL 綁社群內部 ID、與名稱無關；改名/改密碼/關搜尋皆不改 URL；OpenChat **無**一般群組那種「更新連結」按鈕→飛比綁的 URL 很穩，除非刪重建。兩個灰區（關閉/重開邀請、改加入碼是否換 token）待實測。→ 對飛比綁定穩定性的實務意義已釐清。
2. **CEO 週報工具**（tooling/weekly-report-bilingual-sync.gs）：每週一 09:00 私人原稿→雙語（中+英）同步到公司 Doc 的 Apps Script。踩坑與修正：公司 Workspace 隔離→須裝公司 Doc 用公司帳號授權（同 MS 專案二層繞道）；`setText()` 回傳 void 不可鏈式；Google Docs 分頁（Tabs）需逐 tab 同步（getBody 只讀第一分頁）；分頁 section 不能刪最後段落→改手動 clearBody_。已上線可用。
3. **PPT 產製可行性**（08-25，pending）：無 Google Slides 直接整合→只能用 Apps Script SlidesApp 由用戶貼上執行產生；待用戶確認帳號別/內容範圍/模板後再做。

### 待辦
- [ ] Phase A 官方 bot PoC：在 母公司 實際 Community 測「官方帳號能否進 OpenChat 並收到 +1 webhook」——這是全案 go/no-go 關鍵（我方研究強烈預期「不能」，屆時直接進 Phase B 並帶入 LEGAL-COMPLIANCE-TW.md 的刑事風險評估）。
- [ ] 與 OP 敲定最小訂單 payload（REST 合約 + idempotency）。
- [ ] MVP 解析引擎（deterministic 規則）——可先開工，與訊息來源無關。

---

## 2026-08 — 專案建立 & 首次研究

### 背景與目標
- 為 OP／直播帶貨自建整單系統做競品技術分析。
- 核心問題：飛比+1（feebee）如何在**無法用官方 bot 的 LINE 社群（OpenChat）**裡抓到 `+1` 並整單。

### 研究方法
- 精讀飛比官方教學（oneblog.feebee.com.tw）、官網（one.feebee.com.tw）、第三方文（NEXTPOP）。
- 對每一項結論盡量抄錄原文佐證 + 附 URL；查不到的誠實標明。

### 關鍵發現（決策脈絡）
1. **綁定流程**還原為 4 步：暫時公開/關審核 → 後台新增綁定 → 提供社群網址(+密碼)讓系統把「整單小幫手🤖」加入 → 群名貼驗證碼證明管理權限 → 開通後改回設定。
2. **整單小幫手帳號性質**：判斷為**一般 LINE 個人帳號（非官方 @ 帳號）**，信心中高。關鍵依據＝LINE 官方帳號無法加入 OpenChat，飛比既然「加入社群當成員」就只能用一般帳號 → 這正是整套繞路流程的根因。
3. **抓單來源＝記事本（Note）下方留言區**，非聊天室即時訊息。主流程為團主後台**批次一鍵匯入**；新版 @標註團員+1 搭飛比 APP 可做到秒級即時 + 一對一通知。
4. **身分識別**靠社群暱稱 + 選用的飛比 APP 報到碼綁定。
5. **多社群綁定**：免費版 1 個，標準版以上無限；社群人數上限飛比文件未提。

### 決策
- Repo 設為 **private**（競爭情報，且涉及對競品自動化手法的拆解）。
- 主交付物放 README.md；本檔記錄脈絡。

---

## 2026-08 — 新增 ARCHITECTURE.md（自建整單系統架構評估）

### 觸發
- 用戶要評估「若要做到跟飛比一樣：大社群 +1/+N 自動判讀誰要什麼商品、抓進系統」需要哪些程式架構。

### 核心判斷（決策脈絡）
- **難點不在解析，在訊息取得**：LINE 對社群(OpenChat)/記事本(Note) 無官方 API，官方帳號不能進 OpenChat。
- 三條 Ingestion 路線：
  - A 官方帳號+群組(Messaging API webhook)：合法穩，但上限 500、只吃聊天室不吃 Note。
  - B 一般帳號成員機器人(飛比做法)：能上 5000 人社群 + 讀 Note，但違反條款、封號風險高，主成本在養號/反封鎖而非解析。
  - C 半自動貼上：低風險，當 MVP/備援。
- 解析管線(規則+LLM 兜底+人工複核佇列)、身分對應(社群 uid + 報到碼綁定)、整單/改單、DB schema、通知，均已在 ARCHITECTURE.md 攤開。
- **建議路徑**：C/A 先變現解析與整單價值 → 再評估要不要把 B 當隔離的高風險模組立項。

### 產出
- ARCHITECTURE.md（架構圖、模組拆解、技術棧、風險成本表、MVP 演進路徑）。

---

## 2026-08-16 — 專案歸檔擴充（市場調查＋法律合規＋AI 開發流程＋改為專案總覽）

### 觸發
用戶把此 repo 定位為秘密研究專案「LINE+1技術架構研究+MVP試做確認AI開發流程」的正式歸檔，要求把歷史研究、對話重點、MCP 動用項目、Figma 相關資料都納入 GitHub（維持 private）。

### 產出（本次新增/重整）
- `README.md` 改為**專案總覽 + 文件索引 + 一頁摘要**（原競品拆解內容移至 `COMPETITOR-TEARDOWN.md`；`ARCHITECTURE.md` 改名 `SELF-BUILD-ARCHITECTURE.md`）。
- 新增 `MARKET-RESEARCH.md`：台灣 LINE+1 系統群組 vs 社群對照（9+ 家）、飛比/良吉/Buy+1/愛+1 證據 URL、待驗證優先序。
- 新增 `LEGAL-COMPLIANCE-TW.md`：刑法妨害電腦使用罪（§358/§359/§362）、**Lawsnote 七法案 2025 一審**（系統化爬蟲擷取公開資料仍構成 §359，判 4 年/2 年、賠 1.05 億）、個資法、洗錢防制法 §15-2 養號、ToS 性質、風險分級表。
- 新增 `AI-DEV-WORKFLOW.md`：本研究動用的 MCP servers（Figma MCP 等）、多代理並行研究法、以及 **Figma MCP × OP 旗艦實戰樣本**（索引 `figma-mcp-op` repo，不重複內容）。

### 對話重點（決策脈絡摘要）
- 市場結論：能做「社群+1」的極少；飛比（群組+社群都收）用 selfbot、良吉明文只做群組。
- 技術解構：OpenChat 內部＝`Square`，官方無 API、官方 bot 進不去；飛比＝一般帳號當匿名成員 selfbot 讀記事本 +1。
- 用戶曾想「大量虛擬門號養號測飛比」→ 已勸阻（門號農場 + 養號的洗防法/封號風險），並確認測試只需個位數真實帳號。
- 法律：手法 A（selfbot）最高刑事風險，「內部不公開」不改變風險（刑責綁在未授權存取動作本身）。
- MVP 決策：只做合法高價值部分（解析引擎 + 官方群組/半自動 ingestion），selfbot/養號不做，當另案法遵決策。

### Figma / MCP 資料的處理方式
- Figma 實戰內容量大且已有自己的 repo（`figma-mcp-op`），本專案採**索引引用**而非複製，避免維護分叉；若日後要單一自足歸檔可再議。

## 待辦 / 後續可深化
- [ ] 確認「整單小幫手🤖」實際 @ID / 是否需先加好友（教學未載，需實測或客服詢問）。
- [ ] 釐清成單後結帳是私訊連結還是外部結帳頁（教學只到「一鍵結單+付款對帳+APP通知」）。
- [ ] 評估「一般帳號當機器人潛入 OpenChat」的 LINE 條款/封號風險，供自建取捨。
- [ ] 補查飛比 APP 報到碼與買家身分對應的技術細節（p=3652 只講排錯）。
