import { ApiResponse } from "./api-response"

export const createValidationErrorResponse = (
  errors: Record<string, string>
): ApiResponse => ({
  success: false,
  error: "Validation failed",
  data: errors,
})
