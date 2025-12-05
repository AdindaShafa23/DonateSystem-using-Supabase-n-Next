// Auto-generated database types (placeholder)
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string
          role: "admin" | "donor"
          created_at: string
          updated_at: string
        }
      }
      campaigns: {
        Row: {
          id: string
          admin_id: string
          title: string
          description: string
          target_amount: number
          current_amount: number
          status: string
          image_url: string | null
          created_at: string
          updated_at: string
        }
      }
      donations: {
        Row: {
          id: string
          campaign_id: string
          donor_id: string
          amount: number
          donor_message: string | null
          created_at: string
        }
      }
      transactions: {
        Row: {
          id: string
          donation_id: string | null
          user_id: string
          transaction_type: string
          status: string
          amount: number
          metadata: Record<string, any> | null
          created_at: string
          updated_at: string
        }
      }
    }
  }
}
