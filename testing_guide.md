# CargoSetu — Complete Testing & Postman Guide

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Start Infrastructure (Docker)](#2-start-infrastructure-docker)
3. [Configure & Start the Application](#3-configure--start-the-application)
4. [Verify Application is Running](#4-verify-application-is-running)
5. [Postman Setup](#5-postman-setup)
6. [Step-by-Step API Testing](#6-step-by-step-api-testing)
   - Step 1: Register an Exporter
   - Step 2: Register a Consignee
   - Step 3: Create a Shipment
   - Step 4: AI Classification
   - Step 5: Compliance Checks
   - Step 6: Declare Dangerous Goods
   - Step 7: DG Risk Assessment (AI)
   - Step 8: Fire Milestone Events
   - Step 9: Check Persona Notifications
   - Step 10: Verify Ledger Integrity
7. [Swagger UI — Quick Alternative](#7-swagger-ui--quick-alternative)
8. [Testing Edge Cases & Error Scenarios](#8-testing-edge-cases--error-scenarios)
9. [Kafka Verification](#9-kafka-verification)
10. [Ledger Tamper-Detection Demo](#10-ledger-tamper-detection-demo)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. Prerequisites

Make sure you have these installed:

| Tool | Version | Check Command |
|------|---------|---------------|
| Java JDK | 21+ | `java -version` |
| Maven | 3.9+ | `mvn -version` |
| Docker Desktop | Latest | `docker --version` |
| Postman | Latest | (GUI app) |

> [!IMPORTANT]
> You also need an **OpenAI-compatible API key** (OpenAI, OpenRouter, etc.) configured in `application-dev.properties` for the AI endpoints (Steps 4, 5's SCOMET check, and 7). The non-AI endpoints (Steps 1–3, 6, 8–10) work without it.

---

## 2. Start Infrastructure (Docker)

Open a terminal in the project root and start all services:

```bash
docker-compose up -d
```

This starts **3 containers**:
- `dev_postgres` — PostgreSQL 16 with pgvector (port `5432`)
- `dev_redis` — Redis 7 (port `6379`)
- `dev_kafka` — Apache Kafka in KRaft mode (port `9092`)

**Verify all containers are running:**

```bash
docker ps
```

You should see all 3 containers with status `Up`:

```
CONTAINER ID   IMAGE                    STATUS    PORTS
xxxxxxxxxxxx   pgvector/pgvector:pg16   Up        0.0.0.0:5432->5432/tcp
xxxxxxxxxxxx   redis:7.2-alpine         Up        0.0.0.0:6379->6379/tcp
xxxxxxxxxxxx   apache/kafka:latest      Up        0.0.0.0:9092->9092/tcp
```

> [!WARNING]
> If any container fails to start, check if the ports (5432, 6379, 9092) are already in use by another process. Use `docker logs <container_name>` to debug.

---

## 3. Configure & Start the Application

### 3.1 Add your AI API key

Open [application-dev.properties](file:///d:/MegaProjects/CargoSetu/src/main/resources/application-dev.properties) and add your OpenAI/OpenRouter configuration. For example, with OpenRouter:

```properties
# =========================
# Spring AI (OpenRouter example)
# =========================
spring.ai.openai.api-key=sk-or-v1-your-key-here
spring.ai.openai.base-url=https://openrouter.ai/api/v1
spring.ai.openai.chat.options.model=google/gemini-2.5-flash
```

Or with direct OpenAI:

```properties
spring.ai.openai.api-key=sk-your-key-here
spring.ai.openai.chat.options.model=gpt-4o-mini
```

### 3.2 Start the Spring Boot app

```bash
mvn spring-boot:run
```

**What to expect in the console:**
1. Flyway runs 4 migrations (V1 through V4) — you'll see `Successfully applied 4 migration(s)`
2. Hibernate validates the schema
3. Kafka topic `cargo.milestone.events` gets created
4. App starts on port 8080: `Started CargoSetuApplication in X.XXX seconds`

> [!CAUTION]
> If you see `Flyway migration failed` — your database might have stale schema from a previous run. Drop the database and recreate:
> ```bash
> docker exec -it dev_postgres psql -U postgres -c "DROP DATABASE app_db; CREATE DATABASE app_db;"
> ```
> Then restart the app.

---

## 4. Verify Application is Running

Hit this URL in your browser:

```
http://localhost:8080/swagger-ui/index.html
```

You should see the **Swagger UI** with all your API groups listed:
- Exporters
- Consignees
- Shipments
- Classification
- Compliance
- Dangerous Goods
- DG Risk Scoring
- Milestones
- Notifications
- Ledger

If you see this page, the app is running correctly. ✅

---

## 5. Postman Setup

### Create a new Postman Collection

Name it **CargoSetu E2E Test**.

### Set up Collection Variables

Go to your collection → Variables tab and add:

| Variable | Initial Value | Description |
|----------|---------------|-------------|
| `baseUrl` | `http://localhost:8080` | API base URL |
| `exporterId` | *(leave empty)* | Set after Step 1 |
| `consigneeId` | *(leave empty)* | Set after Step 2 |
| `shipmentId` | *(leave empty)* | Set after Step 3 |

### Headers for All Requests

Set this as a collection-level header:
```
Content-Type: application/json
```

---

## 6. Step-by-Step API Testing

### 🟢 Step 1: Register an Exporter

**Request:**
```
POST {{baseUrl}}/api/exporters
```

**Body (raw JSON):**
```json
{
  "companyName": "Tata Chemicals Ltd",
  "iecCode": "IEC0588012345",
  "gstin": "27AABCT1234F1ZP",
  "address": "Bombay House, 24 Homi Mody Street, Mumbai 400001",
  "contactEmail": "exports@tatachemicals.com",
  "contactPhone": "+91-22-66658282"
}
```

**Expected Response:** `201 Created`
```json
{
  "id": "a1b2c3d4-...",          ← COPY THIS as exporterId
  "companyName": "Tata Chemicals Ltd",
  "iecCode": "IEC0588012345",
  "gstin": "27AABCT1234F1ZP",
  "address": "Bombay House, 24 Homi Mody Street, Mumbai 400001",
  "contactEmail": "exports@tatachemicals.com",
  "contactPhone": "+91-22-66658282"
}
```

**✅ Verify:** Save the `id` value as your `exporterId` variable.

**🔍 Quick check:** `GET {{baseUrl}}/api/exporters` should return a list with your exporter.

---

### 🟢 Step 2: Register a Consignee

**Request:**
```
POST {{baseUrl}}/api/consignees
```

**Body (raw JSON):**
```json
{
  "companyName": "BASF SE",
  "country": "Germany",
  "address": "Carl-Bosch-Strasse 38, 67056 Ludwigshafen",
  "contactEmail": "procurement@basf.com",
  "contactPhone": "+49-621-60-0"
}
```

**Expected Response:** `201 Created`
```json
{
  "id": "e5f6g7h8-...",          ← COPY THIS as consigneeId
  "companyName": "BASF SE",
  "country": "Germany",
  ...
}
```

**✅ Verify:** Save the `id` value as your `consigneeId` variable.

---

### 🟢 Step 3: Create a Shipment

**Request:**
```
POST {{baseUrl}}/api/shipments
```

**Body (raw JSON):** *(use the IDs from Steps 1 & 2)*
```json
{
  "exporterId": "{{exporterId}}",
  "consigneeId": "{{consigneeId}}",
  "productDescription": "Soda Ash (Sodium Carbonate, anhydrous, industrial grade, 50kg bags)",
  "declaredValue": 285000.00,
  "currency": "INR",
  "originAirportCode": "BOM",
  "destinationAirportCode": "FRA"
}
```

**Expected Response:** `201 Created`
```json
{
  "id": "s1h2i3p4-...",          ← COPY THIS as shipmentId
  "shipmentReference": "SC-2026-000001",
  "exporterName": "Tata Chemicals Ltd",
  "consigneeName": "BASF SE",
  "productDescription": "Soda Ash (Sodium Carbonate, anhydrous, industrial grade, 50kg bags)",
  "declaredValue": 285000.00,
  "currency": "INR",
  "originAirportCode": "BOM",
  "destinationAirportCode": "FRA",
  "status": "DRAFT",
  "createdAt": "2026-07-09T...",
  "updatedAt": "2026-07-09T..."
}
```

**✅ Verify:**
- Status should be `DRAFT`
- `shipmentReference` follows format `SC-2026-XXXXXX`
- `exporterName` and `consigneeName` should show the company names (not IDs)

---

### 🤖 Step 4: AI Classification (Requires AI Key)

> [!NOTE]
> This step calls the AI model. If you haven't configured `spring.ai.openai.*` yet, **skip to Step 6** — the non-AI steps still work independently.

**Request:**
```
POST {{baseUrl}}/api/shipments/{{shipmentId}}/classification
```

**Body:** *(none — empty body)*

**Expected Response:** `200 OK`
```json
{
  "id": "...",
  "itcHsCode": "28362000",
  "scheduleDescription": "Sodium carbonate (soda ash)",
  "confidenceScore": 0.92,
  "reasoning": "Product matches ITC-HS Chapter 28, heading 2836...",
  "requiresLicense": false,
  "licenseCategory": "Free",
  "classifiedAt": "2026-07-09T..."
}
```

**✅ Verify:**
- `confidenceScore` should be between 0.0 and 1.0
- `itcHsCode` should be an 8-digit string
- Check shipment status changed: `GET {{baseUrl}}/api/shipments/{{shipmentId}}`
  - Status should now be `CLASSIFIED`

> [!TIP]
> If the AI response is unparseable, you'll get a `500` with message "AI classifier returned an unparseable response". This usually means the model wrapped JSON in markdown fences despite instructions. Try a different model or re-run.

---

### 🤖 Step 5: Compliance Checks (Partially AI-Powered)

> [!NOTE]
> This step requires Step 4 to have completed first (the shipment must be `CLASSIFIED`). The DGFT license and sanctions checks are rule-based (no AI), but the SCOMET check uses AI.

**Request:**
```
POST {{baseUrl}}/api/shipments/{{shipmentId}}/compliance-checks
```

**Body:** *(none)*

**Expected Response:** `200 OK`
```json
[
  {
    "id": "...",
    "checkType": "DGFT_LICENSE",
    "status": "PASSED",
    "remarks": "No export license required per ITC-HS classification.",
    "checkedBy": "RULE_ENGINE",
    "checkedAt": "..."
  },
  {
    "id": "...",
    "checkType": "SANCTIONS_LIST",
    "status": "PASSED",
    "remarks": "Consignee country cleared against sanctions list.",
    "checkedBy": "RULE_ENGINE",
    "checkedAt": "..."
  },
  {
    "id": "...",
    "checkType": "SCOMET_CONTROLLED",
    "status": "PASSED",
    "remarks": "Product is not SCOMET-controlled...",
    "checkedBy": "AI_ENGINE",
    "checkedAt": "..."
  }
]
```

**✅ Verify:**
- You should get exactly **3** compliance check results
- Sanctions check should be `PASSED` (Germany is not sanctioned)
- Check shipment status: `GET {{baseUrl}}/api/shipments/{{shipmentId}}`
  - Should now be `COMPLIANCE_CLEARED` (if all passed)

**🔍 Test sanctions blocking:** Create a second consignee with `"country": "North Korea"`, create a new shipment with it, classify it, then run compliance checks. The sanctions check should return `FAILED` and shipment status should be `COMPLIANCE_BLOCKED`.

---

### 🟢 Step 6: Declare Dangerous Goods Info

#### 6a: Non-DG shipment (our soda ash example)

**Request:**
```
POST {{baseUrl}}/api/shipments/{{shipmentId}}/dangerous-goods
```

**Body:**
```json
{
  "isDangerousGoods": false
}
```

**Expected Response:** `200 OK`
```json
{
  "id": "...",
  "isDangerousGoods": false,
  "dgClass": null,
  "unNumber": null,
  "packingGroup": null,
  "handlingInstructions": null,
  "testReportReference": null
}
```

#### 6b: DG shipment (for testing DG risk assessment later)

Create a **second shipment** with a DG product, or modify the existing one. For a fresh DG test shipment, first create a new shipment:

```json
{
  "exporterId": "{{exporterId}}",
  "consigneeId": "{{consigneeId}}",
  "productDescription": "Lithium-ion batteries, UN3481, Class 9, packed with equipment",
  "declaredValue": 520000.00,
  "currency": "INR",
  "originAirportCode": "DEL",
  "destinationAirportCode": "FRA"
}
```

Then declare DG info for that shipment:

```json
{
  "isDangerousGoods": true,
  "dgClass": "CLASS_9_MISCELLANEOUS",
  "unNumber": "UN3481",
  "packingGroup": "II",
  "handlingInstructions": "Section II PI 967, max 5kg per package, cargo aircraft only if > 5kg",
  "testReportReference": "TR-2026-LIB-00042"
}
```

**Expected Response:** `200 OK` with all fields populated.

**✅ Verify:**
- `GET {{baseUrl}}/api/shipments/{{shipmentId}}/dangerous-goods` returns the declaration
- The declaration was automatically ledgered (check later in Step 10)

> [!IMPORTANT]
> Valid `dgClass` enum values are: `CLASS_1_EXPLOSIVES`, `CLASS_2_GASES`, `CLASS_3_FLAMMABLE_LIQUIDS`, `CLASS_4_FLAMMABLE_SOLIDS`, `CLASS_5_OXIDIZERS`, `CLASS_6_TOXIC_INFECTIOUS`, `CLASS_7_RADIOACTIVE`, `CLASS_8_CORROSIVES`, `CLASS_9_MISCELLANEOUS`

---

### 🤖 Step 7: DG Risk Assessment (Requires AI Key + DG Declaration)

> [!NOTE]
> This only works on shipments where `isDangerousGoods = true`. Uses AI tool-calling to look up DGR packing instructions.

**Request:**
```
POST {{baseUrl}}/api/shipments/{{shipmentId}}/dg-risk-assessment
```

**Body:** *(none)*

**Expected Response:** `200 OK`
```json
{
  "id": "...",
  "riskLevel": "MEDIUM",
  "riskScore": 45.0,
  "identifiedGaps": "No specific packing instruction reference cited for PI 967 Section II compliance...",
  "recommendedActions": "Confirm packaging meets PI 967 Section II limits, verify...",
  "assessedAt": "..."
}
```

**✅ Verify:**
- `riskLevel` is one of: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`
- `riskScore` is between 0.0 and 100.0
- The assessment was automatically ledgered

**Expected error cases:**
- Shipment has no DG declaration → `409 Conflict`: "No dangerous goods declaration on file"
- DG declaration has `isDangerousGoods: false` → `409 Conflict`: "not declared as dangerous goods"

---

### 🟢 Step 8: Fire Milestone Events

This publishes events to Kafka and notifies all 3 personas. Fire them in order:

#### 8a: Document Compliance Check (DCC)

**Request:**
```
POST {{baseUrl}}/api/shipments/{{shipmentId}}/milestones
```

**Body:**
```json
{
  "code": "DCC",
  "triggeredBy": "AIRLINE_GHA",
  "exceptionReason": null
}
```

**Expected Response:** `200 OK`
```json
{
  "id": "...",
  "code": "DCC",
  "triggeredBy": "AIRLINE_GHA",
  "exceptionReason": null,
  "occurredAt": "2026-07-09T..."
}
```

#### 8b: Dangerous Goods Verified (DGV)

```json
{
  "code": "DGV",
  "triggeredBy": "AIRLINE_GHA",
  "exceptionReason": null
}
```

#### 8c: Ready For Carriage (RFC)

```json
{
  "code": "RFC",
  "triggeredBy": "AIRLINE_GHA",
  "exceptionReason": null
}
```

**✅ Verify after each milestone:**
- Check shipment status: `GET {{baseUrl}}/api/shipments/{{shipmentId}}`
  - After DCC → `ACCEPTANCE_IN_PROGRESS`
  - After DGV → `ACCEPTANCE_IN_PROGRESS`
  - After RFC → `READY_FOR_CARRIAGE`
- Check milestone history: `GET {{baseUrl}}/api/shipments/{{shipmentId}}/milestones`
  - Should return all milestones in chronological order

#### 8d: Test Exception Flow (EXC)

Create a new shipment and fire an exception:

```json
{
  "code": "EXC",
  "triggeredBy": "CUSTOMS",
  "exceptionReason": "Packaging does not meet IATA DGR Section II requirements — outer carton damaged"
}
```

- Shipment status should change to `ACCEPTANCE_BLOCKED`

> [!IMPORTANT]
> Valid `code` values are: `DCC`, `DGV`, `RFC`, `EXC`
> Valid `triggeredBy` values (convention): `EXPORTER`, `AIRLINE_GHA`, `CUSTOMS`, `AI_ENGINE`

---

### 🟢 Step 9: Check Persona Notifications

This is the **"all three personas see the same update"** demo moment. After firing milestones, hit all three:

**Request 1:**
```
GET {{baseUrl}}/api/notifications/EXPORTER
```

**Request 2:**
```
GET {{baseUrl}}/api/notifications/AIRLINE_GHA
```

**Request 3:**
```
GET {{baseUrl}}/api/notifications/CUSTOMS
```

**Expected Response (each):** `200 OK`
```json
[
  {
    "shipmentId": "...",
    "shipmentReference": "SC-2026-000001",
    "message": "Shipment SC-2026-000001 reached milestone DCC",
    "receivedAt": "..."
  },
  {
    "shipmentId": "...",
    "shipmentReference": "SC-2026-000001",
    "message": "Shipment SC-2026-000001 reached milestone DGV",
    "receivedAt": "..."
  },
  {
    "shipmentId": "...",
    "shipmentReference": "SC-2026-000001",
    "message": "Shipment SC-2026-000001 reached milestone RFC",
    "receivedAt": "..."
  }
]
```

**✅ Verify:**
- All 3 personas received **all** the milestone events
- Messages are slightly different per persona (Exporter gets "reached milestone", Airline/GHA gets "triggered by", Customs gets "Audit: ...")
- This proves the Kafka fan-out pattern is working — one publish, three independent consumers

---

### 🟢 Step 10: Verify Ledger Integrity

#### 10a: View raw ledger entries

**Request:**
```
GET {{baseUrl}}/api/ledger/{{shipmentId}}
```

**Expected Response:** `200 OK` — a list of all ledger entries for this shipment:
```json
[
  {
    "id": "...",
    "shipmentId": "...",
    "entryType": "DG_TEST_REPORT",
    "payload": "{...json snapshot...}",
    "currentHash": "a3f2b1c4d5e6...",
    "previousHash": "0000000000000000000000000000000000000000000000000000000000000000",
    "createdAt": "..."
  },
  {
    "id": "...",
    "shipmentId": "...",
    "entryType": "MILESTONE",
    "payload": "{...json snapshot...}",
    "currentHash": "b7e8f9a0c1d2...",
    "previousHash": "a3f2b1c4d5e6...",
    "createdAt": "..."
  }
]
```

**✅ Verify:**
- First entry's `previousHash` is all zeros (genesis hash)
- Each subsequent entry's `previousHash` matches the prior entry's `currentHash` — that's the chain!

#### 10b: Verify chain integrity

**Request:**
```
GET {{baseUrl}}/api/ledger/verify/{{shipmentId}}
```

**Expected Response:** `200 OK`
```json
{
  "shipmentId": "...",
  "valid": true,
  "totalEntries": 4,
  "firstBrokenEntryIndex": null,
  "message": "All 4 ledger entries verified intact."
}
```

**✅ Verify:** `valid` is `true` and `firstBrokenEntryIndex` is `null`.

---

## 7. Swagger UI — Quick Alternative

If you want to test quickly without Postman, use the built-in Swagger UI:

```
http://localhost:8080/swagger-ui/index.html
```

All endpoints are grouped by tag. You can:
- Click any endpoint → "Try it out" → fill in the JSON → "Execute"
- See the response body, status code, and headers

---

## 8. Testing Edge Cases & Error Scenarios

### Validation Errors

**Test:** Send a shipment with missing required fields:
```
POST {{baseUrl}}/api/shipments
```
```json
{
  "exporterId": null,
  "productDescription": "",
  "declaredValue": -5.00,
  "currency": "INVALID",
  "originAirportCode": "X"
}
```

**Expected:** `400 Bad Request` with field-level errors:
```json
{
  "timestamp": "...",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "fieldErrors": {
    "exporterId": "exporterId is required",
    "consigneeId": "consigneeId is required",
    "productDescription": "productDescription is required",
    "declaredValue": "declaredValue must be positive",
    "currency": "currency must be a 3-letter ISO code",
    "originAirportCode": "originAirportCode must be a 3-letter IATA code"
  }
}
```

### Not Found Errors

**Test:** Get a shipment with a random UUID:
```
GET {{baseUrl}}/api/shipments/00000000-0000-0000-0000-000000000000
```

**Expected:** `404 Not Found`
```json
{
  "timestamp": "...",
  "status": 404,
  "error": "Not Found",
  "message": "Shipment not found: 00000000-0000-0000-0000-000000000000"
}
```

### Duplicate Exporter IEC Code

**Test:** POST the same exporter twice (same `iecCode`).

**Expected:** `400 Bad Request`
```json
{
  "message": "Exporter with IEC code IEC0588012345 already exists"
}
```

### Classification Before Compliance

**Test:** Try running compliance checks on a shipment that hasn't been classified yet.

**Expected:** `409 Conflict`
```json
{
  "message": "Shipment must be classified before compliance checks can run: ..."
}
```

### DG Risk on Non-DG Shipment

**Test:** Run DG risk assessment on a shipment with `isDangerousGoods: false`.

**Expected:** `409 Conflict`

---

## 9. Kafka Verification

### Check topic exists

```bash
docker exec -it dev_kafka /opt/kafka/bin/kafka-topics.sh --list --bootstrap-server localhost:9092
```

You should see: `cargo.milestone.events`

### Watch messages in real-time

Open a terminal and run:

```bash
docker exec -it dev_kafka /opt/kafka/bin/kafka-console-consumer.sh --topic cargo.milestone.events --from-beginning --bootstrap-server localhost:9092
```

Now fire a milestone from Postman — you should see the JSON payload appear instantly in this terminal.

### Check consumer groups

```bash
docker exec -it dev_kafka /opt/kafka/bin/kafka-consumer-groups.sh --list --bootstrap-server localhost:9092
```

You should see 3 consumer groups:
- `exporter-notifications`
- `airline-gha-notifications`
- `customs-notifications`

---

## 10. Ledger Tamper-Detection Demo

This is the strongest demo moment for the project. After completing Steps 1–8:

### Step 1: Verify the chain is valid

```
GET {{baseUrl}}/api/ledger/verify/{{shipmentId}}
```
→ `valid: true` ✅

### Step 2: Tamper with a ledger entry directly in the database

```bash
docker exec -it dev_postgres psql -U postgres -d app_db
```

Then in the psql shell:

```sql
-- Find a ledger entry to tamper with
SELECT id, entry_type, substring(payload, 1, 50) as payload_preview FROM ledger_entries LIMIT 5;

-- Tamper with one entry's payload
UPDATE ledger_entries SET payload = '{"tampered": true}' WHERE id = '<pick-an-id-from-above>';
```

### Step 3: Verify again — the chain is now BROKEN

```
GET {{baseUrl}}/api/ledger/verify/{{shipmentId}}
```

**Expected Response:**
```json
{
  "shipmentId": "...",
  "valid": false,
  "totalEntries": 4,
  "firstBrokenEntryIndex": 1,
  "message": "Chain broken at entry 1: stored payload/hash does not match recomputed hash -- data was altered."
}
```

→ `valid: false` 🔴 — the system detected the tampering!

> [!TIP]
> This is a much stronger demo than just describing hash-chaining in the abstract. It proves the system works by showing it catch a real manipulation.

---

## 11. Troubleshooting

### App won't start: "Flyway migration failed"

**Cause:** Database has stale data from a previous run.

**Fix:**
```bash
docker exec -it dev_postgres psql -U postgres -c "DROP DATABASE app_db; CREATE DATABASE app_db;"
```
Then restart the app.

### App won't start: "Failed to configure ChatModel"

**Cause:** Missing `spring.ai.openai.*` properties.

**Fix:** Add your AI API key and model to `application-dev.properties`.

### `401 Unauthorized` on all endpoints

**Cause:** `SecurityConfig` is missing or not loaded.

**Fix:** Verify [SecurityConfig.java](file:///d:/MegaProjects/CargoSetu/src/main/java/com/sankalp/CargoSetu/common/config/SecurityConfig.java) exists and has `anyRequest().permitAll()`.

### `500` on classification/compliance: "AI classifier returned an unparseable response"

**Cause:** The AI model returned markdown fences or extra text around the JSON.

**Fix:** Try a different model (e.g., `gpt-4o-mini` is very reliable at raw JSON). The code already strips ` ```json ` fences, but some models add extra text.

### `LazyInitializationException`

**Cause:** Accessing a lazy-loaded relationship outside a transaction.

**Fix:** This shouldn't happen with the current code (all service methods are `@Transactional`), but if you see it, make sure you're not accessing entity fields in a controller method directly.

### Kafka consumers not receiving messages

**Cause:** Kafka broker might not be ready yet when the app starts.

**Fix:** Restart the app after Kafka is fully up. Check with:
```bash
docker logs dev_kafka 2>&1 | Select-String "started"
```

### `StackOverflowError` or infinite JSON

**Cause:** Jackson circular reference between entity and its parent.

**Fix:** Verify all child entities have `@JsonIgnore` on their `shipment` field and `Shipment` has `@JsonIgnoreProperties("shipment")` on its collection/OneToOne fields. This was fixed in the audit.

---

## Quick Reference: Complete API Endpoint List

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/exporters` | Register exporter |
| `GET` | `/api/exporters` | List all exporters |
| `GET` | `/api/exporters/{id}` | Get exporter by ID |
| `POST` | `/api/consignees` | Register consignee |
| `GET` | `/api/consignees` | List all consignees |
| `GET` | `/api/consignees/{id}` | Get consignee by ID |
| `POST` | `/api/shipments` | Create shipment |
| `GET` | `/api/shipments` | List shipments (paginated) |
| `GET` | `/api/shipments/{id}` | Get shipment by ID |
| `POST` | `/api/shipments/{id}/classification` | Run AI classification |
| `POST` | `/api/shipments/{id}/compliance-checks` | Run all compliance checks |
| `POST` | `/api/shipments/{id}/dangerous-goods` | Declare DG info |
| `GET` | `/api/shipments/{id}/dangerous-goods` | Get DG declaration |
| `POST` | `/api/shipments/{id}/dg-risk-assessment` | Run AI DG risk scoring |
| `POST` | `/api/shipments/{id}/milestones` | Fire a milestone event |
| `GET` | `/api/shipments/{id}/milestones` | Get milestone history |
| `GET` | `/api/notifications/{persona}` | Get persona notifications |
| `GET` | `/api/ledger/{shipmentId}` | Get raw ledger entries |
| `GET` | `/api/ledger/verify/{shipmentId}` | Verify ledger chain integrity |
