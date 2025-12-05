import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { createDonation } from "@/lib/services/donation-service"
import { createSuccessResponse, createErrorResponse, createValidationErrorResponse } from "@/lib/api-response"
import { createErrorResponse as createErrorResponseHandler } from "@/lib/error-handler"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(createErrorResponse("Unauthorized"), { status: 401 })
    }

    const { campaignId, amount, message } = await request.json()

    if (!campaignId) {
      return NextResponse.json(createValidationErrorResponse({ campaignId: "Campaign ID is required" }), {
        status: 400,
      })
    }

    if (!amount || amount <= 0) {
      return NextResponse.json(createValidationErrorResponse({ amount: "Amount must be greater than 0" }), {
        status: 400,
      })
    }

    const donation = await createDonation(campaignId, user.id, { amount, message })

    return NextResponse.json(createSuccessResponse(donation, "Donation created successfully"), { status: 201 })
  } catch (error) {
    return createErrorResponseHandler(error)
  }
}

export async function GET(request: NextRequest) {
  try {
    const campaignId = request.nextUrl.searchParams.get("campaignId")

    if (!campaignId) {
      return NextResponse.json(createErrorResponse("Campaign ID is required"), { status: 400 })
    }

    const supabase = await createClient()
    const limit = Math.min(Number.parseInt(request.nextUrl.searchParams.get("limit") || "20"), 100)
    const offset = Math.max(Number.parseInt(request.nextUrl.searchParams.get("offset") || "0"), 0)

    const { count } = await supabase
      .from("donations")
      .select("*", { count: "exact", head: true })
      .eq("campaign_id", campaignId)

    const { data: donations, error } = await supabase
      .from("donations")
      .select()
      .eq("campaign_id", campaignId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      throw error
    }

    return NextResponse.json(
      createSuccessResponse({ donations, total: count || 0, limit, offset }, "Donations fetched successfully"),
      { status: 200 },
    )
  } catch (error) {
    return createErrorResponseHandler(error)
  }
}
