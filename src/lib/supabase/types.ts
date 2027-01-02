/**
 * BelaSeller — TypeScript definitions for Supabase database schema.
 *
 * Generated from supabase/migrations/0001_init.sql.
 * Sinkron dengan 10 tabel: dispute_policies, orders, shipments, cases,
 * messages, evidence, drafts, approvals, agent_logs, marketplace_submissions.
 */

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      dispute_policies: {
        Row: {
          id: string;
          marketplace_name: string;
          category: string;
          sla_return_hours: number;
          max_weight_diff_grams: number;
          required_evidence: string[];
          min_pass_ratio: number;
          version: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          marketplace_name: string;
          category: string;
          sla_return_hours: number;
          max_weight_diff_grams: number;
          required_evidence: string[];
          min_pass_ratio?: number;
          version: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          marketplace_name?: string;
          category?: string;
          sla_return_hours?: number;
          max_weight_diff_grams?: number;
          required_evidence?: string[];
          min_pass_ratio?: number;
          version?: string;
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          seller_id: string;
          order_code: string;
          buyer_alias: string;
          ordered_sku: string;
          product_name: string;
          ordered_variant: string;
          shipped_sku: string;
          shipped_variant: string;
          item_price_idr: number;
          qty: number;
          total_value_idr: number;
          seal_code: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          seller_id: string;
          order_code: string;
          buyer_alias: string;
          ordered_sku: string;
          product_name: string;
          ordered_variant: string;
          shipped_sku: string;
          shipped_variant: string;
          item_price_idr: number;
          qty?: number;
          total_value_idr: number;
          seal_code?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          seller_id?: string;
          order_code?: string;
          buyer_alias?: string;
          ordered_sku?: string;
          product_name?: string;
          ordered_variant?: string;
          shipped_sku?: string;
          shipped_variant?: string;
          item_price_idr?: number;
          qty?: number;
          total_value_idr?: number;
          seal_code?: string | null;
          created_at?: string;
        };
      };
      shipments: {
        Row: {
          id: string;
          order_id: string;
          direction: "OUTBOUND" | "RETURN";
          tracking_number: string;
          courier_name: string;
          recorded_weight_grams: number;
          status:
            | "PICKED_UP"
            | "IN_TRANSIT"
            | "DELIVERED"
            | "RETURN_SHIPPED"
            | "RETURN_RECEIVED";
          event_at: string;
          notes: string | null;
        };
        Insert: {
          id?: string;
          order_id: string;
          direction: "OUTBOUND" | "RETURN";
          tracking_number: string;
          courier_name: string;
          recorded_weight_grams: number;
          status:
            | "PICKED_UP"
            | "IN_TRANSIT"
            | "DELIVERED"
            | "RETURN_SHIPPED"
            | "RETURN_RECEIVED";
          event_at: string;
          notes?: string | null;
        };
        Update: {
          id?: string;
          order_id?: string;
          direction?: "OUTBOUND" | "RETURN";
          tracking_number?: string;
          courier_name?: string;
          recorded_weight_grams?: number;
          status?:
            | "PICKED_UP"
            | "IN_TRANSIT"
            | "DELIVERED"
            | "RETURN_SHIPPED"
            | "RETURN_RECEIVED";
          event_at?: string;
          notes?: string | null;
        };
      };
      cases: {
        Row: {
          id: string;
          seller_id: string;
          order_id: string;
          policy_id: string;
          case_code: string;
          scenario_tag: "SUPPORT_SELLER" | "MISSING_EVIDENCE" | "BUYER_RIGHT" | "BACKLOG";
          reason_category:
            | "DAMAGED_ITEM"
            | "WRONG_ITEM"
            | "MISSING_ITEM"
            | "NOT_AS_DESCRIBED"
            | "LATE_DELIVERY";
          buyer_claimed_seal_intact: boolean | null;
          complaint_submitted_at: string;
          response_deadline_at: string;
          disputed_amount_idr: number;
          status:
            | "OPEN"
            | "ANALYZING"
            | "AWAITING_APPROVAL"
            | "DISPUTE_SUBMITTED"
            | "EVIDENCE_REQUESTED"
            | "RETURN_ACCEPTED"
            | "REJECTED_BY_SELLER";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          seller_id: string;
          order_id: string;
          policy_id: string;
          case_code: string;
          scenario_tag?: "SUPPORT_SELLER" | "MISSING_EVIDENCE" | "BUYER_RIGHT" | "BACKLOG";
          reason_category:
            | "DAMAGED_ITEM"
            | "WRONG_ITEM"
            | "MISSING_ITEM"
            | "NOT_AS_DESCRIBED"
            | "LATE_DELIVERY";
          buyer_claimed_seal_intact?: boolean | null;
          complaint_submitted_at: string;
          response_deadline_at: string;
          disputed_amount_idr: number;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          seller_id?: string;
          order_id?: string;
          policy_id?: string;
          case_code?: string;
          scenario_tag?: "SUPPORT_SELLER" | "MISSING_EVIDENCE" | "BUYER_RIGHT" | "BACKLOG";
          reason_category?:
            | "DAMAGED_ITEM"
            | "WRONG_ITEM"
            | "MISSING_ITEM"
            | "NOT_AS_DESCRIBED"
            | "LATE_DELIVERY";
          buyer_claimed_seal_intact?: boolean | null;
          complaint_submitted_at?: string;
          response_deadline_at?: string;
          disputed_amount_idr?: number;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          case_id: string;
          sender_role: "BUYER" | "SELLER" | "SYSTEM";
          body: string;
          sent_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          sender_role: "BUYER" | "SELLER" | "SYSTEM";
          body: string;
          sent_at: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          sender_role?: "BUYER" | "SELLER" | "SYSTEM";
          body?: string;
          sent_at?: string;
        };
      };
      evidence: {
        Row: {
          id: string;
          case_id: string;
          evidence_type:
            | "PACKING_PHOTO"
            | "SEAL_PHOTO"
            | "COURIER_RECEIPT"
            | "CHAT_SCREENSHOT"
            | "RETURN_UNBOXING_VIDEO";
          storage_path: string;
          mime_type: string;
          file_size: number;
          caption: string;
          is_synthetic: boolean;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          evidence_type:
            | "PACKING_PHOTO"
            | "SEAL_PHOTO"
            | "COURIER_RECEIPT"
            | "CHAT_SCREENSHOT"
            | "RETURN_UNBOXING_VIDEO";
          storage_path: string;
          mime_type: string;
          file_size: number;
          caption?: string;
          is_synthetic?: boolean;
          uploaded_at?: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          evidence_type?:
            | "PACKING_PHOTO"
            | "SEAL_PHOTO"
            | "COURIER_RECEIPT"
            | "CHAT_SCREENSHOT"
            | "RETURN_UNBOXING_VIDEO";
          storage_path?: string;
          mime_type?: string;
          file_size?: number;
          caption?: string;
          is_synthetic?: boolean;
          uploaded_at?: string;
        };
      };
      drafts: {
        Row: {
          id: string;
          case_id: string;
          version: number;
          is_latest: boolean;
          recommended_action: "CONTEST_DISPUTE" | "REQUEST_MORE_EVIDENCE" | "ACCEPT_RETURN";
          content: string;
          chronology_json: Json;
          rule_checks_json: Json;
          evidence_refs: string[];
          missing_evidence: string[];
          evidence_ready_count: number;
          evidence_required_count: number;
          created_by: "AGENT" | "SELLER";
          created_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          version: number;
          is_latest?: boolean;
          recommended_action: string;
          content: string;
          chronology_json?: Json;
          rule_checks_json?: Json;
          evidence_refs?: string[];
          missing_evidence?: string[];
          evidence_ready_count?: number;
          evidence_required_count?: number;
          created_by?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          version?: number;
          is_latest?: boolean;
          recommended_action?: string;
          content?: string;
          chronology_json?: Json;
          rule_checks_json?: Json;
          evidence_refs?: string[];
          missing_evidence?: string[];
          evidence_ready_count?: number;
          evidence_required_count?: number;
          created_by?: string;
          created_at?: string;
        };
      };
      approvals: {
        Row: {
          id: string;
          case_id: string;
          draft_id: string;
          draft_version: number;
          decision: "APPROVED" | "ADJUSTED" | "REJECTED" | "INVALIDATED";
          reviewer_id: string | null;
          reviewer_note: string | null;
          decided_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          draft_id: string;
          draft_version: number;
          decision: string;
          reviewer_id?: string | null;
          reviewer_note?: string | null;
          decided_at?: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          draft_id?: string;
          draft_version?: number;
          decision?: string;
          reviewer_id?: string | null;
          reviewer_note?: string | null;
          decided_at?: string;
        };
      };
      agent_logs: {
        Row: {
          id: string;
          case_id: string;
          run_id: string;
          step_order: number;
          actor: "AGENT" | "SELLER" | "SYSTEM";
          action_name: string;
          input_json: Json;
          output_json: Json;
          execution_ms: number;
          status: "OK" | "WARN" | "BLOCKED" | "ERROR";
          created_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          run_id: string;
          step_order: number;
          actor: string;
          action_name: string;
          input_json?: Json;
          output_json?: Json;
          execution_ms?: number;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          run_id?: string;
          step_order?: number;
          actor?: string;
          action_name?: string;
          input_json?: Json;
          output_json?: Json;
          execution_ms?: number;
          status?: string;
          created_at?: string;
        };
      };
      marketplace_submissions: {
        Row: {
          id: string;
          ticket_number: string;
          case_id: string;
          draft_id: string;
          draft_version: number;
          approval_id: string;
          action_type: "CONTEST_DISPUTE" | "REQUEST_MORE_EVIDENCE" | "ACCEPT_RETURN";
          payload_snapshot: Json;
          marketplace_status: "RECEIVED" | "UNDER_REVIEW" | "EVIDENCE_PENDING" | "REFUND_APPROVED";
          submitted_at: string;
        };
        Insert: {
          id?: string;
          ticket_number: string;
          case_id: string;
          draft_id: string;
          draft_version: number;
          approval_id: string;
          action_type: string;
          payload_snapshot?: Json;
          marketplace_status?: string;
          submitted_at?: string;
        };
        Update: {
          id?: string;
          ticket_number?: string;
          case_id?: string;
          draft_id?: string;
          draft_version?: number;
          approval_id?: string;
          action_type?: string;
          payload_snapshot?: Json;
          marketplace_status?: string;
          submitted_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
