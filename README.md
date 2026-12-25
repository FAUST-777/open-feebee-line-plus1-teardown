# LINE+1 技術架構研究 + MVP 試做（確認 AI 開發流程）

> **PRIVATE — 內部秘密研究與研發，不對外公開。**
> 目的：(1) 研究市面 LINE +1 社群整單系統（尤其飛比+1）的技術手段；(2) 評估 OP／直播帶貨自建「社群 +1 整單」的架構、合規與風險；(3) 以此專案作為「用 Claude Code + MCP 做 AI 輔助研發有多快」的內部評估樣本，供 CEO 決策。
>
> 研究期間：2026-08　｜　研究方法：多代理並行網路研究（逐條抄錄原文佐證 + 附 URL）、技術原理推演、台灣法律爬梳。
> 免責：本 repo 內法律相關內容為研究整理，非正式法律意見；落地前須經執業律師就具體做法評估。

---

## 文件索引

| 文件 | 內容 |
|---|---|
| [COMPETITOR-TEARDOWN.md](COMPETITOR-TEARDOWN.md) | **飛比+1 競品技術拆解**：綁定/驗證流程逐步還原、「整單小幫手🤖」帳號性質判斷、抓單來源（記事本 Note）、身分識別、結帳路徑、多社群綁定（每項附教學原文 + URL） |
| [MARKET-RESEARCH.md](MARKET-RESEARCH.md) | **市場全掃**：台灣 LINE+1 整單系統對照（群組 vs 社群 OpenChat 支援）、飛比+1／良吉數位／Buy+1／愛+1 等 9+ 家、每家證據 URL |
| [SELF-BUILD-ARCHITECTURE.md](SELF-BUILD-ARCHITECTURE.md) | **自建架構評估**：三條訊息取得路線（A 官方群組／B selfbot／C 半自動）、整單解析管線、身分對應、DB schema、風險成本、MVP 演進路徑 |
| [LEGAL-COMPLIANCE-TW.md](LEGAL-COMPLIANCE-TW.md) | **台灣法律合規**：刑法妨害電腦使用罪（§358/§359/§362）、Lawsnote 判例、個資法、洗錢防制法養號、ToS 性質、風險分級表 |
| [AI-DEV-WORKFLOW.md](AI-DEV-WORKFLOW.md) | **AI 開發流程紀錄**：本研究動用的 MCP servers、子代理研究法、以及 Figma MCP 在 OP 的實戰成果（「確認 AI 開發流程」的評估素材） |
| [TECHNICAL-PROPOSAL-Binaried.md](TECHNICAL-PROPOSAL-Binaried.md) | **Binaried（Ashwini）技術提案**：與 母公司/OP 討論用；官方 bot 優先 PoC（Phase A）→ 非官方 fallback 決策（Phase B）→ 最小訂單管線（Phase C）；分工、system-of-record 邊界、crawler 治理原則 |
| [tooling/weekly-report-bilingual-sync.gs](tooling/weekly-report-bilingual-sync.gs) | 每週一 09:00 私人原稿→雙語（中+英）逐分頁同步到公司 Doc 的 Apps Script（CEO 匯報用） |
| [HISTORY.md](HISTORY.md) | 研究歷程、決策脈絡、對話重點、待辦 |

---

## 一頁摘要（給快速決策）

**技術核心一句話**：LINE 社群（OpenChat）內部代號 `Square`，官方沒開放 API、官方帳號（Messaging API bot）也進不了；飛比最可能是**派一支一般 LINE 帳號（「整單小幫手🤖」）以匿名成員身分潛入社群，用逆向的 Square 協定即時讀記事本 `+1` 留言**，再靠「飛比 APP 報到」把匿名暱稱接回真實客戶。

**市場結論**：能做「社群 +1」的極少——飛比+1（群組＋社群都收）、Buy+1（官網宣稱、待驗證）；良吉數位官方**明文排除社群**；多數系統只做群組（受官方 bot 500 人上限）。

**合規結論（重要）**：自建若照抄飛比的 selfbot 手法＝**最高風險**。踩刑法 §358/§359/§362 + 違反 LINE 條款；**Lawsnote 七法案（2025 一審）**已示範「系統化/大規模/商業目的的自動化擷取」即使抓公開資料也可構成 §359（判 4 年/2 年、賠 1.05 億）。「內部不公開」不改變風險——刑責綁在「未授權存取 LINE 伺服器」的動作本身。大量虛擬門號養號另踩洗錢防制法 §15-2。

**建議路徑**：先做 **C（半自動匯入）+ A（官方帳號＋群組 webhook，完全合規）** 把整單解析與對帳價值做出來、可 demo 可收費；**B（社群 selfbot）當隔離的高風險模組另案評估**，那是生意/法律決策，不是工程題。

**MVP 範圍（AI 輔助研發樣本）**：整單解析引擎（+1/+N/取消/多品項/全形半形/中文數字，規則 + LLM 兜底 + 人工複核佇列）＋訂單聚合/改單/PostgreSQL schema/後台複核/對帳＋可插拔 Ingestion Adapter（先接合法來源）。這塊 100% 合法，也是最能展示 Claude Code 生產力之處。
