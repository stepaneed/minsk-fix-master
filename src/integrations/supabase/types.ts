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
      articles: {
        Row: {
          alt: string | null
          body: string | null
          created_at: string
          edit_params: Json | null
          excerpt: string | null
          id: string
          image_url: string | null
          is_active: boolean
          original_url: string | null
          published_at: string | null
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          body?: string | null
          created_at?: string
          edit_params?: Json | null
          excerpt?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          original_url?: string | null
          published_at?: string | null
          slug: string
          title: string
        }
        Update: {
          alt?: string | null
          body?: string | null
          created_at?: string
          edit_params?: Json | null
          excerpt?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          original_url?: string | null
          published_at?: string | null
          slug?: string
          title?: string
        }
        Relationships: []
      }
      brands: {
        Row: {
          alt: string | null
          created_at: string
          edit_params: Json | null
          id: string
          is_active: boolean
          logo_fit: string | null
          logo_scale: number
          logo_url: string | null
          original_url: string | null
          slug: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          created_at?: string
          edit_params?: Json | null
          id?: string
          is_active?: boolean
          logo_fit?: string | null
          logo_scale?: number
          logo_url?: string | null
          original_url?: string | null
          slug: string
          sort_order?: number
          title: string
        }
        Update: {
          alt?: string | null
          created_at?: string
          edit_params?: Json | null
          id?: string
          is_active?: boolean
          logo_fit?: string | null
          logo_scale?: number
          logo_url?: string | null
          original_url?: string | null
          slug?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      discounts: {
        Row: {
          alt: string | null
          benefit: string | null
          conditions: string | null
          created_at: string
          description: string | null
          edit_params: Json | null
          expires_at: string | null
          id: string
          image_url: string | null
          is_active: boolean
          is_featured: boolean
          original_url: string | null
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          benefit?: string | null
          conditions?: string | null
          created_at?: string
          description?: string | null
          edit_params?: Json | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_featured?: boolean
          original_url?: string | null
          sort_order?: number
          title: string
        }
        Update: {
          alt?: string | null
          benefit?: string | null
          conditions?: string | null
          created_at?: string
          description?: string | null
          edit_params?: Json | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_featured?: boolean
          original_url?: string | null
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      error_codes: {
        Row: {
          brand_id: string | null
          cause: string | null
          code: string
          created_at: string
          id: string
          is_active: boolean
          meaning: string
          service_type_id: string | null
          solution: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_id?: string | null
          cause?: string | null
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          meaning: string
          service_type_id?: string | null
          solution?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          brand_id?: string | null
          cause?: string | null
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          meaning?: string
          service_type_id?: string | null
          solution?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "error_codes_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "error_codes_service_type_id_fkey"
            columns: ["service_type_id"]
            isOneToOne: false
            referencedRelation: "service_types"
            referencedColumns: ["id"]
          },
        ]
      }
      extra_services: {
        Row: {
          alt: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          edit_params: Json | null
          icon_alt: string | null
          icon_edit_params: Json | null
          icon_original_url: string | null
          icon_url: string | null
          id: string
          is_active: boolean
          kind: string
          original_url: string | null
          settings: NonNullable<Json>
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          edit_params?: Json | null
          icon_alt?: string | null
          icon_edit_params?: Json | null
          icon_original_url?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean
          kind: string
          original_url?: string | null
          settings?: NonNullable<Json>
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          alt?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          edit_params?: Json | null
          icon_alt?: string | null
          icon_edit_params?: Json | null
          icon_original_url?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          original_url?: string | null
          settings?: NonNullable<Json>
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      faq: {
        Row: {
          answer: string
          category: string | null
          created_at: string
          id: string
          is_active: boolean
          question: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          answer: string
          category?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          question: string
          sort_order?: number
        }
        Update: {
          answer?: string
          category?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          question?: string
          sort_order?: number
        }
        Relationships: []
      }
      media: {
        Row: {
          alt: string | null
          content_type: string
          created_at: string
          data: string
          edit_params: Json | null
          filename: string
          id: string
          image_url: string | null
          original_url: string | null
          size: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          content_type?: string
          created_at?: string
          data: string
          edit_params?: Json | null
          filename: string
          id?: string
          image_url?: string | null
          original_url?: string | null
          size?: number
          updated_at?: string
        }
        Update: {
          alt?: string | null
          content_type?: string
          created_at?: string
          data?: string
          edit_params?: Json | null
          filename?: string
          id?: string
          image_url?: string | null
          original_url?: string | null
          size?: number
          updated_at?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string | null
          created_at: string
          date: string | null
          description: string | null
          extra_service_id: string | null
          id: string
          name: string
          phone: string
          product_id: string | null
          status: string
          telegram_sent: boolean
          time: string | null
          type_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          extra_service_id?: string | null
          id?: string
          name: string
          phone: string
          product_id?: string | null
          status?: string
          telegram_sent?: boolean
          time?: string | null
          type_id?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          extra_service_id?: string | null
          id?: string
          name?: string
          phone?: string
          product_id?: string | null
          status?: string
          telegram_sent?: boolean
          time?: string | null
          type_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_extra_service_id_fkey"
            columns: ["extra_service_id"]
            isOneToOne: false
            referencedRelation: "extra_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_type_id_fkey"
            columns: ["type_id"]
            isOneToOne: false
            referencedRelation: "service_types"
            referencedColumns: ["id"]
          },
        ]
      }
      prices: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          kind: string
          price_from: number | null
          price_to: number | null
          service_type_id: string | null
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          price_from?: number | null
          price_to?: number | null
          service_type_id?: string | null
          sort_order?: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          price_from?: number | null
          price_to?: number | null
          service_type_id?: string | null
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "prices_service_type_id_fkey"
            columns: ["service_type_id"]
            isOneToOne: false
            referencedRelation: "service_types"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt: string | null
          created_at: string
          edit_params: Json | null
          id: string
          original_url: string | null
          product_id: string
          role: string
          sort_order: number
          url: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          created_at?: string
          edit_params?: Json | null
          id?: string
          original_url?: string | null
          product_id: string
          role?: string
          sort_order?: number
          url: string
        }
        Update: {
          alt?: string | null
          created_at?: string
          edit_params?: Json | null
          id?: string
          original_url?: string | null
          product_id?: string
          role?: string
          sort_order?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          old_price: number | null
          price: number | null
          service_id: string
          slug: string
          sort_order: number
          stock: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          old_price?: number | null
          price?: number | null
          service_id: string
          slug: string
          sort_order?: number
          stock?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          old_price?: number | null
          price?: number | null
          service_id?: string
          slug?: string
          sort_order?: number
          stock?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "extra_services"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          alt: string | null
          benefit: string | null
          conditions: string | null
          created_at: string
          description: string | null
          edit_params: Json | null
          expires_at: string | null
          id: string
          image_url: string | null
          is_active: boolean
          is_featured: boolean
          original_url: string | null
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          benefit?: string | null
          conditions?: string | null
          created_at?: string
          description?: string | null
          edit_params?: Json | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_featured?: boolean
          original_url?: string | null
          sort_order?: number
          title: string
        }
        Update: {
          alt?: string | null
          benefit?: string | null
          conditions?: string | null
          created_at?: string
          description?: string | null
          edit_params?: Json | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_featured?: boolean
          original_url?: string | null
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          created_at: string
          id: string
          key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
        }
        Relationships: []
      }
      service_types: {
        Row: {
          alt: string | null
          category: string
          cover_url: string | null
          created_at: string
          description: string | null
          edit_params: Json | null
          icon_alt: string | null
          icon_edit_params: Json | null
          icon_original_url: string | null
          icon_url: string | null
          id: string
          is_active: boolean
          original_url: string | null
          slug: string
          sort_order: number
          title: string
          title_genitive: string | null
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          category?: string
          cover_url?: string | null
          created_at?: string
          description?: string | null
          edit_params?: Json | null
          icon_alt?: string | null
          icon_edit_params?: Json | null
          icon_original_url?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean
          original_url?: string | null
          slug: string
          sort_order?: number
          title: string
          title_genitive?: string | null
        }
        Update: {
          alt?: string | null
          category?: string
          cover_url?: string | null
          created_at?: string
          description?: string | null
          edit_params?: Json | null
          icon_alt?: string | null
          icon_edit_params?: Json | null
          icon_original_url?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean
          original_url?: string | null
          slug?: string
          sort_order?: number
          title?: string
          title_genitive?: string | null
        }
        Relationships: []
      }
      settings: {
        Row: {
          key: string
          updated_at: string
          value: Json | null
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: Json | null
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      image_editor_url_in_use: {
        Args: { image_url_to_check: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
