export type AppRole = "admin" | "user";
export type KycStatus = "pending" | "approved" | "rejected";
export type PartnerAccountStatus =
  | "pending_verification"
  | "verified"
  | "rejected";
  
export type KycProfileRow = {
  user_id: string;
  email: string | null;
  nama: string | null;
  telepon: string | null;
  nik: string | null;
  tempat_lahir: string | null;
  tanggal_lahir: string | null;
  pekerjaan: string | null;
  kyc_status: KycStatus;
  rejection_reason: string | null;
  face_score: number | null;
  ktp_path: string | null;
  selfie_path: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
};

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      partner_accounts: Table<
  {
    id: string;
    user_id: string;
    partner_id: string;
    status: PartnerAccountStatus;
    created_at: string;
    updated_at: string;
  },
  {
    id?: string;
    user_id: string;
    partner_id: string;
    status?: PartnerAccountStatus;
    created_at?: string;
    updated_at?: string;
  }
>;
      kyc_profiles: Table<KycProfileRow, Partial<KycProfileRow> & Pick<KycProfileRow, "user_id">>;
      kyc_reviews: Table<
        {
          id: string;
          user_id: string;
          admin_id: string;
          action: string;
          reason: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          admin_id: string;
          action: string;
          reason?: string | null;
          created_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      has_role: { Args: { _user_id: string; _role: AppRole }; Returns: boolean };
    };
    Enums: {
  app_role: AppRole;
  kyc_status: KycStatus;
  partner_account_status: PartnerAccountStatus;
};
    CompositeTypes: Record<string, never>;
  };
}
