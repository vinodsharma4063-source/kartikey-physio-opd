export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          appointment_at: string
          created_at: string
          created_by: string | null
          duration_minutes: number
          id: number
          notes: string | null
          patient_id: number | null
          patient_name: string
          phone: string | null
          reason: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          appointment_at: string
          created_at?: string
          created_by?: string | null
          duration_minutes?: number
          id?: never
          notes?: string | null
          patient_id?: number | null
          patient_name: string
          phone?: string | null
          reason?: string | null
          status?: string
        }
        Update: {
          appointment_at?: string
          created_at?: string
          created_by?: string | null
          duration_minutes?: number
          id?: never
          notes?: string | null
          patient_id?: number | null
          patient_name?: string
          phone?: string | null
          reason?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          entity: string
          id: number
          metadata: NonNullable<Json>
          record_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          entity: string
          id?: never
          metadata?: NonNullable<Json>
          record_id?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          entity?: string
          id?: never
          metadata?: NonNullable<Json>
          record_id?: string | null
        }
        Relationships: []
      }
      clinic_settings: {
        Row: {
          setting_key: string
          setting_value: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          setting_key: string
          setting_value: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          setting_key?: string
          setting_value?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      exercise_library: {
        Row: {
          created_at: string
          created_by: string | null
          diagnosis: string
          duration: string | null
          id: number
          instructions_hi: string
          is_published: boolean
          media_path: string | null
          precautions_hi: string | null
          purpose_hi: string | null
          rehab_phase: string
          repetitions: string | null
          starting_position_hi: string | null
          title_hi: string
          updated_at: string
          video_quality: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          diagnosis: string
          duration?: string | null
          id?: never
          instructions_hi: string
          is_published?: boolean
          media_path?: string | null
          precautions_hi?: string | null
          purpose_hi?: string | null
          rehab_phase?: string
          repetitions?: string | null
          starting_position_hi?: string | null
          title_hi: string
          updated_at?: string
          video_quality?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          diagnosis?: string
          duration?: string | null
          id?: never
          instructions_hi?: string
          is_published?: boolean
          media_path?: string | null
          precautions_hi?: string | null
          purpose_hi?: string | null
          rehab_phase?: string
          repetitions?: string | null
          starting_position_hi?: string | null
          title_hi?: string
          updated_at?: string
          video_quality?: string
        }
        Relationships: []
      }
      home_visits: {
        Row: {
          assigned_to: string | null
          created_at: string
          fee: number
          id: number
          notes: string | null
          patient_id: number
          scheduled_at: string | null
          status: string
          treatment: string | null
          visit_date: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          created_at?: string
          fee?: number
          id?: never
          notes?: string | null
          patient_id: number
          scheduled_at?: string | null
          status?: string
          treatment?: string | null
          visit_date?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          fee?: number
          id?: never
          notes?: string | null
          patient_id?: number
          scheduled_at?: string | null
          status?: string
          treatment?: string | null
          visit_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "home_visits_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          completed_sessions: number | null
          created_at: string | null
          id: number
          package_amount: number
          package_name: string
          patient_id: number
          start_date: string | null
          total_sessions: number
        }
        ComputedFields: never
        Insert: {
          completed_sessions?: number | null
          created_at?: string | null
          id?: never
          package_amount: number
          package_name: string
          patient_id: number
          start_date?: string | null
          total_sessions: number
        }
        Update: {
          completed_sessions?: number | null
          created_at?: string | null
          id?: never
          package_amount?: number
          package_name?: string
          patient_id?: number
          start_date?: string | null
          total_sessions?: number
        }
        Relationships: [
          {
            foreignKeyName: "packages_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_exercise_assignments: {
        Row: { assigned_by: string | null; created_at: string; exercise_id: number; id: number; is_active: boolean; patient_id: number; patient_notes_hi: string | null; updated_at: string }
        Insert: { assigned_by?: string | null; created_at?: string; exercise_id: number; id?: never; is_active?: boolean; patient_id: number; patient_notes_hi?: string | null; updated_at?: string }
        Update: { assigned_by?: string | null; created_at?: string; exercise_id?: number; id?: never; is_active?: boolean; patient_id?: number; patient_notes_hi?: string | null; updated_at?: string }
        Relationships: [
          { foreignKeyName: "patient_exercise_assignments_exercise_id_fkey"; columns: ["exercise_id"]; isOneToOne: false; referencedRelation: "exercise_library"; referencedColumns: ["id"] },
          { foreignKeyName: "patient_exercise_assignments_patient_id_fkey"; columns: ["patient_id"]; isOneToOne: false; referencedRelation: "patients"; referencedColumns: ["id"] }
        ]
      }
      patient_portal_access: {
        Row: {
          created_at: string
          created_by: string | null
          device_hash: string | null
          expires_at: string
          id: string
          last_accessed_at: string | null
          max_views: number
          patient_id: number
          revoked_at: string | null
          token_hash: string
          view_count: number
          otp_hash?: string | null
          otp_expires_at?: string | null
          otp_attempts?: number
          otp_consumed_at?: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          device_hash?: string | null
          expires_at: string
          id?: string
          last_accessed_at?: string | null
          max_views?: number
          patient_id: number
          revoked_at?: string | null
          token_hash: string
          view_count?: number
          otp_hash?: string | null
          otp_expires_at?: string | null
          otp_attempts?: number
          otp_consumed_at?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          device_hash?: string | null
          expires_at?: string
          id?: string
          last_accessed_at?: string | null
          max_views?: number
          patient_id?: number
          revoked_at?: string | null
          token_hash?: string
          view_count?: number
          otp_hash?: string | null
          otp_expires_at?: string | null
          otp_attempts?: number
          otp_consumed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_portal_access_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_portal_access_logs: {
        Row: {
          created_at: string
          device_hash: string | null
          event_type: string
          id: number
          ip_hash: string | null
          patient_id: number | null
          portal_access_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_hash?: string | null
          event_type: string
          id?: never
          ip_hash?: string | null
          patient_id?: number | null
          portal_access_id?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          device_hash?: string | null
          event_type?: string
          id?: never
          ip_hash?: string | null
          patient_id?: number | null
          portal_access_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_portal_access_logs_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_portal_access_logs_portal_access_id_fkey"
            columns: ["portal_access_id"]
            isOneToOne: false
            referencedRelation: "patient_portal_access"
            referencedColumns: ["id"]
          },
        ]
      }
      patients: {
        Row: {
          address: string | null
          age: number | null
          created_at: string | null
          diagnosis: string | null
          full_name: string
          gender: string | null
          id: number
          medical_history: string | null
          patient_code: string | null
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          age?: number | null
          created_at?: string | null
          diagnosis?: string | null
          full_name: string
          gender?: string | null
          id?: never
          medical_history?: string | null
          patient_code?: string | null
          phone?: string | null
        }
        Update: {
          address?: string | null
          age?: number | null
          created_at?: string | null
          diagnosis?: string | null
          full_name?: string
          gender?: string | null
          id?: never
          medical_history?: string | null
          patient_code?: string | null
          phone?: string | null
        }
        Relationships: []
      }
      payment_allocations: {
        Row: {
          allocation_type: string
          amount: number
          created_at: string
          home_visit_id: number | null
          id: number
          notes: string | null
          package_id: number | null
          patient_id: number
          payment_id: number
          visit_id: number | null
        }
        Insert: {
          allocation_type: string
          amount: number
          created_at?: string
          home_visit_id?: number | null
          id?: never
          notes?: string | null
          package_id?: number | null
          patient_id: number
          payment_id: number
          visit_id?: number | null
        }
        Update: {
          allocation_type?: string
          amount?: number
          created_at?: string
          home_visit_id?: number | null
          id?: never
          notes?: string | null
          package_id?: number | null
          patient_id?: number
          payment_id?: number
          visit_id?: number | null
        }
        Relationships: [
          { foreignKeyName: "payment_allocations_home_visit_id_fkey"; columns: ["home_visit_id"]; isOneToOne: false; referencedRelation: "home_visits"; referencedColumns: ["id"] },
          { foreignKeyName: "payment_allocations_package_id_fkey"; columns: ["package_id"]; isOneToOne: false; referencedRelation: "packages"; referencedColumns: ["id"] },
          { foreignKeyName: "payment_allocations_patient_id_fkey"; columns: ["patient_id"]; isOneToOne: false; referencedRelation: "patients"; referencedColumns: ["id"] },
          { foreignKeyName: "payment_allocations_payment_id_fkey"; columns: ["payment_id"]; isOneToOne: false; referencedRelation: "payments"; referencedColumns: ["id"] },
          { foreignKeyName: "payment_allocations_visit_id_fkey"; columns: ["visit_id"]; isOneToOne: false; referencedRelation: "visits"; referencedColumns: ["id"] }
        ]
      }
      payments: {
        Row: {
          amount: number
          home_visit_id: number | null
          id: number
          notes: string | null
          package_id: number | null
          patient_id: number
          payment_category: string
          payment_date: string | null
          payment_method: string | null
          visit_id: number | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          home_visit_id?: number | null
          id?: never
          notes?: string | null
          package_id?: number | null
          patient_id: number
          payment_category?: string
          payment_date?: string | null
          payment_method?: string | null
          visit_id?: number | null
        }
        Update: {
          amount?: number
          home_visit_id?: number | null
          id?: never
          notes?: string | null
          package_id?: number | null
          patient_id?: number
          payment_category?: string
          payment_date?: string | null
          payment_method?: string | null
          visit_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_home_visit_id_fkey"
            columns: ["home_visit_id"]
            isOneToOne: false
            referencedRelation: "home_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          created_at: string
          full_name: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      visits: {
        Row: {
          attendance_status: string
          created_at: string | null
          fee: number | null
          id: number
          notes: string | null
          package_id: number | null
          patient_id: number
          session_number: number | null
          treatment: string | null
          visit_date: string | null
        }
        ComputedFields: never
        Insert: {
          attendance_status?: string
          created_at?: string | null
          fee?: number | null
          id?: never
          notes?: string | null
          package_id?: number | null
          patient_id: number
          session_number?: number | null
          treatment?: string | null
          visit_date?: string | null
        }
        Update: {
          attendance_status?: string
          created_at?: string | null
          fee?: number | null
          id?: never
          notes?: string | null
          package_id?: number | null
          patient_id?: number
          session_number?: number | null
          treatment?: string | null
          visit_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visits_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      next_patient_code: { Args: Record<PropertyKey, never>; Returns: string }
      import_clinic_backup: { Args: { p_data: Json }; Returns: Json }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
