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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      blog_videos: {
        Row: {
          caption: string
          category: string
          created_at: string
          id: string
          sort_order: number
          updated_at: string
          video_id: string
          video_url: string
        }
        Insert: {
          caption: string
          category: string
          created_at?: string
          id?: string
          sort_order?: number
          updated_at?: string
          video_id: string
          video_url: string
        }
        Update: {
          caption?: string
          category?: string
          created_at?: string
          id?: string
          sort_order?: number
          updated_at?: string
          video_id?: string
          video_url?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          created_at: string
          file_type: string
          file_url: string
          id: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          file_type: string
          file_url: string
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          file_type?: string
          file_url?: string
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      artworks: {
        Row: {
          created_at: string
          description: string
          id: string
          image: string | null
          medium: string
          sort_order: number
          title: string
          youtube_url: string | null
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          image?: string | null
          medium?: string
          sort_order?: number
          title: string
          youtube_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image?: string | null
          medium?: string
          sort_order?: number
          title?: string
          youtube_url?: string | null
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      gc_projects: {
        Row: {
          brief: string
          category: string
          cover_image: string | null
          created_at: string
          gallery: Json
          id: string
          location: string
          sections: Json
          sort_order: number
          title: string
          youtube_url: string | null
        }
        Insert: {
          brief?: string
          category?: string
          cover_image?: string | null
          created_at?: string
          gallery?: Json
          id?: string
          location?: string
          sections?: Json
          sort_order?: number
          title: string
          youtube_url?: string | null
        }
        Update: {
          brief?: string
          category?: string
          cover_image?: string | null
          created_at?: string
          gallery?: Json
          id?: string
          location?: string
          sections?: Json
          sort_order?: number
          title?: string
          youtube_url?: string | null
        }
        Relationships: []
      }
      posts: {
        Row: {
          category: string
          content: string
          cover_image: string | null
          created_at: string
          excerpt: string
          id: string
          kind: string
          publish_date: string
          published: boolean
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          kind?: string
          publish_date?: string
          published?: boolean
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          kind?: string
          publish_date?: string
          published?: boolean
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          approach: string
          category: string
          cover_image: string | null
          created_at: string
          description: string
          featured: boolean
          gallery: Json
          id: string
          key_features: string
          location: string
          scope: string
          slug: string
          sort_order: number
          tagline: string
          title: string
          updated_at: string
          year: number | null
          youtube_url: string | null
        }
        Insert: {
          approach?: string
          category?: string
          cover_image?: string | null
          created_at?: string
          description?: string
          featured?: boolean
          gallery?: Json
          id?: string
          key_features?: string
          location?: string
          scope?: string
          slug: string
          sort_order?: number
          tagline?: string
          title: string
          updated_at?: string
          year?: number | null
          youtube_url?: string | null
        }
        Update: {
          approach?: string
          category?: string
          cover_image?: string | null
          created_at?: string
          description?: string
          featured?: boolean
          gallery?: Json
          id?: string
          key_features?: string
          location?: string
          scope?: string
          slug?: string
          sort_order?: number
          tagline?: string
          title?: string
          updated_at?: string
          year?: number | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      services: {
        Row: {
          created_at: string
          full_description: string
          icon: string
          id: string
          short_description: string
          sort_order: number
          title: string
        }
        Insert: {
          created_at?: string
          full_description?: string
          icon?: string
          id?: string
          short_description?: string
          sort_order?: number
          title: string
        }
        Update: {
          created_at?: string
          full_description?: string
          icon?: string
          id?: string
          short_description?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address: string
          email: string
          facebook: string
          id: number
          instagram: string
          linkedin: string
          phone: string
          updated_at: string
          working_hours: string
          youtube: string
        }
        Insert: {
          address?: string
          email?: string
          facebook?: string
          id?: number
          instagram?: string
          linkedin?: string
          phone?: string
          updated_at?: string
          working_hours?: string
          youtube?: string
        }
        Update: {
          address?: string
          email?: string
          facebook?: string
          id?: number
          instagram?: string
          linkedin?: string
          phone?: string
          updated_at?: string
          working_hours?: string
          youtube?: string
        }
        Relationships: []
      }
      stats: {
        Row: {
          icon: string
          id: string
          label: string
          sort_order: number
          value: string
        }
        Insert: {
          icon?: string
          id?: string
          label: string
          sort_order?: number
          value: string
        }
        Update: {
          icon?: string
          id?: string
          label?: string
          sort_order?: number
          value?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
