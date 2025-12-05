import { createClient } from "@/lib/supabase/server"
import { createValidationErrorResponse } from "@/lib/validation-error-response"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const { error } = await supabase.auth.signOut()

    if (error) {
      return NextResponse.json(createErrorResponse(error.message), { status: 400 })
    }

    return NextResponse.json(createSuccessResponse({}, "Logout successful"), { status: 200 })
  } catch (error) {
    console.error("[v0] Logout error:", error)
    return NextResponse.json(createErrorResponse("An unexpected error occurred"), { status: 500 })
  }
}
