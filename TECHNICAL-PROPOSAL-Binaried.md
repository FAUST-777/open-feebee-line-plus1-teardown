# LINE+1 — Project Understanding and Technical Proposal

> Source: Binaried (partner engineering) — coordinated by Ashwini Kumar. Received 2026-08-25.
> Working proposal for discussion with 母公司 and OP. Archived here verbatim for the record.
> Note: this proposal's stance (validate official bot first; no presumed crawler; no production crawler without legal/policy/privacy review; do not bypass platform controls) aligns with our own [LEGAL-COMPLIANCE-TW.md](LEGAL-COMPLIANCE-TW.md) findings.

---

## 1. Executive summary

LINE+1 aims to convert "+1" purchase responses inside a LINE Community into structured orders that OP can process and fulfill.

We propose a standalone service in a new GitHub repository. It will capture relevant LINE activity, interpret "+1" responses, store source events and normalized orders in its own database, and integrate orders into OP through a small, versioned REST contract.

The main uncertainty is whether LINE provides an officially supported way to receive the required events from LINE Community/OpenChat, as distinct from an ordinary LINE group chat. The recommended first move is therefore to validate the official bot path in the client's exact environment while agreeing on one minimal OP order payload. A non-official crawler should not be presumed to be the production answer.

## 2. Facts, confirmed direction, and proposals

**Facts from the original BusinessModel document**
- The opportunity is group-buying automation in LINE Communities, not ordinary LINE Groups.
- Community scale and management features make this use case attractive.
- Most reviewed "+1" products appeared to serve ordinary Groups. Feebee+1 and i+1 (愛+1) were identified as Community-oriented references.
- The intended workflow is to observe member activity, interpret "+1" order actions, and map them into Merchant → Group → Member → Order.
- The document indicated that an official interface for this Community use case might not be available and proposed studying how existing products operate through a LINE user account.
- It left open whether the capability should be built inside OP or separately.

**Project direction**
- LINE+1 will be a standalone system in a new GitHub repository, not code added directly to OP.
- It will detect and interpret relevant "+1" activity and use its own database.
- Its order data will be integrated into OP for processing and fulfillment.

## 3. Does LINE provide an API or bot mechanism?

**What is officially supported**
LINE provides a Messaging API for LINE Official Account bots. In ordinary group chats, an Official Account can be invited after "Allow bot to join group chats" is enabled. LINE then sends message events to a registered webhook. Events may contain group ID, user ID, message ID, type, timestamp, and text. LINE also exposes group summary and member endpoints. Only one Official Account may be present in a group chat at a time.

Webhook receivers must verify LINE's request signature, and LINE recommends asynchronous processing. Supported events in applicable group contexts include message, edit, unsend, join, leave, member-join, and member-leave. Some member-list capabilities require a verified or premium Official Account.

**Critical distinction: Group chat versus Community/OpenChat**
The published Messaging API material reviewed here explicitly describes group chats and multi-person chats. It does not establish that an Official Account bot can join LINE OpenChat/Community and receive equivalent events. OpenChat has built-in administrative bot functions, including keyword auto-response, but these are not documented as an external order-capture API.

Therefore the official bot is the preferred path if it works in the client's exact Community environment, but it must be tested rather than assumed.

**Position on a crawler or user-account bot**
If the official API cannot access Community/OpenChat events, automation through a normal LINE user account or client UI would require a separate feasibility investigation. This is unconfirmed because it may depend on non-public interfaces or UI automation and may introduce:
- LINE terms/policy and account-suspension risk;
- breakage after client or protocol changes;
- login, session-expiry, challenge, and recovery problems;
- incomplete access to history, Notes, edits, deletes, or member identity;
- credential, privacy, and personal-data obligations;
- substantial monitoring and maintenance costs.

No production crawler should be approved until Binaried and 母公司 document the method, complete legal/policy and privacy review, define account ownership, and explicitly accept the operating risk. Reverse-engineering or bypassing platform controls is not assumed or authorized here.

## 4. Recommended technical approach

**Phase A — official API proof of concept**
Build a small webhook receiver using a LINE Official Account and test it in the exact room type used by 母公司. It should answer only:
- Can the Official Account join the target Community/OpenChat?
- Does LINE send a webhook when a member posts +1?
- Are stable community/room, member, message, timestamp, and text identifiers present?
- Can a reply be related to the relevant sales post or Note?
- Are edits, unsends, duplicates, and reconnection observable?

If yes, use the official mechanism and do not build a crawler.

**Phase B — fallback decision**
If the official mechanism fails, stop and estimate a non-official component effort.

**Phase C — minimal order pipeline**
```
LINE Community event
        |
        v
LINE adapter (official webhook preferred)
        |
        v
Raw-event inbox + deduplication
        |
        v
Deterministic +1 rules and context mapping
        |
        v
Normalized order in LINE+1 database
        |
        v
OP integration API
        |
        v
OP processing and fulfillment
```

**Minimal components**
- LINE adapter: receives accepted LINE events and creates a common internal event.
- Event inbox: stores the original event and unique source identity before processing.
- Order interpreter: applies explicit rules such as +1, +2, and cancellation. The MVP should be deterministic, not AI-based.
- Mapping store: maps LINE Community, sale post, member, and product references to OP identifiers.
- Order service: creates or amends normalized orders with an audit trail.
- OP connector: sends orders using the agreed REST contract and safely retries.
- Operational diagnostics: exposes unmatched events and failed deliveries. A full admin portal is not needed initially.

**Storage and system-of-record boundary**
- LINE+1 owns raw LINE events, visible LINE references, mapping records, interpreted order intents, delivery attempts, acknowledgements, and exceptions.
- OP owns merchant/product master data and the accepted operational order, including inventory, payment, fulfillment, shipment, and customer-service workflows.
- Proposed rule: LINE+1 is authoritative for what it observed and interpreted; OP becomes authoritative for the accepted operational order and fulfillment state.

## 5. How should we divide the work?

**Binaried** — the standalone LINE+1 service:
- prove LINE Community access through the official API;
- implement the official adapter or, only after separate approval, a crawler adapter;
- secure credentials and verify webhook signatures;
- persist and deduplicate source events;
- implement initial "+1" rules and LINE-side mappings;
- maintain the LINE+1 database and audit trail;
- implement the OP connector;
- supply API documentation, sample payloads, test fixtures, and diagnostics;
- monitor acquisition and delivery failures.

Ashwini coordinates decisions, risks, the API agreement, and delivery across Binaried, 母公司, and OP.

**OP engineers** — the OP-side contract and ingestion:
- define the minimum fields required for a valid order;
- define merchant, campaign/group, customer/member, product/variant, price, and quantity identifiers;
- provide a sandbox, credentials, and representative test data;
- expose or approve the order-ingestion endpoint;
- enforce idempotency so retries cannot create duplicate orders;
- return clear acceptance, rejection, and field-validation responses;
- provide lookup/validation endpoints or an export for required master-data mappings;
- support joint integration testing and reconciliation.

**母公司 product/operations** — provide the exact Community workflow, representative valid/invalid order examples, fulfillment data requirements, and a test Community/account. Must decide whether a non-official acquisition risk is acceptable if the official API cannot support the use case.

**Joint decisions** — one end-to-end example, identifier ownership, duplicate/edit/cancellation behavior, acceptance tests, data retention, and production support ownership.

## 6. Development of crawler/bot functionality

**Preferred: official LINE bot**
- Create a development LINE Official Account and Messaging API channel.
- Register a secure HTTPS webhook.
- Verify every webhook signature.
- Persist the source event ID and deduplicate before order creation.
- Acknowledge quickly and process asynchronously.
- Parse only agreed patterns such as +1, +2, and one cancellation command.
- Resolve the sale through an agreed reply/quote relationship or unique campaign keyword.
- Send ambiguous events to an exception queue rather than guessing.
- Define how edit and unsend events affect an order.
- Monitor webhook, mapping, interpretation, and delivery failures.

**If a crawler is required**
The first crawler deliverable should be a disposable technical spike, not production code. It should prove login/session viability with a dedicated client-owned test account; access to required messages and Notes; stable extraction of source event, member, room, time, content, and reply context; recovery after expiry/challenge/reconnect; and detection of edits, deletions, gaps, and duplicates.

The spike must not use real customer data or bypass security controls. Production design follows only after a formal go/no-go review.

---

## 我方註記（對照本 repo 既有研究）

- **與我方研究一致**：本提案「官方優先、crawler 不預設、未經法遵審查不上 production、不繞過平台控制」的立場，與 [LEGAL-COMPLIANCE-TW.md](LEGAL-COMPLIANCE-TW.md)（手法A selfbot = 最高刑事風險、Lawsnote 判例）及 [SELF-BUILD-ARCHITECTURE.md](SELF-BUILD-ARCHITECTURE.md)（三路線 A/B/C）結論相同。
- **與飛比拆解的交叉點**：Phase A 要驗證的正是我方 [COMPETITOR-TEARDOWN.md](COMPETITOR-TEARDOWN.md) 標記的核心未知——官方 bot 到底能不能進 OpenChat（我方研究：CYBERBIZ 官方文件＋開發者實測皆指向「不能」，故飛比走 selfbot）。Binaried 建議先在 母公司 的實際 Community 環境親自測一次，是對的做法。
- **MVP 解析採 deterministic（非 AI）**：與我方 [SELF-BUILD-ARCHITECTURE.md](SELF-BUILD-ARCHITECTURE.md) 的「規則吃 80%＋LLM 兜底 20%」一致（Binaried 更保守，MVP 先純規則）。
- **待我方補充給對方的**：Phase A 若證實官方 bot 進不了 OpenChat（我方研究強烈預期如此），對方的 Phase B「估非官方元件工時」前，應先看我方 LEGAL-COMPLIANCE-TW.md 的台灣刑事風險，這是 go/no-go 的關鍵輸入。
