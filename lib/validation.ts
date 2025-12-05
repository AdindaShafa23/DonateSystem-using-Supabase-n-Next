// Data validation utilities with error handling

export class ValidationError extends Error {
  constructor(
    public field: string,
    message: string,
  ) {
    super(message)
    this.name = "ValidationError"
  }
}

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters")
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain uppercase letters")
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain lowercase letters")
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain numbers")
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

export const validateCampaign = (data: {
  title?: string
  description?: string
  targetAmount?: number
}): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {}

  if (!data.title || data.title.trim().length === 0) {
    errors.title = "Title is required"
  } else if (data.title.length > 255) {
    errors.title = "Title must be less than 255 characters"
  }

  if (!data.description || data.description.trim().length === 0) {
    errors.description = "Description is required"
  } else if (data.description.length < 50) {
    errors.description = "Description must be at least 50 characters"
  }

  if (!data.targetAmount || data.targetAmount <= 0) {
    errors.targetAmount = "Target amount must be greater than 0"
  } else if (data.targetAmount > 1000000) {
    errors.targetAmount = "Target amount cannot exceed 1,000,000"
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export const validateDonation = (data: {
  amount?: number
}): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {}

  if (!data.amount || data.amount <= 0) {
    errors.amount = "Donation amount must be greater than 0"
  } else if (data.amount > 1000000) {
    errors.amount = "Donation amount cannot exceed 1,000,000"
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}
