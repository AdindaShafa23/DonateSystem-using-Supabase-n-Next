// Global error handler and logging

import { NextResponse } from "next/server"

export interface ErrorDetails {
  statusCode: number
  message: string
  field?: string
  code?: string
}

export function handleError(error: unknown): ErrorDetails {
  console.error("[v0] Error:", error)

  if (error instanceof Error) {
    // Handle custom errors
    if (error.name === "ValidationError") {
      return {
        statusCode: 400,
        message: error.message,
        field: (error as any).field,
      }
    }

    if (error.name === "CampaignError" || error.name === "DonationError") {
      const customError = error as any
      const statusMap: Record<string, number> = {
        VALIDATION_ERROR: 400,
        DB_ERROR: 500,
        NOT_FOUND: 404,
        FORBIDDEN: 403,
        CAMPAIGN_NOT_FOUND: 404,
      }

      return {
        statusCode: statusMap[customError.code] || 500,
        message: error.message,
        code: customError.code,
      }
    }

    return {
      statusCode: 500,
      message: error.message,
    }
  }

  return {
    statusCode: 500,
    message: "An unexpected error occurred",
  }
}

export function createErrorResponse(error: unknown) {
  const errorDetails = handleError(error)

  return NextResponse.json(
    {
      success: false,
      error: errorDetails.message,
      code: errorDetails.code,
      field: errorDetails.field,
    },
    { status: errorDetails.statusCode },
  )
}
