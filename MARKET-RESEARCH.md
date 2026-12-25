# 台灣 LINE +1 整單系統市場調查

> 研究日期：2026-08。核心判準：每家支援的是 **LINE 群組**（一般群組，上限約 500 人，官方 bot 可加入）還是 **LINE 社群 / OpenChat**（無明顯上限、平台上限 5000 人，官方 Messaging API bot 傳統上不能加入）。
> 每項結論附證據 URL，供自行驗證。

## 技術鐵律（決定一切）

LINE 官方 Messaging API 的 bot **無法加入 LINE 社群（OpenChat）**——CYBERBIZ 官方文件明言：「由於 LINE 社群具備匿名性，LINE 官方 API 限制了機器人在該環境下的部分功能與資訊讀取，因此無法使用。」因此市面上「聊天室內偵測 +1」幾乎全部只做群組；聲稱支援社群者多半走「貼團購連結／記事本」間接方式，或用非官方手段（selfbot）。
- 佐證：https://help.cyberbiz.io/ec/integrations/line/group-buy/line-group-buy-shopping
- 開發者實測（同一 bot 進群組正常、進社群失敗）：https://www.threads.com/@thelin_2025/post/DPgtpOhj_4y/

## 對照表

| 系統 | 群組+1 | 社群+1 | 關鍵證據 | 收費 |
|---|---|---|---|---|
| **飛比+1**（feebee，第一網站）| ✅ | **✅ 明確支援** | 官網「支援 LINE 社群或群組」＋社群專屬審核設定教學 | 免費版綁1個；$799–999/月 |
| **良吉數位**（gentlerdigit）| ✅ | ❌ **明文排除** | 簡報頁：「注意是 LINE 群組（非社群／OpenChat）」 | $15,000/年 |
| **Buy+1**（社群賣家系統）| ✅ | ⚠️ 官網明列「無限制LINE社群數」，**實作待驗證** | 官網方案頁 | $1,449/月（年繳） |
| **愛+1**（沃司科技 Vossic）| ✅ | ⚠️ 僅見搜尋摘要、官網無原句，**待驗證** | — | $1,140–1,440/月 |
| **OP**（自家）| ✅（群組 bot 商品關鍵字+1）| 連結式（團購網址，匿名社群可用，非聊天室喊單）| — | — |
| Showmore 團購小幫手 | ✅ | 未提 | bot 加入群組、+1 轉私訊結帳 | — |
| 樂樂BUY | ✅ | 未提 | 樂樂喵小幫手2 bot（@918ugvop）加入群組 | 有免費版；約 $790/月 |
| 剁手手 DOSOSO | ✅ | 未提 | 「社群貼文留言 AI 全自動 +1」 | $1,280–7,000/月 |
| 小秘 LINE+1（富群資訊）| ✅（未明確區分）| 待驗證 | 文案僅「群組購物」 | 推廣期免費 |
| CYBERBIZ LINE團購 | ✅ | ❌ 官方文件明言不可 | 「僅限 LINE 群組或多人聊天室」 | 開店平台附屬 |
| LINE 官方「開店幫手×社群」 | — | ✅（原生，非+1）| 社群聊天室右上「購物袋」入口 | LINE 官方 |

## 你問的兩家

### 飛比+1 → 群組 ＋ 社群都支援
- 官網首頁：「支援 LINE 社群 或 群組整單數量無限制」；免費版「支援1個 LINE 社群 或 群組整單」
- 部落格：「飛比+1 支援 FB 社團與 LINE 群組、LINE 社群同時收單」
- **社群＝OpenChat 的證據**：有專門「如何變更 LINE 社群的審核設定」教學，操作是「『：』>『詳細設定』→『管理社群』>『公開範圍設定』→『向所有人公開』」——「管理社群／公開範圍設定」是 OpenChat 專屬管理介面，一般群組沒有。
- 機制詳見 [COMPETITOR-TEARDOWN.md](COMPETITOR-TEARDOWN.md)。
- URL：官網 https://one.feebee.com.tw/ ｜社群審核教學 https://oneblog.feebee.com.tw/?p=1876 ｜綁定 https://oneblog.feebee.com.tw/?p=5631 ｜教學目錄 https://oneblog.feebee.com.tw/?page_id=1274

### 良吉數位 → 只支援群組（官方明文排除社群）
- 說明會簡報頁逐字：「把官方帳號拉進群組」「**注意是 LINE 群組（非社群／OpenChat）。**」
- 產品主頁全頁「社群」「OpenChat」各出現 0 次，用詞一律「群組」。
- 技術路線＝LINE 官方帳號（Messaging API bot）拉進群組，故天然受 500 人上限。
- URL：**關鍵證據頁** https://plus1.gentlerdigit.com/deck ｜產品頁 https://www.gentlerdigit.com/LINE-plus-1 ｜系統站＋定價 https://plus1.gentlerdigit.com/

## 待驗證優先序

1. **Buy+1** 實測（唯一官網直列「LINE社群數無限制」）——驗證是真能在社群聊天室抓 +1，還是連結式下單。https://buyplus1.com.tw/web/
2. **飛比+1** 免費版實測——確認「整單小幫手」進社群後的實際行為、抓單即時性、穩定度。
3. **愛+1** 官網求證社群支援真偽。https://www.iplusonego.com/

## 查無實據（勿引用）
快點+1、Chachago、跟賣+1、GoodDeal、媽咪+1、下單+1——多輪搜尋無對應的 +1 訂單系統產品。

## 主要來源
各家官網（上表 URL）；比較文 https://www.jefec.com/團購系統/ 、 https://www.meepshop.com/blog/2022/08/05/fb-orders-system/ 、 https://abusensei.com/團媽系統推薦/
