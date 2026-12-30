-- BelaSeller — Supabase PostgreSQL Schema (10 Tabel)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Kebijakan sengketa simulasi (eksplisit & dapat diaudit saat Q&A)
CREATE TABLE dispute_policies (
  id                     TEXT PRIMARY KEY,
  marketplace_name       TEXT NOT NULL,
  category               TEXT NOT NULL,
  sla_return_hours       INTEGER NOT NULL CHECK (sla_return_hours > 0),
  max_weight_diff_grams  INTEGER NOT NULL CHECK (max_weight_diff_grams >= 0),
  required_evidence      TEXT[] NOT NULL,
  min_pass_ratio         NUMERIC(4, 2) NOT NULL DEFAULT 0.75 CHECK (min_pass_ratio > 0 AND min_pass_ratio <= 1),
  version                TEXT NOT NULL,
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Data pesanan sintetis (seluruh nominal Rupiah bertipe INTEGER)
CREATE TABLE orders (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_code        TEXT NOT NULL UNIQUE,
  buyer_alias       TEXT NOT NULL,
  ordered_sku       TEXT NOT NULL,
  product_name      TEXT NOT NULL,
  ordered_variant   TEXT NOT NULL,
  shipped_sku       TEXT NOT NULL,
  shipped_variant   TEXT NOT NULL,
  item_price_idr    INTEGER NOT NULL CHECK (item_price_idr >= 0),
  qty               INTEGER NOT NULL DEFAULT 1 CHECK (qty > 0),
  total_value_idr   INTEGER NOT NULL CHECK (total_value_idr >= 0),
  seal_code         TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Data pengiriman berangkat & retur
CREATE TABLE shipments (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id               UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  direction              TEXT NOT NULL CHECK (direction IN ('OUTBOUND', 'RETURN')),
  tracking_number        TEXT NOT NULL,
  courier_name           TEXT NOT NULL,
  recorded_weight_grams  INTEGER NOT NULL CHECK (recorded_weight_grams > 0),
  status                 TEXT NOT NULL CHECK (status IN ('PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'RETURN_SHIPPED', 'RETURN_RECEIVED')),
  event_at               TIMESTAMPTZ NOT NULL,
  notes                  TEXT
);

-- 4. Kasus retur / komplain
CREATE TABLE cases (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id                 UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id                  UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  policy_id                 TEXT NOT NULL REFERENCES dispute_policies(id),
  case_code                 TEXT NOT NULL UNIQUE,
  scenario_tag              TEXT CHECK (scenario_tag IN ('SUPPORT_SELLER', 'MISSING_EVIDENCE', 'BUYER_RIGHT', 'BACKLOG')),
  reason_category           TEXT NOT NULL CHECK (reason_category IN ('DAMAGED_ITEM', 'WRONG_ITEM', 'MISSING_ITEM', 'NOT_AS_DESCRIBED')),
  buyer_claimed_seal_intact BOOLEAN,
  complaint_submitted_at    TIMESTAMPTZ NOT NULL,
  response_deadline_at      TIMESTAMPTZ NOT NULL,
  disputed_amount_idr       INTEGER NOT NULL CHECK (disputed_amount_idr >= 0),
  status                    TEXT NOT NULL DEFAULT 'OPEN'
    CHECK (status IN ('OPEN', 'ANALYZING', 'AWAITING_APPROVAL', 'DISPUTE_SUBMITTED', 'EVIDENCE_REQUESTED', 'RETURN_ACCEPTED', 'REJECTED_BY_SELLER')),
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Transkrip pesan pembeli-penjual (diperlakukan sebagai data mentah)
CREATE TABLE messages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id      UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  sender_role  TEXT NOT NULL CHECK (sender_role IN ('BUYER', 'SELLER', 'SYSTEM')),
  body         TEXT NOT NULL,
  sent_at      TIMESTAMPTZ NOT NULL
);

-- 6. Bukti unggahan & referensi metadata
CREATE TABLE evidence (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id        UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  evidence_type  TEXT NOT NULL CHECK (evidence_type IN ('PACKING_PHOTO', 'SEAL_PHOTO', 'COURIER_RECEIPT', 'CHAT_SCREENSHOT', 'RETURN_UNBOXING_VIDEO')),
  storage_path   TEXT NOT NULL,
  mime_type      TEXT NOT NULL,
  file_size      INTEGER NOT NULL CHECK (file_size >= 0 AND file_size <= 5242880),
  caption        TEXT,
  is_synthetic   BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Draf sanggahan berversi (immutable revision rows)
CREATE TABLE drafts (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id                  UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  version                  INTEGER NOT NULL CHECK (version > 0),
  is_latest                BOOLEAN NOT NULL DEFAULT TRUE,
  recommended_action       TEXT NOT NULL CHECK (recommended_action IN ('CONTEST_DISPUTE', 'REQUEST_MORE_EVIDENCE', 'ACCEPT_RETURN')),
  content                  TEXT NOT NULL,
  chronology_json          JSONB NOT NULL DEFAULT '[]'::jsonb,
  rule_checks_json         JSONB NOT NULL DEFAULT '[]'::jsonb,
  evidence_refs            UUID[] NOT NULL DEFAULT '{}',
  missing_evidence         TEXT[] NOT NULL DEFAULT '{}',
  evidence_ready_count     INTEGER NOT NULL DEFAULT 0,
  evidence_required_count  INTEGER NOT NULL DEFAULT 0,
  created_by               TEXT NOT NULL CHECK (created_by IN ('AGENT', 'SELLER')),
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (case_id, version),
  UNIQUE (id, version)
);

-- 8. Persetujuan manusia terikat ketat pada (draft_id, draft_version)
CREATE TABLE approvals (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id        UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  draft_id       UUID NOT NULL,
  draft_version  INTEGER NOT NULL,
  decision       TEXT NOT NULL CHECK (decision IN ('APPROVED', 'ADJUSTED', 'REJECTED', 'INVALIDATED')),
  reviewer_id    UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewer_note  TEXT,
  decided_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_approval_draft_version
    FOREIGN KEY (draft_id, draft_version) REFERENCES drafts(id, version) ON DELETE CASCADE
);

-- 9. Log eksekusi agen & jejak audit keputusan
CREATE TABLE agent_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id       UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  run_id        UUID NOT NULL,
  step_order    INTEGER NOT NULL CHECK (step_order > 0),
  actor         TEXT NOT NULL CHECK (actor IN ('AGENT', 'SELLER', 'SYSTEM')),
  action_name   TEXT NOT NULL,
  input_json    JSONB NOT NULL DEFAULT '{}'::jsonb,
  output_json   JSONB NOT NULL DEFAULT '{}'::jsonb,
  execution_ms  INTEGER NOT NULL DEFAULT 0 CHECK (execution_ms >= 0),
  status        TEXT NOT NULL CHECK (status IN ('OK', 'WARN', 'BLOCKED', 'ERROR')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Kotak masuk Portal Sengketa Marketplace (Simulasi)
CREATE TABLE marketplace_submissions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number       TEXT NOT NULL UNIQUE,
  case_id             UUID NOT NULL UNIQUE REFERENCES cases(id) ON DELETE CASCADE,
  draft_id            UUID NOT NULL,
  draft_version       INTEGER NOT NULL,
  approval_id         UUID NOT NULL REFERENCES approvals(id),
  action_type         TEXT NOT NULL CHECK (action_type IN ('CONTEST_DISPUTE', 'REQUEST_MORE_EVIDENCE', 'ACCEPT_RETURN')),
  payload_snapshot    JSONB NOT NULL,
  marketplace_status  TEXT NOT NULL DEFAULT 'RECEIVED'
    CHECK (marketplace_status IN ('RECEIVED', 'UNDER_REVIEW', 'EVIDENCE_PENDING', 'REFUND_APPROVED')),
  submitted_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_sub_draft_version
    FOREIGN KEY (draft_id, draft_version) REFERENCES drafts(id, version)
);

-- Indeks performa query dashboard & validasi server
CREATE INDEX idx_cases_seller_status ON cases(seller_id, status);
CREATE INDEX idx_shipments_order_time ON shipments(order_id, event_at);
CREATE INDEX idx_messages_case_time ON messages(case_id, sent_at);
CREATE INDEX idx_evidence_case ON evidence(case_id);
CREATE UNIQUE INDEX idx_drafts_one_latest ON drafts(case_id) WHERE is_latest = TRUE;
CREATE INDEX idx_approvals_draft_lookup ON approvals(draft_id, draft_version, decision);
CREATE INDEX idx_agent_logs_case_run ON agent_logs(case_id, run_id, step_order);

-- Wajib aktifkan Row Level Security (RLS) di Supabase
ALTER TABLE dispute_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_submissions ENABLE ROW LEVEL SECURITY;

-- Kebijakan dasar: baca kebijakan publik, akses data bisnis khusus pemilik (seller_id)
CREATE POLICY "policies_read_auth" ON dispute_policies FOR SELECT TO authenticated USING (true);
CREATE POLICY "orders_owner" ON orders FOR ALL TO authenticated USING (seller_id = auth.uid());
CREATE POLICY "cases_owner" ON cases FOR ALL TO authenticated USING (seller_id = auth.uid());
CREATE POLICY "shipments_owner" ON shipments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM orders o WHERE o.id = shipments.order_id AND o.seller_id = auth.uid()));
CREATE POLICY "messages_owner" ON messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM cases c WHERE c.id = messages.case_id AND c.seller_id = auth.uid()));
CREATE POLICY "evidence_owner" ON evidence FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM cases c WHERE c.id = evidence.case_id AND c.seller_id = auth.uid()));
CREATE POLICY "drafts_owner_read" ON drafts FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM cases c WHERE c.id = drafts.case_id AND c.seller_id = auth.uid()));
CREATE POLICY "approvals_owner_read" ON approvals FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM cases c WHERE c.id = approvals.case_id AND c.seller_id = auth.uid()));
CREATE POLICY "agent_logs_owner_read" ON agent_logs FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM cases c WHERE c.id = agent_logs.case_id AND c.seller_id = auth.uid()));
CREATE POLICY "submissions_owner_read" ON marketplace_submissions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM cases c WHERE c.id = marketplace_submissions.case_id AND c.seller_id = auth.uid()));