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
import { Heart, ArrowLeft, AlertCircle } from "lucide-react"
import { useAuth } from "@/components/auth-provider"

interface Campaign {
  id: string
  title: string
  description: string
  target_amount: number
  current_amount: number
  image_url?: string
}

interface Donation {
  id: string
  amount: number
  message?: string
  created_at: string
}

export default function CampaignDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)
  const [donatingAmount, setDonatingAmount] = useState("")
  const [donatingMessage, setDonatingMessage] = useState("")
  const [donating, setDonating] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchCampaignData()
  }, [params.id])

  const fetchCampaignData = async () => {
    try {
      const res = await fetch(`/api/campaigns/${params.id}`)
      const data = await res.json()
      if (data.success) {
        setCampaign(data.data)
      }

      const donRes = await fetch(`/api/donations?campaignId=${params.id}`)
      const donData = await donRes.json()
      if (donData.success) {
        setDonations(donData.data.donations)
      }
    } catch (error) {
      console.error("Error fetching campaign:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!user) {
      router.push("/auth/login")
      return
    }

    setDonating(true)

    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId: params.id,
          amount: Number.parseFloat(donatingAmount),
          message: donatingMessage || undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Donasi gagal")
        return
      }

      setDonatingAmount("")
      setDonatingMessage("")
      fetchCampaignData()
    } catch (err) {
      setError("Terjadi kesalahan, silakan coba lagi")
    } finally {
      setDonating(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4">
        <div className="mx-auto max-w-4xl">
          <div className="animate-pulse space-y-6">
            <div className="h-96 bg-muted rounded-lg" />
            <div className="h-12 bg-muted rounded w-2/3" />
            <div className="h-24 bg-muted rounded" />
          </div>
        </div>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted">
        <div className="text-center">
          <p className="text-lg text-muted-foreground mb-4">Campaign tidak ditemukan</p>
          <Link href="/campaigns">
            <Button>Kembali ke Campaign</Button>
          </Link>
        </div>
      </div>
    )
  }

  const progressPercentage = Math.min((campaign.current_amount / campaign.target_amount) * 100, 100)

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/campaigns">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Campaign Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image */}
            <div className="relative h-96 overflow-hidden rounded-lg bg-muted">
              {campaign.image_url && (
                <img
                  src={campaign.image_url || "/placeholder.svg"}
                  alt={campaign.title}
                  className="h-full w-full object-cover"
                />
              )}
              {!campaign.image_url && (
                <div className="h-full w-full flex items-center justify-center">
                  <Heart className="h-24 w-24 text-muted-foreground/20" />
                </div>
              )}
            </div>

            {/* Title and Description */}
            <div className="space-y-4">
              <h1 className="text-4xl font-bold text-foreground">{campaign.title}</h1>
              <p className="text-lg text-muted-foreground whitespace-pre-wrap">{campaign.description}</p>
            </div>

            {/* Donations List */}
            {donations.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-foreground">Donasi Terbaru</h3>
                <div className="space-y-3">
                  {donations.slice(0, 5).map((donation) => (
                    <Card key={donation.id} className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-semibold text-foreground">Rp {(donation.amount / 1000).toFixed(0)}K</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(donation.created_at).toLocaleDateString("id-ID")}
                        </span>
                      </div>
                      {donation.message && <p className="text-sm text-muted-foreground italic">"{donation.message}"</p>}
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Donation Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Progress Card */}
            <Card className="border-2 border-primary/20 p-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Progress Donasi</p>
                  <p className="text-3xl font-bold text-primary">{progressPercentage.toFixed(0)}%</p>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-secondary transition-all"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Terkumpul:</span>
                    <span className="font-semibold text-foreground">
                      Rp {(campaign.current_amount / 1000000).toFixed(1)}M
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Target:</span>
                    <span className="font-semibold text-foreground">
                      Rp {(campaign.target_amount / 1000000).toFixed(1)}M
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Donation Form */}
            <Card className="p-6">
              <form onSubmit={handleDonate} className="space-y-4">
                <h3 className="font-semibold text-foreground">Buat Donasi</h3>

                {error && (
                  <div className="flex gap-2 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <p>{error}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="amount">Jumlah Donasi (Rp)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="10000"
                    value={donatingAmount}
                    onChange={(e) => setDonatingAmount(e.target.value)}
                    required
                    disabled={donating || !user}
                    min="1000"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Pesan (Opsional)</Label>
                  <Textarea
                    id="message"
                    placeholder="Tulis pesan Anda..."
                    value={donatingMessage}
                    onChange={(e) => setDonatingMessage(e.target.value)}
                    disabled={donating || !user}
                    rows={3}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={donating || !user || !donatingAmount}>
                  {donating ? "Sedang Memproses..." : "Donasi Sekarang"}
                </Button>

                {!user && (
                  <p className="text-xs text-muted-foreground text-center">
                    <Link href="/auth/login" className="text-primary hover:underline">
                      Login terlebih dahulu
                    </Link>{" "}
                    untuk berdonasi
                  </p>
                )}
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
