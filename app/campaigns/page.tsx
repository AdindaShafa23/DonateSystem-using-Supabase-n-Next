"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Heart, Search } from "lucide-react"

interface Campaign {
  id: string
  title: string
  description: string
  target_amount: number
  current_amount: number
  image_url?: string
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const res = await fetch("/api/campaigns?limit=50")
      const data = await res.json()
      if (data.success) {
        setCampaigns(data.data.campaigns)
      }
    } catch (error) {
      console.error("Error fetching campaigns:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredCampaigns = campaigns.filter(
    (campaign) =>
      campaign.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      campaign.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Heart className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold text-foreground">Semua Campaign</h1>
            </div>
            <Link href="/">
              <Button variant="outline">Kembali</Button>
            </Link>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Cari campaign..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Campaigns Grid */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="overflow-hidden animate-pulse">
                <div className="h-48 bg-muted" />
                <div className="space-y-3 p-6">
                  <div className="h-4 w-2/3 bg-muted rounded" />
                  <div className="h-3 w-full bg-muted rounded" />
                </div>
              </Card>
            ))}
          </div>
        ) : filteredCampaigns.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCampaigns.map((campaign) => (
              <Link key={campaign.id} href={`/campaigns/${campaign.id}`}>
                <Card className="group overflow-hidden transition-all hover:shadow-lg hover:border-primary/50 cursor-pointer h-full flex flex-col">
                  <div className="relative h-48 overflow-hidden bg-muted">
                    {campaign.image_url && (
                      <img
                        src={campaign.image_url || "/placeholder.svg"}
                        alt={campaign.title}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    )}
                    {!campaign.image_url && (
                      <div className="h-full w-full flex items-center justify-center">
                        <Heart className="h-16 w-16 text-muted-foreground/20" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-6">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-foreground line-clamp-2 text-lg">{campaign.title}</h4>
                      <p className="text-sm text-muted-foreground line-clamp-2">{campaign.description}</p>
                    </div>

                    <div className="mt-auto space-y-3">
                      <div className="h-2 overflow-hidden rounded-full bg-border">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-secondary transition-all"
                          style={{
                            width: `${getProgressPercentage(campaign.current_amount, campaign.target_amount)}%`,
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Rp {(campaign.current_amount / 1000000).toFixed(1)}M</span>
                        <span>Target Rp {(campaign.target_amount / 1000000).toFixed(1)}M</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">Tidak ada campaign yang ditemukan</p>
          </div>
        )}
      </div>
    </div>
  )
}
