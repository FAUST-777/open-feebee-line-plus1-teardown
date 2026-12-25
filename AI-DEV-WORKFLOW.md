# AI 開發流程紀錄（確認 Claude Code + MCP 的研發效率）

> 本專案的第二個目的：作為「用 Claude Code + MCP 做 AI 輔助研發」的內部評估樣本，給 CEO 判斷值不值得推廣。本文記錄本階段實際動用的 AI 工具、方法與可觀察的產出速度。

## 一、動用的 MCP servers / 工具

| 類別 | 項目 | 用途 |
|---|---|---|
| MCP server | **Figma MCP**（官方）| 讀寫 Figma 檔案：擷取正式站頁面成設計稿、程式化改稿、補 icon、修擷取瑕疵 |
| MCP server | Pencil、Vercel（已連但本階段未主用）| 備用 |
| 內建能力 | **子代理並行研究**（Agent/subagent）| 一次派多個代理平行做網路調查（市場全掃、法律爬梳、競品拆解），各自 WebSearch + WebFetch 後回報 |
| 內建能力 | WebSearch / WebFetch | 網路研究、逐條抄錄原文佐證 |
| 內建能力 | Bash / Git / 檔案工具 | 自動化腳本、repo 版控、Google Apps Script 產出 |
| 記憶 | 專案記憶（persistent memory）| 跨對話保存專案脈絡、踩坑、決策 |

## 二、本研究的 AI 工作法

1. **多代理並行**：LINE+1 市調一次派 3 個代理（菲比/飛比、良吉數位、市場全掃）；競品拆解派 2 個（綁定機制、技術原理）；法律 1 個。並行縮短總時程，各代理回報都要求「附原文引文 + URL、查不到誠實標明、不虛構判決字號」。
2. **逐條佐證**：每個結論綁定可驗證來源，避免 AI 幻覺；法律部分明確標「推論/無明確判決」。
3. **人在迴路**：關鍵決策（要不要建 repo、要不要養號、法律風險取捨）由人拍板，AI 提供分析與選項、不替代決策。

## 三、旗艦實戰樣本：Figma MCP × OP（另 repo）

本階段最能展示 AI 輔助研發速度的實戰，是用 **Figma MCP** 對 OP 後台做的一連串設計工作——**完整紀錄在另一個 repo，本專案僅索引、不重複內容**：

- **Repo**：`FAUST-777/figma-mcp-op`（private）｜本機 `~/figma-mcp-op`
- **Figma 檔案**：OP-Dev「老地方」`YOUR_FIGMA_FILE_KEY`
- **做了什麼**（節錄，細節見該 repo 的 HISTORY.md）：
  - FBB-11100「自訂會員名稱」需求：會員編輯/訂單管理/電子發票/訂單編輯/會員列表五個頁面的現況擷取 + 多版改版稿（米黃標籤→藍底統一→混合樣態→hover 提示→欄位併入…多輪迭代）
  - 全站擷取管線（Playwright + Figma html-to-design）把正式站頁面變成可編輯設計稿
  - 系統性修復擷取瑕疵：空下拉補值、FontAwesome 豆腐字、Dropdown 殘留 IMAGE fill 馬賽克、彩色按鈕文字被推出、icon 按鈕重繪、側欄 icon 全站補齊（581 顆）等
  - 每個踩坑都沉澱進 `op-style` skill（19 條操作守則），下次自動避開

> 這個樣本的價值：一個人用 Claude Code + Figma MCP，在數次對話內完成過去需要設計 + 前端多人多天的擷取、改稿、批次修復與規範沉澱。CEO 評估「AI 開發流程」時，這是最具體的產出證據。

## 四、MVP 試做（本專案的下一步）

LINE+1 整單 MVP 只做**合法且高價值**的部分，作為 Claude Code 生產力的第二個樣本：
- 整單解析引擎（+1/+N/取消/多品項/全形半形/中文數字，規則 + LLM 兜底 + 人工複核佇列）
- 訂單聚合/改單、PostgreSQL schema、後台複核 UI、結帳對帳
- 可插拔 Ingestion Adapter（先接合法來源：官方 Messaging API 群組 webhook、半自動匯入）
- **不做**：社群 selfbot 本體、養號/反封鎖層（法律高風險，見 LEGAL-COMPLIANCE-TW.md；屬另案生意/法遵決策，非工程題）

技術棧對齊現有：Python（ingestion/解析 worker）、PostgreSQL、PHP/Node 後端、JS 後台、官方 `line-bot-sdk`。
