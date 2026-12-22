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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          entity: string
          entity_id: string
          id: string
          previous_data: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          entity: string
          entity_id: string
          id?: string
          previous_data?: Json | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          entity?: string
          entity_id?: string
          id?: string
          previous_data?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          body: string
          button_label: string
          button_link: string
          ends_at: string | null
          id: string
          image: string
          mobile_image: string
          published: boolean
          starts_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          button_label?: string
          button_link?: string
          ends_at?: string | null
          id?: string
          image?: string
          mobile_image?: string
          published?: boolean
          starts_at?: string | null
          title: string
        }
        Update: {
          body?: string
          button_label?: string
          button_link?: string
          ends_at?: string | null
          id?: string
          image?: string
          mobile_image?: string
          published?: boolean
          starts_at?: string | null
          title?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          body: string
          category: string
          created_at: string
          deleted_at: string | null
          description: string
          id: string
          image: string
          published: boolean
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          category?: string
          created_at?: string
          deleted_at?: string | null
          description?: string
          id?: string
          image?: string
          published?: boolean
          slug: string
          title: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          deleted_at?: string | null
          description?: string
          id?: string
          image?: string
          published?: boolean
          slug?: string
          title?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string
          processed: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string
          processed?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string
          processed?: boolean
        }
        Relationships: []
      }
      media_library: {
        Row: {
          created_at: string
          folder: string
          id: string
          mime_type: string
          name: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          folder?: string
          id?: string
          mime_type?: string
          name: string
          url: string
        }
        Update: {
          created_at?: string
          folder?: string
          id?: string
          mime_type?: string
          name?: string
          url?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          name: string
          order_id: string
          product_id: string | null
          quantity: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          order_id: string
          product_id?: string | null
          quantity: number
          unit_price: number
        }
        Update: {
          id?: string
          name?: string
          order_id?: string
          product_id?: string | null
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          created_at: string
          customer_name: string
          delivery_method: string
          id: string
          instructions: string
          neighborhood: string
          number: string
          payment_method: string
          phone: string
          status: string
          total: number
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          address: string
          created_at?: string
          customer_name: string
          delivery_method?: string
          id?: string
          instructions?: string
          neighborhood?: string
          number: string
          payment_method?: string
          phone: string
          status?: string
          total: number
          whatsapp?: string
        }
        Update: {
          address?: string
          created_at?: string
          customer_name?: string
          delivery_method?: string
          id?: string
          instructions?: string
          neighborhood?: string
          number?: string
          payment_method?: string
          phone?: string
          status?: string
          total?: number
          whatsapp?: string
        }
        Relationships: []
      }
      page_sections: {
        Row: {
          body: string
          button_label: string
          button_link: string
          id: string
          image: string
          kind: string
          page_id: string
          settings: NonNullable<Json>
          sort_order: number
          subtitle: string
          title: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          body?: string
          button_label?: string
          button_link?: string
          id?: string
          image?: string
          kind?: string
          page_id: string
          settings?: NonNullable<Json>
          sort_order?: number
          subtitle?: string
          title?: string
          visible?: boolean
        }
        Update: {
          body?: string
          button_label?: string
          button_link?: string
          id?: string
          image?: string
          kind?: string
          page_id?: string
          settings?: NonNullable<Json>
          sort_order?: number
          subtitle?: string
          title?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "page_sections_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          deleted_at: string | null
          description: string
          id: string
          in_menu: boolean
          menu_order: number
          published: boolean
          seo_title: string
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          deleted_at?: string | null
          description?: string
          id?: string
          in_menu?: boolean
          menu_order?: number
          published?: boolean
          seo_title?: string
          slug: string
          title: string
        }
        Update: {
          deleted_at?: string | null
          description?: string
          id?: string
          in_menu?: boolean
          menu_order?: number
          published?: boolean
          seo_title?: string
          slug?: string
          title?: string
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          description: string
          id: string
          image: string
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          description?: string
          id?: string
          image?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          description?: string
          id?: string
          image?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      products: {
        Row: {
          available: boolean
          category_id: string | null
          created_at: string
          deleted_at: string | null
          description: string
          featured: boolean
          id: string
          image: string
          images: NonNullable<Json>
          name: string
          price: number | null
          promotional_price: number | null
          published: boolean
          slug: string
          stock: number | null
          unit: string
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          category_id?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string
          featured?: boolean
          id?: string
          image?: string
          images?: NonNullable<Json>
          name: string
          price?: number | null
          promotional_price?: number | null
          published?: boolean
          slug: string
          stock?: number | null
          unit?: string
        }
        Update: {
          available?: boolean
          category_id?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string
          featured?: boolean
          id?: string
          image?: string
          images?: NonNullable<Json>
          name?: string
          price?: number | null
          promotional_price?: number | null
          published?: boolean
          slug?: string
          stock?: number | null
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          data: NonNullable<Json>
          id: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id?: string
        }
        Update: {
          data?: NonNullable<Json>
          id?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          body: string
          id: string
          name: string
          published: boolean
          rating: number
        }
        ComputedFields: never
        Insert: {
          body?: string
          id?: string
          name: string
          published?: boolean
          rating?: number
        }
        Update: {
          body?: string
          id?: string
          name?: string
          published?: boolean
          rating?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      create_order: { Args: { payload: Json }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "admin"
        | "catalog_manager"
        | "order_manager"
        | "editor"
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
      app_role: [
        "super_admin",
        "admin",
        "catalog_manager",
        "order_manager",
        "editor",
      ],
    },
  },
} as const
