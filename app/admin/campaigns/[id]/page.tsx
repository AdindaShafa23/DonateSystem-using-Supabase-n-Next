"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, AlertCircle } from "lucide-react"
import { useAuth } from "@/components/auth-provider"

interface Campaign {
  id: string
  title: string
  description: string
  target_amount: number
  current_amount: number
  image_url?: string
  status: string
}

export default function EditCampaignPage() {
  const params = useParams()
  const router = useRouter()
  const { user, loading } = useAuth()
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    imageUrl: "",
  })
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login")
    } else if (params.id) {
      fetchCampaign()
    }
  }, [user, loading, params.id, router])

  const fetchCampaign = async () => {
    try {
      const res = await fetch(`/api/campaigns/${params.id}`)
      const data = await res.json()

      if (data.success) {
        setCampaign(data.data)
        setFormData({
          title: data.data.title,
          description: data.data.description,
          imageUrl: data.data.image_url || "",
        })
      } else {
        setError("Campaign tidak ditemukan")
      }
    } catch (err) {
      setError("Gagal memuat campaign")
    } finally {
      setDataLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSubmitting(true)

    try {
      const res = await fetch(`/api/campaigns/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          image_url: formData.imageUrl || undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Gagal memperbarui campaign")
        return
      }

      router.push("/admin/dashboard")
    } catch (err) {
      setError("Terjadi kesalahan, silakan coba lagi")
    } finally {
      setSubmitting(false)
    }
  }

  if (dataLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted">
        <div className="text-center">
          <p className="text-lg text-muted-foreground mb-4">Campaign tidak ditemukan</p>
          <Link href="/admin/dashboard">
            <Button>Kembali ke Dashboard</Button>
          </Link>
        </div>
      </div>
    )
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
            <h1 className="text-3xl font-bold text-foreground">Edit Campaign</h1>
            <p className="text-muted-foreground mt-2">Perbarui informasi campaign Anda</p>
          </div>

          {error && (
            <div className="flex gap-3 rounded-lg bg-destructive/10 p-4 mb-6 text-sm text-destructive">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Judul Campaign</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleChange("title", e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                disabled={submitting}
                rows={6}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="imageUrl">URL Gambar</Label>
              <Input
                id="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={(e) => handleChange("imageUrl", e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Total Terkumpul</p>
                <p className="text-lg font-semibold text-foreground">
                  Rp {(campaign.current_amount / 1000000).toFixed(1)}M
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Target</p>
                <p className="text-lg font-semibold text-foreground">
                  Rp {(campaign.target_amount / 1000000).toFixed(1)}M
                </p>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" className="flex-1" disabled={submitting}>
                {submitting ? "Menyimpan..." : "Simpan Perubahan"}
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
