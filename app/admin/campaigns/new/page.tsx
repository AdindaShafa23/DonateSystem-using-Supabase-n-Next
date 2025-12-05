"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, AlertCircle } from "lucide-react"
import { useAuth } from "@/components/auth-provider"

export default function NewCampaignPage() {
  const router = useRouter()
  const { user, role, loading } = useAuth()
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    targetAmount: "",
    imageUrl: "",
  })
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && (!user || role !== "admin")) {
      router.push("/auth/login")
    }
  }, [user, role, loading, router])

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSubmitting(true)

    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          targetAmount: Number.parseFloat(formData.targetAmount),
          imageUrl: formData.imageUrl || undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (typeof data.data === "object") {
          const errors = Object.values(data.data).join(", ")
          setError(errors)
        } else {
          setError(data.error || "Gagal membuat campaign")
        }
        return
      }

      router.push("/admin/dashboard")
    } catch (err) {
      setError("Terjadi kesalahan, silakan coba lagi")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:px-8">
          <Link href="/admin/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Button>
          </Link>
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <Card className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Campaign Baru</h1>
            <p className="text-muted-foreground mt-2">Buat campaign donasi baru</p>
          </div>

          {error && (
            <div className="flex gap-3 rounded-lg bg-destructive/10 p-4 mb-6 text-sm text-destructive">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Judul Campaign *</Label>
              <Input
                id="title"
                placeholder="Contoh: Bantuan Korban Bencana Alam"
                value={formData.title}
                onChange={(e) => handleChange("title", e.target.value)}
                required
                disabled={submitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Deskripsi *</Label>
              <Textarea
                id="description"
                placeholder="Jelaskan campaign Anda dengan detail. Minimal 50 karakter."
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                required
                disabled={submitting}
                rows={6}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="targetAmount">Target Donasi (Rp) *</Label>
                <Input
                  id="targetAmount"
                  type="number"
                  placeholder="1000000"
                  value={formData.targetAmount}
                  onChange={(e) => handleChange("targetAmount", e.target.value)}
                  required
                  disabled={submitting}
                  min="1000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl">URL Gambar (Opsional)</Label>
                <Input
                  id="imageUrl"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={formData.imageUrl}
                  onChange={(e) => handleChange("imageUrl", e.target.value)}
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" className="flex-1" disabled={submitting}>
                {submitting ? "Membuat Campaign..." : "Buat Campaign"}
              </Button>
              <Link href="/admin/dashboard" className="flex-1">
                <Button type="button" variant="outline" className="w-full bg-transparent" disabled={submitting}>
                  Batal
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
