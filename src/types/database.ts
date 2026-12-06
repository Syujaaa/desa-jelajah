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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      aktivitas: {
        Row: {
          durasi_jam: number
          harga: number
          id_aktivitas: number
          min_umur: number
          nama_aktivitas: string
          tingkat_kesulitan: string
        }
        ComputedFields: never
        Insert: {
          durasi_jam: number
          harga: number
          id_aktivitas?: never
          min_umur?: number
          nama_aktivitas: string
          tingkat_kesulitan: string
        }
        Update: {
          durasi_jam?: number
          harga?: number
          id_aktivitas?: never
          min_umur?: number
          nama_aktivitas?: string
          tingkat_kesulitan?: string
        }
        Relationships: []
      }
      aktivitas_kategori: {
        Row: {
          id_aktivitas: number
          id_kategori: number
        }
        ComputedFields: never
        Insert: {
          id_aktivitas: number
          id_kategori: number
        }
        Update: {
          id_aktivitas?: number
          id_kategori?: number
        }
        Relationships: [
          {
            foreignKeyName: "aktivitas_kategori_id_aktivitas_fkey"
            columns: ["id_aktivitas"]
            isOneToOne: false
            referencedRelation: "aktivitas"
            referencedColumns: ["id_aktivitas"]
          },
          {
            foreignKeyName: "aktivitas_kategori_id_kategori_fkey"
            columns: ["id_kategori"]
            isOneToOne: false
            referencedRelation: "kategori"
            referencedColumns: ["id_kategori"]
          },
        ]
      }
      aturan_kuota: {
        Row: {
          alasan_konservasi: string | null
          id_aktivitas: number
          id_aturan: number
          kapasitas_dasar: number
          pengali_musim: number
          tutup_mulai: string | null
          tutup_selesai: string | null
        }
        ComputedFields: never
        Insert: {
          alasan_konservasi?: string | null
          id_aktivitas: number
          id_aturan?: never
          kapasitas_dasar: number
          pengali_musim?: number
          tutup_mulai?: string | null
          tutup_selesai?: string | null
        }
        Update: {
          alasan_konservasi?: string | null
          id_aktivitas?: number
          id_aturan?: never
          kapasitas_dasar?: number
          pengali_musim?: number
          tutup_mulai?: string | null
          tutup_selesai?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aturan_kuota_id_aktivitas_fkey"
            columns: ["id_aktivitas"]
            isOneToOne: false
            referencedRelation: "aktivitas"
            referencedColumns: ["id_aktivitas"]
          },
        ]
      }
      bagi_hasil: {
        Row: {
          id_bagi: number
          id_booking: number
          id_kas: number | null
          id_warga: number | null
          nominal: number
          peran: string
          persen: number
        }
        ComputedFields: never
        Insert: {
          id_bagi?: never
          id_booking: number
          id_kas?: number | null
          id_warga?: number | null
          nominal: number
          peran: string
          persen: number
        }
        Update: {
          id_bagi?: never
          id_booking?: number
          id_kas?: number | null
          id_warga?: number | null
          nominal?: number
          peran?: string
          persen?: number
        }
        Relationships: [
          {
            foreignKeyName: "bagi_hasil_id_booking_fkey"
            columns: ["id_booking"]
            isOneToOne: false
            referencedRelation: "booking"
            referencedColumns: ["id_booking"]
          },
          {
            foreignKeyName: "bagi_hasil_id_kas_fkey"
            columns: ["id_kas"]
            isOneToOne: false
            referencedRelation: "kas_desa"
            referencedColumns: ["id_kas"]
          },
          {
            foreignKeyName: "bagi_hasil_id_warga_fkey"
            columns: ["id_warga"]
            isOneToOne: false
            referencedRelation: "warga"
            referencedColumns: ["id_warga"]
          },
        ]
      }
      booking: {
        Row: {
          dibuat_pada: string
          id_booking: number
          id_paket: number
          id_pemandu: number | null
          id_wisatawan: number
          jml_peserta: number
          status_bayar: string
          tgl_kunjungan: string
          total_bayar: number
        }
        ComputedFields: never
        Insert: {
          dibuat_pada?: string
          id_booking?: never
          id_paket: number
          id_pemandu?: number | null
          id_wisatawan: number
          jml_peserta: number
          status_bayar?: string
          tgl_kunjungan: string
          total_bayar: number
        }
        Update: {
          dibuat_pada?: string
          id_booking?: never
          id_paket?: number
          id_pemandu?: number | null
          id_wisatawan?: number
          jml_peserta?: number
          status_bayar?: string
          tgl_kunjungan?: string
          total_bayar?: number
        }
        Relationships: [
          {
            foreignKeyName: "booking_id_paket_fkey"
            columns: ["id_paket"]
            isOneToOne: false
            referencedRelation: "paket_wisata"
            referencedColumns: ["id_paket"]
          },
          {
            foreignKeyName: "booking_id_pemandu_fkey"
            columns: ["id_pemandu"]
            isOneToOne: false
            referencedRelation: "pemandu"
            referencedColumns: ["id_pemandu"]
          },
          {
            foreignKeyName: "booking_id_wisatawan_fkey"
            columns: ["id_wisatawan"]
            isOneToOne: false
            referencedRelation: "wisatawan"
            referencedColumns: ["id_wisatawan"]
          },
        ]
      }
      booking_homestay: {
        Row: {
          check_in: string
          check_out: string
          id_booking: number
          id_homestay: number
        }
        ComputedFields: never
        Insert: {
          check_in: string
          check_out: string
          id_booking: number
          id_homestay: number
        }
        Update: {
          check_in?: string
          check_out?: string
          id_booking?: number
          id_homestay?: number
        }
        Relationships: [
          {
            foreignKeyName: "booking_homestay_id_booking_fkey"
            columns: ["id_booking"]
            isOneToOne: false
            referencedRelation: "booking"
            referencedColumns: ["id_booking"]
          },
          {
            foreignKeyName: "booking_homestay_id_homestay_fkey"
            columns: ["id_homestay"]
            isOneToOne: false
            referencedRelation: "homestay"
            referencedColumns: ["id_homestay"]
          },
        ]
      }
      desa: {
        Row: {
          deskripsi: string | null
          id_desa: number
          kabupaten: string
          nama_desa: string
        }
        ComputedFields: never
        Insert: {
          deskripsi?: string | null
          id_desa?: never
          kabupaten: string
          nama_desa: string
        }
        Update: {
          deskripsi?: string | null
          id_desa?: never
          kabupaten?: string
          nama_desa?: string
        }
        Relationships: []
      }
      homestay: {
        Row: {
          harga_malam: number
          id_homestay: number
          id_warga: number
          kapasitas: number
          nama_homestay: string
        }
        ComputedFields: never
        Insert: {
          harga_malam: number
          id_homestay?: never
          id_warga: number
          kapasitas: number
          nama_homestay: string
        }
        Update: {
          harga_malam?: number
          id_homestay?: never
          id_warga?: number
          kapasitas?: number
          nama_homestay?: string
        }
        Relationships: [
          {
            foreignKeyName: "homestay_id_warga_fkey"
            columns: ["id_warga"]
            isOneToOne: false
            referencedRelation: "warga"
            referencedColumns: ["id_warga"]
          },
        ]
      }
      kas_desa: {
        Row: {
          id_desa: number
          id_kas: number
          saldo: number
        }
        ComputedFields: never
        Insert: {
          id_desa: number
          id_kas?: never
          saldo?: number
        }
        Update: {
          id_desa?: number
          id_kas?: never
          saldo?: number
        }
        Relationships: [
          {
            foreignKeyName: "kas_desa_id_desa_fkey"
            columns: ["id_desa"]
            isOneToOne: true
            referencedRelation: "desa"
            referencedColumns: ["id_desa"]
          },
        ]
      }
      kategori: {
        Row: {
          id_kategori: number
          nama_kategori: string
        }
        ComputedFields: never
        Insert: {
          id_kategori?: never
          nama_kategori: string
        }
        Update: {
          id_kategori?: never
          nama_kategori?: string
        }
        Relationships: []
      }
      paket_aktivitas: {
        Row: {
          id_aktivitas: number
          id_paket: number
          urutan: number
        }
        ComputedFields: never
        Insert: {
          id_aktivitas: number
          id_paket: number
          urutan: number
        }
        Update: {
          id_aktivitas?: number
          id_paket?: number
          urutan?: number
        }
        Relationships: [
          {
            foreignKeyName: "paket_aktivitas_id_aktivitas_fkey"
            columns: ["id_aktivitas"]
            isOneToOne: false
            referencedRelation: "aktivitas"
            referencedColumns: ["id_aktivitas"]
          },
          {
            foreignKeyName: "paket_aktivitas_id_paket_fkey"
            columns: ["id_paket"]
            isOneToOne: false
            referencedRelation: "paket_wisata"
            referencedColumns: ["id_paket"]
          },
        ]
      }
      paket_wisata: {
        Row: {
          durasi_hari: number
          harga_total: number
          id_desa: number
          id_paket: number
          nama_paket: string
        }
        ComputedFields: never
        Insert: {
          durasi_hari: number
          harga_total: number
          id_desa: number
          id_paket?: never
          nama_paket: string
        }
        Update: {
          durasi_hari?: number
          harga_total?: number
          id_desa?: number
          id_paket?: never
          nama_paket?: string
        }
        Relationships: [
          {
            foreignKeyName: "paket_wisata_id_desa_fkey"
            columns: ["id_desa"]
            isOneToOne: false
            referencedRelation: "desa"
            referencedColumns: ["id_desa"]
          },
        ]
      }
      pemandu: {
        Row: {
          bahasa: string
          deskripsi: string | null
          id_pemandu: number
          id_warga: number
          tarif_harian: number
        }
        ComputedFields: never
        Insert: {
          bahasa: string
          deskripsi?: string | null
          id_pemandu?: never
          id_warga: number
          tarif_harian: number
        }
        Update: {
          bahasa?: string
          deskripsi?: string | null
          id_pemandu?: never
          id_warga?: number
          tarif_harian?: number
        }
        Relationships: [
          {
            foreignKeyName: "pemandu_id_warga_fkey"
            columns: ["id_warga"]
            isOneToOne: true
            referencedRelation: "warga"
            referencedColumns: ["id_warga"]
          },
        ]
      }
      pemandu_aktivitas: {
        Row: {
          id_aktivitas: number
          id_pemandu: number
          level_keahlian: string
        }
        ComputedFields: never
        Insert: {
          id_aktivitas: number
          id_pemandu: number
          level_keahlian: string
        }
        Update: {
          id_aktivitas?: number
          id_pemandu?: number
          level_keahlian?: string
        }
        Relationships: [
          {
            foreignKeyName: "pemandu_aktivitas_id_aktivitas_fkey"
            columns: ["id_aktivitas"]
            isOneToOne: false
            referencedRelation: "aktivitas"
            referencedColumns: ["id_aktivitas"]
          },
          {
            foreignKeyName: "pemandu_aktivitas_id_pemandu_fkey"
            columns: ["id_pemandu"]
            isOneToOne: false
            referencedRelation: "pemandu"
            referencedColumns: ["id_pemandu"]
          },
        ]
      }
      ulasan: {
        Row: {
          dibuat_pada: string
          id_booking: number
          id_ulasan: number
          komentar: string | null
          rating: number
        }
        ComputedFields: never
        Insert: {
          dibuat_pada?: string
          id_booking: number
          id_ulasan?: never
          komentar?: string | null
          rating: number
        }
        Update: {
          dibuat_pada?: string
          id_booking?: number
          id_ulasan?: never
          komentar?: string | null
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "ulasan_id_booking_fkey"
            columns: ["id_booking"]
            isOneToOne: false
            referencedRelation: "booking"
            referencedColumns: ["id_booking"]
          },
        ]
      }
      warga: {
        Row: {
          id_desa: number
          id_warga: number
          nama: string
          no_hp: string | null
          peran: string
        }
        ComputedFields: never
        Insert: {
          id_desa: number
          id_warga?: never
          nama: string
          no_hp?: string | null
          peran: string
        }
        Update: {
          id_desa?: number
          id_warga?: never
          nama?: string
          no_hp?: string | null
          peran?: string
        }
        Relationships: [
          {
            foreignKeyName: "warga_id_desa_fkey"
            columns: ["id_desa"]
            isOneToOne: false
            referencedRelation: "desa"
            referencedColumns: ["id_desa"]
          },
        ]
      }
      wisatawan: {
        Row: {
          email: string
          id_wisatawan: number
          nama: string
          no_hp: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          id_wisatawan?: never
          nama: string
          no_hp?: string | null
        }
        Update: {
          email?: string
          id_wisatawan?: never
          nama?: string
          no_hp?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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

