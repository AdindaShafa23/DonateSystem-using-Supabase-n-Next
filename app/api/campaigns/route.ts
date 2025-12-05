import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { createCampaign, getCampaigns } from "@/lib/services/campaign-service"
import { createSuccessResponse, createErrorResponse } from "@/lib/api-response"
import { createErrorResponse as createErrorResponseHandler } from "@/lib/error-handler"
import { type NextRequest, NextResponse } from "next/server"
import { createValidationErrorResponse } from "@/lib/validation-error-response"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const limit = Math.min(Number.parseInt(searchParams.get("limit") || "10"), 100)
    const offset = Math.max(Number.parseInt(searchParams.get("offset") || "0"), 0)

    const { campaigns, total } = await getCampaigns(limit, offset)

    return NextResponse.json(
      createSuccessResponse({ campaigns, total, limit, offset }, "Campaigns fetched successfully"),
      { status: 200 },
    )
  } catch (error) {
    return createErrorResponseHandler(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(createErrorResponse("Unauthorized"), { status: 401 })
    }

    const supabase = await createClient()
    const { data: userData } = await supabase.from("users").select("role").eq("id", user.id).single()

    if (userData?.role !== "admin") {
      return NextResponse.json(createErrorResponse("Only admins can create campaigns"), { status: 403 })
    }

    const { title, description, targetAmount, imageUrl } = await request.json()

    if (!title || !description || !targetAmount) {
      return NextResponse.json(
        createValidationErrorResponse({
          title: !title ? "Title is required" : "",
          description: !description ? "Description is required" : "",
          targetAmount: !targetAmount ? "Target amount is required" : "",
        }),
        { status: 400 },
      )
    }

    const campaign = await createCampaign(user.id, {
      title,
      description,
      targetAmount,
      imageUrl,
    })

    return NextResponse.json(createSuccessResponse(campaign, "Campaign created successfully"), { status: 201 })
  } catch (error) {
    return createErrorResponseHandler(error)
  }
}
