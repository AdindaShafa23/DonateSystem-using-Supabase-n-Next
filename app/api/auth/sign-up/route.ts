// import { createServiceClient } from "@/lib/supabase/server"
// import { validateEmail, validatePassword } from "@/lib/validation"
// import { createValidationErrorResponse } from "@/lib/validation-error-response"

// import { type NextRequest, NextResponse } from "next/server"

// export async function POST(request: NextRequest) {
//   try {
//     const { email, password, fullName, role } = await request.json()

//     if (!validateEmail(email)) {
//       return NextResponse.json(createValidationErrorResponse({ email: "Invalid email format" }), { status: 400 })
//     }

//     const passwordValidation = validatePassword(password)
//     if (!passwordValidation.valid) {
//       return NextResponse.json(createValidationErrorResponse({ password: passwordValidation.errors.join(", ") }), {
//         status: 400,
//       })
//     }

//     if (!fullName || fullName.trim().length === 0) {
//       return NextResponse.json(createValidationErrorResponse({ fullName: "Full name is required" }), { status: 400 })
//     }

//     if (role && !["donor", "admin"].includes(role)) {
//       return NextResponse.json(createValidationErrorResponse({ role: "Invalid role" }), { status: 400 })
//     }

//     // const serviceClient = await createServiceClient()
//     console.log("SERVICE CLIENT:", process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0,10))
// const serviceClient = await createServiceClient()




//     const { data: authData, error: authError } = await serviceClient.auth.admin.createUser({
//       email,
//       password,
//       email_confirm: true, // Auto-confirm email
//     })

//     if (authError) {
//       if (authError.message.includes("already exists")) {
//         return NextResponse.json(createErrorResponse("Email already registered"), { status: 400 })
//       }
//       return NextResponse.json(createErrorResponse(authError.message), { status: 400 })
//     }

//     if (!authData.user?.id) {
//       return NextResponse.json(createErrorResponse("Failed to create user"), { status: 500 })
//     }

//     const { error: dbError } = await serviceClient.from("users").insert({
//       id: authData.user.id,
//       email,
//       full_name: fullName,
//       role: role || "donor",
//     })

//     if (dbError) {
//       console.error("[v0] User profile insert error:", dbError)
//       // Cleanup: Delete auth user if profile creation fails
//       await serviceClient.auth.admin.deleteUser(authData.user.id)
//       return NextResponse.json(createErrorResponse("Failed to create user profile"), { status: 500 })
//     }

//     return NextResponse.json(createSuccessResponse({ userId: authData.user.id }, "Sign up successful"), {
//       status: 201,
//     })
//   } catch (error) {
//     console.error("[v0] Sign up error:", error)
//     return NextResponse.json(createErrorResponse("An unexpected error occurred"), { status: 500 })
//   }
// }
import { createServiceClient } from "@/lib/supabase/server"
import {
  createSuccessResponse,
  createErrorResponse,
  createValidationErrorResponse,
} from "@/lib/api-response"
import { validateEmail, validatePassword } from "@/lib/validation"

import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { email, password, fullName, role } = await request.json()

    // Validate email
    if (!validateEmail(email)) {
      return NextResponse.json(
        createValidationErrorResponse({ email: "Invalid email format" }),
        { status: 400 }
      )
    }

    // Validate password
    const passwordValidation = validatePassword(password)
    if (!passwordValidation.valid) {
      return NextResponse.json(
        createValidationErrorResponse({
          password: passwordValidation.errors.join(", "),
        }),
        { status: 400 }
      )
    }

    // Validate full name
    if (!fullName || fullName.trim().length === 0) {
      return NextResponse.json(
        createValidationErrorResponse({
          fullName: "Full name is required",
        }),
        { status: 400 }
      )
    }

    // Validate role (optional)
    if (role && !["donor", "admin"].includes(role)) {
      return NextResponse.json(
        createValidationErrorResponse({
          role: "Invalid role",
        }),
        { status: 400 }
      )
    }

    // Supabase service client
    const serviceClient = await createServiceClient()

    // Create auth user
    const { data: authData, error: authError } =
      await serviceClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true, // auto confirm email
      })

    if (authError) {
      if (authError.message.includes("already exists")) {
        return NextResponse.json(
          createErrorResponse("Email already registered"),
          { status: 400 }
        )
      }

      return NextResponse.json(
        createErrorResponse(authError.message),
        { status: 400 }
      )
    }

    if (!authData.user?.id) {
      return NextResponse.json(
        createErrorResponse("Failed to create user"),
        { status: 500 }
      )
    }

    // Insert profile into DB
    const { error: dbError } = await serviceClient.from("users").insert({
      id: authData.user.id,
      email,
      full_name: fullName,
      role: role || "donor",
    })

    if (dbError) {
      console.error("[SIGN-UP] User profile insert error:", dbError)

      // Cleanup: delete auth user if DB fails
      await serviceClient.auth.admin.deleteUser(authData.user.id)

      return NextResponse.json(
        createErrorResponse("Failed to create user profile"),
        { status: 500 }
      )
    }

    // Success
    return NextResponse.json(
      createSuccessResponse(
        { userId: authData.user.id },
        "Sign up successful"
      ),
      { status: 201 }
    )
  } catch (error) {
    console.error("[SIGN-UP] Unexpected error:", error)
    return NextResponse.json(
      createErrorResponse("An unexpected error occurred"),
      { status: 500 }
    )
  }
}

