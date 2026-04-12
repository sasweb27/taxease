# TaxEase System Architecture

## 1. System Overview & Modules

TaxEase is a modular system built on **Supabase** (PostgreSQL + Auth + Storage + Edge Functions) and **Flutter** (Mobile/Web). The system is divided into bounded contexts:

### Core Modules
1.  **Identity & Access (IAM)**: User profiles, role-based access (KYC, Consents).
2.  **Property Intelligence**: Property data, valuation tracking, municipal rates.
3.  **Bill Analysis & Payments (Billing)**: OCR processing of bills, payment reconciliations.
4.  **Case Management (Objections)**: Workflows for disputes, objection pack generation.
5.  **AI & Knowledge Base**: RAG pipeline for tax laws, chatbots, auto-drafting.

---

## 2. Database Schema (PostgreSQL)

### 2.1 Identity (IAM)
```sql
profiles (
  id uuid PK references auth.users,
  full_name text,
  id_number text, -- Encrypted
  kyc_status text default 'pending', -- verified, rejected
  created_at timestamptz
)
consents (
  id uuid PK,
  user_id uuid,
  consent_type text, -- 'popia_processing', 'marketing'
  granted_at timestamptz
)
```

### 2.2 Property Intelligence
```sql
properties (
  id uuid PK,
  user_id uuid,
  address text,
  erf_number text,
  municipality text,
  market_value numeric,
  municipal_value numeric
)
municipal_rules (
  id uuid PK,
  municipality text,
  charge_type text, -- 'rates', 'water', 'refuse'
  formula_config jsonb, -- e.g. { "base_rate": 0.015, "rebates": [...] }
  effective_range tstzrange
)
```

### 2.3 Billing & Payments
```sql
bills (
  id uuid PK,
  property_id uuid,
  period_start date,
  period_end date,
  total_due numeric,
  status text, -- 'uploading', 'parsing', 'verified', 'paid'
  file_url text
)
bill_line_items (
  id uuid PK,
  bill_id uuid,
  description text,
  amount numeric,
  category text -- 'electricity', 'water', 'rates'
)
payments (
  id uuid PK,
  bill_id uuid,
  provider_ref text, -- Gateway ID
  amount numeric,
  status text, -- 'pending', 'success', 'failed'
  method text
)
```

### 2.4 Case Management
```sql
cases (
  id uuid PK,
  user_id uuid,
  property_id uuid,
  type text, -- 'valuation_objection', 'dispute'
  status text, -- 'draft', 'submitted', 'in_review', 'resolved'
  current_step int,
  metadata jsonb
)
documents (
  id uuid PK,
  case_id uuid,
  type text, -- 'evidence', 'bill', 'id_copy'
  url text,
  status text -- 'scanned', 'rejected'
)
```

### 2.5 AI & RAG
```sql
law_sources (id, title, authority, effective_range)
law_chunks (id, source_id, text, embedding vector(1536))
chat_sessions (id, user_id, context_json)
messages (id, session_id, role, content)
```

---

## 3. API Contracts (Edge Functions / RPC)

All API calls use **JSON-RPC 2.0** style over POST for complex actions, or standard REST for CRUD via Supabase PostgREST.

### 3.1 Onboarding
**`rpc/link_account`**
- **Input**: `{ "provider_id": "google", "token": "..." }`
- **Output**: `{ "user_id": "uuid", "profile_complete": bool }`

### 3.2 Billing
**`rpc/upload_bill`**
- **Input**: `{ "property_id": "uuid", "file_base64": "..." }`
- **Output**: `{ "bill_id": "uuid", "job_id": "job_123" }`

**`rpc/confirm_payment`**
- **Input**: `{ "payment_intent_id": "..." }`
- **Output**: `{ "status": "success", "receipt_url": "..." }`

### 3.3 Objections
**`rpc/generate_objection_pack`**
- **Input**: `{ "case_id": "uuid" }`
- **Output**: `{ "pack_url": "https://...", "generated_at": "timestamp" }`

---

## 4. Event Topics & Async Workers

System uses **Supabase Realtime** for frontend updates and **PgQueues** (or similar table-based queues) for async jobs.

| Topic / Queue | Event Payload | Consumer Action |
| :--- | :--- | :--- |
| `jobs.bill_processing` | `{ "bill_id": "uuid", "file_path": "..." }` | Trigger OCR (Textract), parse JSON, update `bill_line_items` |
| `jobs.embedding` | `{ "chunk_id": "uuid", "text": "..." }` | Generate embedding, update `law_chunks` |
| `cases.updates` | `{ "case_id": "uuid", "status": "new_status" }` | Notify user (Push/Email) |
| `payments.verified` | `{ "payment_id": "uuid" }` | Reconcile bill balance, generate receipt |

---

## 5. Idempotency & Error Handling

### 5.1 Idempotency
- **Clients** must send `X-Idempotency-Key` (UUID) for all non-GET requests (Payments, Submissions).
- **Server** stores keys in Redis/Postgres with a 24h TTL.
- **Rule**: If key exists, return stored response without re-processing.

### 5.2 Error Taxonomy
Standardized JSON error response:
```json
{
  "error": {
    "code": "resource_not_found",
    "message": "Bill 123 not found",
    "details": { ... }
  }
}
```

| Code | HTTP | Description |
| :--- | :--- | :--- |
| `invalid_request` | 400 | Validation failed (missing fields). |
| `unauthorized` | 401 | Invalid/missing auth token. |
| `payment_declined` | 402 | Gateway rejected transaction. |
| `rate_limit` | 429 | Too many requests. |
| `server_error` | 500 | Internal retryable error. |

---

## 6. Sequence Diagrams

### 6.1 Onboarding + Link Account
```mermaid
sequenceDiagram
    participant User
    participant App
    participant Auth as Supabase Auth
    participant DB as Postgres

    User->>App: Sign Up (Email/Social)
    App->>Auth: Authenticate
    Auth-->>App: JWT Token
    App->>DB: Check Profile Exists
    alt Profile Missing
        App->>User: Request KYC Details
        User->>App: Submit Details
        App->>DB: INSERT into profiles
    end
    App-->>User: Dashboard Ready
```

### 6.2 Upload + Parse Bill
```mermaid
sequenceDiagram
    participant User
    participant App
    participant Storage as Bucket
    participant Queue
    participant OCR as OCR Worker
    participant DB

    User->>App: Upload Bill (PDF)
    App->>Storage: Put Object
    App->>DB: INSERT bills (status='uploading')
    App->>Queue: Enqueue 'parse_bill'
    App-->>User: "Processing..."
    
    Queue->>OCR: Pick Job
    OCR->>Storage: Get PDF
    OCR->>OCR: Extract Text
    OCR->>DB: INSERT bill_line_items
    OCR->>DB: UPDATE bills (status='verified')
    DB-->>App: Realtime Event (Bill Ready)
    App-->>User: Show Line Items
```

### 6.3 Initiate + Confirm Payment
```mermaid
sequenceDiagram
    participant User
    participant App
    participant Gateway as PayGate/Stripe
    participant DB

    User->>App: Click "Pay Now"
    App->>Gateway: Create Payment Intent
    Gateway-->>App: Client Secret / Redirect URL
    App->>User: Show Payment UI
    User->>Gateway: Enter Card Details
    Gateway-->>User: Success
    Gateway->>App: Webhook (payment.success)
    App->>DB: INSERT payments
    App->>DB: UPDATE bills (status='paid')
    App-->>User: Payment Confirmed
```

### 6.4 Create + Track Case
```mermaid
sequenceDiagram
    participant User
    participant App
    participant DB

    User->>App: "New Objection"
    App->>DB: INSERT cases (status='draft')
    loop Wizard Steps
        User->>App: Update Step Data
        App->>DB: UPDATE cases (metadata)
    end
    User->>App: Submit Case
    App->>DB: UPDATE cases (status='submitted')
    App-->>User: Case ID #123
```

### 6.5 Build Objection Pack
```mermaid
sequenceDiagram
    participant User
    participant App
    participant Gen as PDF Generator
    participant AI
    participant DB

    User->>App: "Generate Pack"
    App->>AI: Generate Motivation (RAG)
    AI-->>App: Motivation Text
    App->>Gen: Compile PDF (Forms + Evidence + Motivation)
    Gen->>DB: Save to Storage
    Gen-->>App: PDF URL
    App-->>User: Download Link
```
