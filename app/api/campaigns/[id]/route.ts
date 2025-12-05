import { getCurrentUser } from "@/lib/auth"
import { getCampaign, updateCampaign } from "@/lib/services/campaign-service"
import { createSuccessResponse, createErrorResponse } from "@/lib/api-response"
import { createErrorResponse as createErrorResponseHandler } from "@/lib/error-handler"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const campaign = await getCampaign(params.id)

    if (!campaign) {
      return NextResponse.json(createErrorResponse("Campaign not found"), { status: 404 })
    }

    return NextResponse.json(createSuccessResponse(campaign), { status: 200 })
  } catch (error) {
    return createErrorResponseHandler(error)
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(createErrorResponse("Unauthorized"), { status: 401 })
    }

    const updateData = await request.json()
    const campaign = await updateCampaign(params.id, user.id, updateData)

    return NextResponse.json(createSuccessResponse(campaign, "Campaign updated successfully"), { status: 200 })
  } catch (error) {
    return createErrorResponseHandler(error)
  }
}
