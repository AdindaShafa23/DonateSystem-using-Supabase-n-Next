// Campaign business logic with comprehensive error handling

import { createClient } from "@/lib/supabase/server"
import { validateCampaign } from "@/lib/validation"
import type { Database } from "@/types/database.types"

type Campaign = Database["public"]["Tables"]["campaigns"]["Row"]

export class CampaignError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message)
    this.name = "CampaignError"
  }
}

export async function createCampaign(
  adminId: string,
  data: {
    title: string
    description: string
    targetAmount: number
    imageUrl?: string
  },
): Promise<Campaign> {
  const validation = validateCampaign(data)
  if (!validation.valid) {
    throw new CampaignError("VALIDATION_ERROR", JSON.stringify(validation.errors))
  }

  const supabase = await createClient()

  const { data: campaign, error } = await supabase
    .from("campaigns")
    .insert({
      admin_id: adminId,
      title: data.title.trim(),
      description: data.description.trim(),
      target_amount: data.targetAmount,
      image_url: data.imageUrl,
      status: "active",
    })
    .select()
    .single()

  if (error) {
    throw new CampaignError("DB_ERROR", error.message)
  }

  return campaign
}

export async function getCampaign(campaignId: string): Promise<Campaign | null> {
  const supabase = await createClient()

  const { data, error } = await supabase.from("campaigns").select().eq("id", campaignId).eq("status", "active").single()

  if (error) {
    if (error.code === "PGRST116") {
      return null // Not found
    }
    throw new CampaignError("DB_ERROR", error.message)
  }

  return data
}

export async function getCampaigns(limit = 10, offset = 0): Promise<{ campaigns: Campaign[]; total: number }> {
  const supabase = await createClient()

  // Get total count
  const { count } = await supabase.from("campaigns").select("*", { count: "exact", head: true }).eq("status", "active")

  // Get campaigns with pagination
  const { data, error } = await supabase
    .from("campaigns")
    .select()
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    throw new CampaignError("DB_ERROR", error.message)
  }

  return { campaigns: data || [], total: count || 0 }
}

export async function updateCampaign(campaignId: string, adminId: string, data: Partial<Campaign>): Promise<Campaign> {
  const supabase = await createClient()

  // Check ownership
  const { data: campaign, error: fetchError } = await supabase.from("campaigns").select().eq("id", campaignId).single()

  if (fetchError) {
    throw new CampaignError("NOT_FOUND", "Campaign not found")
  }

  if (campaign.admin_id !== adminId) {
    throw new CampaignError("FORBIDDEN", "You do not own this campaign")
  }

  // Validate update data if provided
  if (data.title || data.description || data.target_amount) {
    const validation = validateCampaign({
      title: data.title || campaign.title,
      description: data.description || campaign.description,
      targetAmount: data.target_amount || campaign.target_amount,
    })
    if (!validation.valid) {
      throw new CampaignError("VALIDATION_ERROR", JSON.stringify(validation.errors))
    }
  }

  const { data: updated, error } = await supabase.from("campaigns").update(data).eq("id", campaignId).select().single()

  if (error) {
    throw new CampaignError("DB_ERROR", error.message)
  }

  return updated
}
