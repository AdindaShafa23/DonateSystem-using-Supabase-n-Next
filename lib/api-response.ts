// // lib/api-response.ts
// // Standardized API response format

// export interface ApiResponse<T = any> {
//   success: boolean
//   data?: T
//   error?: string
//   message?: string
// }

// export interface ApiError extends Error {
//   statusCode: number
//   field?: string
// }

// // ✅ Gunakan function declaration agar kompatibel dengan Next.js server
// export function createSuccessResponse<T>(
//   data: T,
//   message?: string
// ): ApiResponse<T> {
//   return {
//     success: true,
//     data,
//     message,
//   }
// }

// export function createErrorResponse(
//   error: string,
//   statusCode: number = 400
// ): ApiResponse {
//   return {
//     success: false,
//     error,
//   }
// }

// export function createValidationErrorResponse(
//   errors: Record<string, string>
// ): ApiResponse {
//   return {
//     success: false,
//     error: "Validation failed",
//     data: errors,
//   }
// }
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export function createSuccessResponse<T>(
  data: T,
  message?: string
): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
  }
}

export function createErrorResponse(
  error: string,
  statusCode: number = 400
): ApiResponse {
  return {
    success: false,
    error,
  }
}

export function createValidationErrorResponse(
  errors: Record<string, string>
): ApiResponse {
  return {
    success: false,
    error: "Validation failed",
    data: errors,
  }
}
