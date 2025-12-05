// Donation business logic with error handling

import { createClient } from "@/lib/supabase/server"
import { validateDonation } from "@/lib/validation"
import type { Database } from "@/types/database.types"

type Donation = Database["public"]["Tables"]["donations"]["Row"]

export class DonationError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message)
    this.name = "DonationError"
  }
}

export async function createDonation(
  campaignId: string,
  donorId: string,
  data: {
    amount: number
    message?: string
  },
): Promise<Donation> {
  const validation = validateDonation(data)
  if (!validation.valid) {
    throw new DonationError("VALIDATION_ERROR", JSON.stringify(validation.errors))
  }

  const supabase = await createClient()

  const { data: campaign, error: campaignError } = await supabase
    .from("campaigns")
    .select()
    .eq("id", campaignId)
    .eq("status", "active")
    .single()

  if (campaignError) {
    throw new DonationError("CAMPAIGN_NOT_FOUND", "Campaign not found or inactive")
  }

  const { data: donation, error } = await supabase
    .from("donations")
    .insert({
      campaign_id: campaignId,
      donor_id: donorId,
      amount: data.amount,
      message: data.message,
    })
    .select()
    .single()

  if (error) {
    throw new DonationError("DB_ERROR", error.message)
  }

  const newAmount = (campaign.current_amount || 0) + data.amount
  await supabase.from("campaigns").update({ current_amount: newAmount }).eq("id", campaignId)

  await supabase.from("transactions").insert({
    donation_id: donation.id,
    status: "completed",
    payment_method: "online",
  })

  return donation
}

export async function getDonations(campaignId: string, limit = 20, offset = 0) {
  const supabase = await createClient()

  const { count } = await supabase
    .from("donations")
    .select("*", { count: "exact", head: true })
    .eq("campaign_id", campaignId)

  const { data, error } = await supabase
    .from("donations")
    .select()
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    throw new DonationError("DB_ERROR", error.message)
  }

  return { donations: data || [], total: count || 0 }
}
