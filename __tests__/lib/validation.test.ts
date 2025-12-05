// Test suite for validation utilities
import { describe, it, expect } from "@jest/globals"
import { validateEmail, validatePassword, validateCampaign, validateDonation } from "@/lib/validation"

describe("Validation Utilities", () => {
  describe("validateEmail", () => {
    it("should validate correct email format", () => {
      expect(validateEmail("user@example.com")).toBe(true)
      expect(validateEmail("test.email+tag@example.co.uk")).toBe(true)
    })

    it("should reject invalid email format", () => {
      expect(validateEmail("invalid-email")).toBe(false)
      expect(validateEmail("user@")).toBe(false)
      expect(validateEmail("@example.com")).toBe(false)
    })
  })

  describe("validatePassword", () => {
    it("should validate strong password", () => {
      const result = validatePassword("StrongPass123")
      expect(result.valid).toBe(true)
      expect(result.errors.length).toBe(0)
    })

    it("should reject weak password", () => {
      const result = validatePassword("weak")
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })
  })

  describe("validateCampaign", () => {
    it("should validate campaign data", () => {
      const result = validateCampaign({
        title: "Emergency Relief Fund",
        description:
          "This is a comprehensive description of the emergency relief fund that is being established for disaster victims.",
        targetAmount: 100000,
      })
      expect(result.valid).toBe(true)
    })

    it("should reject incomplete data", () => {
      const result = validateCampaign({
        title: "",
        description: "Short",
        targetAmount: 0,
      })
      expect(result.valid).toBe(false)
      expect(Object.keys(result.errors).length).toBeGreaterThan(0)
    })
  })

  describe("validateDonation", () => {
    it("should validate donation amount", () => {
      const result = validateDonation({ amount: 1000 })
      expect(result.valid).toBe(true)
    })

    it("should reject invalid amounts", () => {
      const result = validateDonation({ amount: -100 })
      expect(result.valid).toBe(false)
    })
  })
})
