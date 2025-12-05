import { createClient } from "@/lib/supabase/server"
import { validateEmail } from "@/lib/validation"
import { createValidationErrorResponse } from "@/lib/validation-error-response"
import { type NextRequest, NextResponse } from "next/server"
import { createSuccessResponse, createErrorResponse } from "@/lib/api-response" 


export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Validate inputs
    if (!validateEmail(email)) {
      return NextResponse.json(createValidationErrorResponse({ email: "Invalid email format" }), { status: 400 })
    }

    if (!password || password.length === 0) {
      return NextResponse.json(createValidationErrorResponse({ password: "Password is required" }), { status: 400 })
    }

    const supabase = await createClient()

    // Sign in user
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return NextResponse.json(createErrorResponse("Invalid email or password"), { status: 401 })
    }

    // Get user role
    const { data: userData } = await supabase.from("users").select("role").eq("id", data.user?.id).single()

    return NextResponse.json(
      createSuccessResponse(
        {
          userId: data.user?.id,
          email: data.user?.email,
          role: userData?.role,
        },
        "Login successful",
      ),
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json(createErrorResponse("An unexpected error occurred"), { status: 500 })
  }
}
