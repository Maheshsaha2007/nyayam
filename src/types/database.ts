/**
 * Generated Supabase PostgreSQL TypeScript definitions for NyayShakti.
 * Matches supabase/migrations/20261220000001_initial_schema.sql & 20261220000002_rls_policies.sql.
 * Regenerate via: `supabase gen types typescript --local > src/types/database.ts`
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      advocate_practice_areas: {
        Row: {
          advocate_id: string;
          created_at: string;
          is_primary: boolean;
          practice_area_id: string;
        };
        Insert: {
          advocate_id: string;
          created_at?: string;
          is_primary?: boolean;
          practice_area_id: string;
        };
        Update: {
          advocate_id?: string;
          created_at?: string;
          is_primary?: boolean;
          practice_area_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "advocate_practice_areas_advocate_id_fkey";
            columns: ["advocate_id"];
            isOneToOne: false;
            referencedRelation: "advocates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "advocate_practice_areas_practice_area_id_fkey";
            columns: ["practice_area_id"];
            isOneToOne: false;
            referencedRelation: "practice_areas";
            referencedColumns: ["id"];
          },
        ];
      };
      advocates: {
        Row: {
          availability: Database["public"]["Enums"]["advocate_availability"];
          bar_council_id: string;
          bar_council_state: string;
          bio: string;
          cases_resolved: number;
          city: string;
          court_affiliation: string;
          created_at: string;
          email: string;
          experience_years: number;
          fee: number;
          full_name: string;
          id: string;
          languages: string[];
          phone: string;
          profile_id: string | null;
          signature_data_url: string | null;
          signature_storage_path: string | null;
          slug: string;
          updated_at: string;
          verification_status: Database["public"]["Enums"]["advocate_verification_status"];
          verified_at: string | null;
        };
        Insert: {
          availability?: Database["public"]["Enums"]["advocate_availability"];
          bar_council_id: string;
          bar_council_state: string;
          bio: string;
          cases_resolved?: number;
          city: string;
          court_affiliation: string;
          created_at?: string;
          email: string;
          experience_years: number;
          fee: number;
          full_name: string;
          id?: string;
          languages?: string[];
          phone: string;
          profile_id?: string | null;
          signature_data_url?: string | null;
          signature_storage_path?: string | null;
          slug: string;
          updated_at?: string;
          verification_status?: Database["public"]["Enums"]["advocate_verification_status"];
          verified_at?: string | null;
        };
        Update: {
          availability?: Database["public"]["Enums"]["advocate_availability"];
          bar_council_id?: string;
          bar_council_state?: string;
          bio?: string;
          cases_resolved?: number;
          city?: string;
          court_affiliation?: string;
          created_at?: string;
          email?: string;
          experience_years?: number;
          fee?: number;
          full_name?: string;
          id?: string;
          languages?: string[];
          phone?: string;
          profile_id?: string | null;
          signature_data_url?: string | null;
          signature_storage_path?: string | null;
          slug?: string;
          updated_at?: string;
          verification_status?: Database["public"]["Enums"]["advocate_verification_status"];
          verified_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "advocates_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_chat_messages: {
        Row: {
          clarifying_questions: Json | null;
          content: string;
          created_at: string;
          disclaimer_injected: boolean;
          guidance: Json | null;
          id: string;
          message_code: string | null;
          model_provider: string | null;
          sender: Database["public"]["Enums"]["chat_sender"];
          session_id: string;
          tokens_used: number | null;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          clarifying_questions?: Json | null;
          content: string;
          created_at?: string;
          disclaimer_injected?: boolean;
          guidance?: Json | null;
          id?: string;
          message_code?: string | null;
          model_provider?: string | null;
          sender: Database["public"]["Enums"]["chat_sender"];
          session_id: string;
          tokens_used?: number | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          clarifying_questions?: Json | null;
          content?: string;
          created_at?: string;
          disclaimer_injected?: boolean;
          guidance?: Json | null;
          id?: string;
          message_code?: string | null;
          model_provider?: string | null;
          sender?: Database["public"]["Enums"]["chat_sender"];
          session_id?: string;
          tokens_used?: number | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ai_chat_messages_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "ai_chat_sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_chat_messages_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_chat_sessions: {
        Row: {
          created_at: string;
          detected_category: string;
          detected_practice_area_id: string | null;
          id: string;
          session_code: string | null;
          status: Database["public"]["Enums"]["chat_status"];
          title: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          detected_category?: string;
          detected_practice_area_id?: string | null;
          id?: string;
          session_code?: string | null;
          status?: Database["public"]["Enums"]["chat_status"];
          title: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          detected_category?: string;
          detected_practice_area_id?: string | null;
          id?: string;
          session_code?: string | null;
          status?: Database["public"]["Enums"]["chat_status"];
          title?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ai_chat_sessions_detected_practice_area_id_fkey";
            columns: ["detected_practice_area_id"];
            isOneToOne: false;
            referencedRelation: "practice_areas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_chat_sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_log: {
        Row: {
          action: string;
          actor_id: string | null;
          actor_role: Database["public"]["Enums"]["user_role"] | null;
          created_at: string;
          entity_id: string;
          entity_type: string;
          id: string;
          ip_address: string | null;
          metadata: Json;
          request_id: string | null;
          user_agent: string | null;
        };
        Insert: {
          action: string;
          actor_id?: string | null;
          actor_role?: Database["public"]["Enums"]["user_role"] | null;
          created_at?: string;
          entity_id: string;
          entity_type: string;
          id?: string;
          ip_address?: string | null;
          metadata?: Json;
          request_id?: string | null;
          user_agent?: string | null;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          actor_role?: Database["public"]["Enums"]["user_role"] | null;
          created_at?: string;
          entity_id?: string;
          entity_type?: string;
          id?: string;
          ip_address?: string | null;
          metadata?: Json;
          request_id?: string | null;
          user_agent?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      availability_slots: {
        Row: {
          advocate_id: string;
          created_at: string;
          ends_at: string;
          id: string;
          starts_at: string;
          status: Database["public"]["Enums"]["slot_status"];
          updated_at: string;
        };
        Insert: {
          advocate_id: string;
          created_at?: string;
          ends_at: string;
          id?: string;
          starts_at: string;
          status?: Database["public"]["Enums"]["slot_status"];
          updated_at?: string;
        };
        Update: {
          advocate_id?: string;
          created_at?: string;
          ends_at?: string;
          id?: string;
          starts_at?: string;
          status?: Database["public"]["Enums"]["slot_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "availability_slots_advocate_id_fkey";
            columns: ["advocate_id"];
            isOneToOne: false;
            referencedRelation: "advocates";
            referencedColumns: ["id"];
          },
        ];
      };
      bookings: {
        Row: {
          advocate_id: string;
          advocate_recording_consent: boolean;
          amount_inr: number;
          booking_code: string;
          category_slug: string;
          chat_session_id: string | null;
          citizen_id: string;
          citizen_recording_consent: boolean;
          completed_at: string | null;
          confirmed_at: string | null;
          created_at: string;
          fair_use_minutes: number;
          id: string;
          practice_area_id: string | null;
          problem_summary: string;
          room_name: string | null;
          slot_id: string | null;
          started_at: string | null;
          status: Database["public"]["Enums"]["booking_status"];
          subscription_id: string | null;
          updated_at: string;
        };
        Insert: {
          advocate_id: string;
          advocate_recording_consent?: boolean;
          amount_inr: number;
          booking_code: string;
          category_slug: string;
          chat_session_id?: string | null;
          citizen_id: string;
          citizen_recording_consent?: boolean;
          completed_at?: string | null;
          confirmed_at?: string | null;
          created_at?: string;
          fair_use_minutes?: number;
          id?: string;
          practice_area_id?: string | null;
          problem_summary: string;
          room_name?: string | null;
          slot_id?: string | null;
          started_at?: string | null;
          status?: Database["public"]["Enums"]["booking_status"];
          subscription_id?: string | null;
          updated_at?: string;
        };
        Update: {
          advocate_id?: string;
          advocate_recording_consent?: boolean;
          amount_inr?: number;
          booking_code?: string;
          category_slug?: string;
          chat_session_id?: string | null;
          citizen_id?: string;
          citizen_recording_consent?: boolean;
          completed_at?: string | null;
          confirmed_at?: string | null;
          created_at?: string;
          fair_use_minutes?: number;
          id?: string;
          practice_area_id?: string | null;
          problem_summary?: string;
          room_name?: string | null;
          slot_id?: string | null;
          started_at?: string | null;
          status?: Database["public"]["Enums"]["booking_status"];
          subscription_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bookings_advocate_id_fkey";
            columns: ["advocate_id"];
            isOneToOne: false;
            referencedRelation: "advocates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_chat_session_id_fkey";
            columns: ["chat_session_id"];
            isOneToOne: false;
            referencedRelation: "ai_chat_sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_citizen_id_fkey";
            columns: ["citizen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_practice_area_id_fkey";
            columns: ["practice_area_id"];
            isOneToOne: false;
            referencedRelation: "practice_areas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_slot_id_fkey";
            columns: ["slot_id"];
            isOneToOne: true;
            referencedRelation: "availability_slots";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_subscription_id_fkey";
            columns: ["subscription_id"];
            isOneToOne: false;
            referencedRelation: "subscriptions";
            referencedColumns: ["id"];
          },
        ];
      };
      consultations: {
        Row: {
          advice_given: string;
          advocate_id: string;
          advocate_signature_snapshot: string | null;
          booking_id: string;
          both_consented_to_recording: boolean;
          category_slug: string;
          citizen_id: string;
          consultation_date: string;
          consultation_time: string;
          created_at: string;
          duration_minutes: number;
          id: string;
          pdf_storage_path: string | null;
          practice_area_id: string | null;
          problem_summary: string;
          record_code: string;
          recording_id: string | null;
          recording_storage_path: string | null;
          updated_at: string;
        };
        Insert: {
          advice_given: string;
          advocate_id: string;
          advocate_signature_snapshot?: string | null;
          booking_id: string;
          both_consented_to_recording?: boolean;
          category_slug: string;
          citizen_id: string;
          consultation_date: string;
          consultation_time: string;
          created_at?: string;
          duration_minutes: number;
          id?: string;
          pdf_storage_path?: string | null;
          practice_area_id?: string | null;
          problem_summary: string;
          record_code: string;
          recording_id?: string | null;
          recording_storage_path?: string | null;
          updated_at?: string;
        };
        Update: {
          advice_given?: string;
          advocate_id?: string;
          advocate_signature_snapshot?: string | null;
          booking_id?: string;
          both_consented_to_recording?: boolean;
          category_slug?: string;
          citizen_id?: string;
          consultation_date?: string;
          consultation_time?: string;
          created_at?: string;
          duration_minutes?: number;
          id?: string;
          pdf_storage_path?: string | null;
          practice_area_id?: string | null;
          problem_summary?: string;
          record_code?: string;
          recording_id?: string | null;
          recording_storage_path?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consultations_advocate_id_fkey";
            columns: ["advocate_id"];
            isOneToOne: false;
            referencedRelation: "advocates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultations_booking_id_fkey";
            columns: ["booking_id"];
            isOneToOne: true;
            referencedRelation: "bookings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultations_citizen_id_fkey";
            columns: ["citizen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultations_practice_area_id_fkey";
            columns: ["practice_area_id"];
            isOneToOne: false;
            referencedRelation: "practice_areas";
            referencedColumns: ["id"];
          },
        ];
      };
      documents: {
        Row: {
          booking_id: string | null;
          category: string;
          consultation_id: string | null;
          created_at: string;
          document_code: string | null;
          file_type: string;
          id: string;
          size_bytes: number | null;
          size_label: string;
          storage_bucket: string | null;
          storage_path: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          booking_id?: string | null;
          category?: string;
          consultation_id?: string | null;
          created_at?: string;
          document_code?: string | null;
          file_type?: string;
          id?: string;
          size_bytes?: number | null;
          size_label?: string;
          storage_bucket?: string | null;
          storage_path?: string | null;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          booking_id?: string | null;
          category?: string;
          consultation_id?: string | null;
          created_at?: string;
          document_code?: string | null;
          file_type?: string;
          id?: string;
          size_bytes?: number | null;
          size_label?: string;
          storage_bucket?: string | null;
          storage_path?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "documents_booking_id_fkey";
            columns: ["booking_id"];
            isOneToOne: false;
            referencedRelation: "bookings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documents_consultation_id_fkey";
            columns: ["consultation_id"];
            isOneToOne: false;
            referencedRelation: "consultations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documents_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      feedback: {
        Row: {
          ai_message_id: string | null;
          comment: string | null;
          consultation_id: string | null;
          created_at: string;
          id: string;
          rating: Database["public"]["Enums"]["feedback_rating"] | null;
          score: number | null;
          target_type: Database["public"]["Enums"]["feedback_target"];
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          ai_message_id?: string | null;
          comment?: string | null;
          consultation_id?: string | null;
          created_at?: string;
          id?: string;
          rating?: Database["public"]["Enums"]["feedback_rating"] | null;
          score?: number | null;
          target_type: Database["public"]["Enums"]["feedback_target"];
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          ai_message_id?: string | null;
          comment?: string | null;
          consultation_id?: string | null;
          created_at?: string;
          id?: string;
          rating?: Database["public"]["Enums"]["feedback_rating"] | null;
          score?: number | null;
          target_type?: Database["public"]["Enums"]["feedback_target"];
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "feedback_ai_message_id_fkey";
            columns: ["ai_message_id"];
            isOneToOne: false;
            referencedRelation: "ai_chat_messages";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "feedback_consultation_id_fkey";
            columns: ["consultation_id"];
            isOneToOne: false;
            referencedRelation: "consultations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "feedback_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          amount_paise: number;
          booking_id: string | null;
          created_at: string;
          currency: string;
          description: string;
          id: string;
          idempotency_key: string | null;
          method: Database["public"]["Enums"]["payment_method"];
          paid_at: string | null;
          payment_code: string | null;
          provider: string;
          provider_order_id: string;
          provider_payment_id: string | null;
          purpose: Database["public"]["Enums"]["payment_purpose"];
          raw_payload: Json | null;
          status: Database["public"]["Enums"]["payment_status"];
          subscription_id: string | null;
          updated_at: string;
          user_id: string;
          webhook_event_id: string | null;
          webhook_verified: boolean;
        };
        Insert: {
          amount_paise: number;
          booking_id?: string | null;
          created_at?: string;
          currency?: string;
          description: string;
          id?: string;
          idempotency_key?: string | null;
          method?: Database["public"]["Enums"]["payment_method"];
          paid_at?: string | null;
          payment_code?: string | null;
          provider?: string;
          provider_order_id: string;
          provider_payment_id?: string | null;
          purpose: Database["public"]["Enums"]["payment_purpose"];
          raw_payload?: Json | null;
          status?: Database["public"]["Enums"]["payment_status"];
          subscription_id?: string | null;
          updated_at?: string;
          user_id: string;
          webhook_event_id?: string | null;
          webhook_verified?: boolean;
        };
        Update: {
          amount_paise?: number;
          booking_id?: string | null;
          created_at?: string;
          currency?: string;
          description?: string;
          id?: string;
          idempotency_key?: string | null;
          method?: Database["public"]["Enums"]["payment_method"];
          paid_at?: string | null;
          payment_code?: string | null;
          provider?: string;
          provider_order_id?: string;
          provider_payment_id?: string | null;
          purpose?: Database["public"]["Enums"]["payment_purpose"];
          raw_payload?: Json | null;
          status?: Database["public"]["Enums"]["payment_status"];
          subscription_id?: string | null;
          updated_at?: string;
          user_id?: string;
          webhook_event_id?: string | null;
          webhook_verified?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "payments_booking_id_fkey";
            columns: ["booking_id"];
            isOneToOne: false;
            referencedRelation: "bookings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_subscription_id_fkey";
            columns: ["subscription_id"];
            isOneToOne: false;
            referencedRelation: "subscriptions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      practice_areas: {
        Row: {
          created_at: string;
          description_en: string;
          description_hi: string;
          id: string;
          is_active: boolean;
          key_statutes: string[];
          slug: string;
          sort_order: number;
          starting_fee: number;
          title_en: string;
          title_hi: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description_en: string;
          description_hi: string;
          id?: string;
          is_active?: boolean;
          key_statutes?: string[];
          slug: string;
          sort_order?: number;
          starting_fee: number;
          title_en: string;
          title_hi: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description_en?: string;
          description_hi?: string;
          id?: string;
          is_active?: boolean;
          key_statutes?: string[];
          slug?: string;
          sort_order?: number;
          starting_fee?: number;
          title_en?: string;
          title_hi?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          aadhaar_hash: string | null;
          aadhaar_last4: string | null;
          city: string;
          created_at: string;
          dob: string | null;
          email: string | null;
          full_name: string;
          id: string;
          is_adult: boolean;
          kyc_status: Database["public"]["Enums"]["kyc_status"];
          kyc_verified_at: string | null;
          legacy_id: string | null;
          phone: string | null;
          preferred_language: string;
          role: Database["public"]["Enums"]["user_role"];
          state: string;
          updated_at: string;
        };
        Insert: {
          aadhaar_hash?: string | null;
          aadhaar_last4?: string | null;
          city?: string;
          created_at?: string;
          dob?: string | null;
          email?: string | null;
          full_name: string;
          id: string;
          is_adult?: boolean;
          kyc_status?: Database["public"]["Enums"]["kyc_status"];
          kyc_verified_at?: string | null;
          legacy_id?: string | null;
          phone?: string | null;
          preferred_language?: string;
          role?: Database["public"]["Enums"]["user_role"];
          state?: string;
          updated_at?: string;
        };
        Update: {
          aadhaar_hash?: string | null;
          aadhaar_last4?: string | null;
          city?: string;
          created_at?: string;
          dob?: string | null;
          email?: string | null;
          full_name?: string;
          id?: string;
          is_adult?: boolean;
          kyc_status?: Database["public"]["Enums"]["kyc_status"];
          kyc_verified_at?: string | null;
          legacy_id?: string | null;
          phone?: string | null;
          preferred_language?: string;
          role?: Database["public"]["Enums"]["user_role"];
          state?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          amount_inr: number;
          assigned_advocate_id: string;
          billing_cycle: string;
          cancelled_at: string | null;
          created_at: string;
          free_consultations_remaining: number;
          id: string;
          plan_id: Database["public"]["Enums"]["subscription_plan"];
          plan_name: string;
          renews_at: string | null;
          started_at: string | null;
          status: Database["public"]["Enums"]["subscription_status"];
          updated_at: string;
          user_id: string;
        };
        Insert: {
          amount_inr: number;
          assigned_advocate_id: string;
          billing_cycle: string;
          cancelled_at?: string | null;
          created_at?: string;
          free_consultations_remaining?: number;
          id?: string;
          plan_id: Database["public"]["Enums"]["subscription_plan"];
          plan_name: string;
          renews_at?: string | null;
          started_at?: string | null;
          status?: Database["public"]["Enums"]["subscription_status"];
          updated_at?: string;
          user_id: string;
        };
        Update: {
          amount_inr?: number;
          assigned_advocate_id?: string;
          billing_cycle?: string;
          cancelled_at?: string | null;
          created_at?: string;
          free_consultations_remaining?: number;
          id?: string;
          plan_id?: Database["public"]["Enums"]["subscription_plan"];
          plan_name?: string;
          renews_at?: string | null;
          started_at?: string | null;
          status?: Database["public"]["Enums"]["subscription_status"];
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subscriptions_assigned_advocate_id_fkey";
            columns: ["assigned_advocate_id"];
            isOneToOne: false;
            referencedRelation: "advocates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      current_advocate_id: {
        Args: Record<PropertyKey, never>;
        Returns: string | null;
      };
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      advocate_availability: "available" | "in-call" | "offline";
      advocate_verification_status: "pending" | "verified" | "suspended" | "rejected";
      booking_status:
        | "pending_payment"
        | "scheduled"
        | "in_call"
        | "completed"
        | "cancelled"
        | "refunded";
      chat_sender: "user" | "assistant" | "system";
      chat_status: "active" | "escalated" | "resolved";
      feedback_rating: "helpful" | "not-satisfied";
      feedback_target: "ai_message" | "consultation" | "platform";
      kyc_status: "unverified" | "pending" | "verified" | "rejected";
      payment_method: "upi" | "card" | "netbanking" | "wallet" | "retainer";
      payment_purpose: "consultation" | "subscription";
      payment_status: "created" | "authorized" | "captured" | "failed" | "refunded";
      slot_status: "open" | "reserved" | "booked" | "blocked";
      subscription_plan: "monthly-retainer" | "yearly-retainer";
      subscription_status: "pending" | "active" | "past_due" | "cancelled" | "expired";
      user_role: "citizen" | "advocate" | "admin";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never;
