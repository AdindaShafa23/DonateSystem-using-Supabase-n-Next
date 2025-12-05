"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Heart, TrendingUp, Users } from "lucide-react"
import { useAuth } from "@/components/auth-provider"

interface Campaign {
  id: string
  title: string
  description: string
  target_amount: number
  current_amount: number
  image_url?: string
}

export default function HomePage() {
  const router = useRouter()
  const { user } = useAuth()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const res = await fetch("/api/campaigns?limit=6")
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

    fetchCampaigns()
  }, [])

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Navigation */}
      <nav className="border-b border-border bg-card shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">OpenDonasi</h1>
            </div>
            <div className="flex gap-4">
              {user ? (
                <>
                  <Link href="/dashboard">
                    <Button variant="outline">Dashboard</Button>
                  </Link>
                  <Link href="/profile">
                    <Button variant="ghost">Profile</Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/auth/login">
                    <Button variant="outline">Login</Button>
                  </Link>
                  <Link href="/auth/signup">
                    <Button>Daftar</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-balance text-4xl font-bold text-foreground sm:text-5xl">Bersama Kita Bisa Berbagi</h2>
              <p className="text-balance text-lg text-muted-foreground">
                Platform donasi terbuka yang menghubungkan mereka yang ingin membantu dengan campaign sosial yang
                membutuhkan dukungan Anda.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Link href={user ? "/campaigns" : "/auth/signup"}>
                <Button size="lg" className="w-full sm:w-auto">
                  Mulai Berdonasi
                </Button>
              </Link>
              {user?.user_metadata?.role === "admin" && (
                <Link href="/admin/campaigns/new">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                    Buat Campaign
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card className="border-2 border-primary/20 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Terkumpul</p>
                  <p className="text-3xl font-bold text-primary">Rp 2.5M+</p>
                </div>
                <TrendingUp className="h-8 w-8 text-primary/50" />
              </div>
            </Card>
            <Card className="border-2 border-secondary/20 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Campaign Aktif</p>
                  <p className="text-3xl font-bold text-secondary">24</p>
                </div>
                <Users className="h-8 w-8 text-secondary/50" />
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Campaigns */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-12 space-y-4">
          <h3 className="text-3xl font-bold text-foreground">Campaign Terbaru</h3>
          <p className="text-muted-foreground">Dukung campaign yang membutuhkan bantuan Anda sekarang</p>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="overflow-hidden animate-pulse">
                <div className="h-48 bg-muted" />
                <div className="space-y-3 p-6">
                  <div className="h-4 w-2/3 bg-muted rounded" />
                  <div className="h-3 w-full bg-muted rounded" />
                  <div className="h-3 w-4/5 bg-muted rounded" />
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((campaign) => (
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
                        <span>Rp {(campaign.current_amount / 1000000).toFixed(1)}M terkumpul</span>
                        <span>Target Rp {(campaign.target_amount / 1000000).toFixed(1)}M</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link href="/campaigns">
            <Button size="lg" variant="outline">
              Lihat Semua Campaign
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
