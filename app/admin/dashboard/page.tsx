"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Heart, BarChart3, Plus } from "lucide-react"
import { useAuth } from "@/components/auth-provider"
import { platform } from "os"

interface Campaign {
  id: string
  title: string
  description: string
  target_amount: number
  current_amount: number
  status: string
  created_at: string
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const { user, role, loading } = useAuth()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [stats, setStats] = useState({
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalRaised: 0,
  })
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    if (!loading) {
      if (!user || role !== "admin") {
        router.push("/auth/login")
      } else {
        fetchCampaigns()
      }
    }
  }, [user, role, loading, router])

  const fetchCampaigns = async () => {
    try {
      const res = await fetch("/api/campaigns?limit=100")
      const data = await res.json()

      if (data.success) {
        const adminCampaigns = data.data.campaigns
        setCampaigns(adminCampaigns)
         
        setStats({
          totalCampaigns: adminCampaigns.length,
          activeCampaigns: adminCampaigns.filter((c: Campaign) => c.status === "active").length,
          totalRaised: adminCampaigns.reduce((sum: number, c: Campaign) => sum + c.current_amount, 0),
        })
      }
    } catch (error) {
      console.error("Error fetching campaigns:", error)
    } finally {
      setDataLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <div className="border-b border-border bg-card shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-2">
                <Heart className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-sm text-muted-foreground">Kelola campaign Anda</p>
              </div>
            </div>
            <Link href="/admin/campaigns/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Campaign Baru
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Stats */}
        <div className="grid gap-6 mb-8 sm:grid-cols-3">
          <Card className="p-6 border-l-4 border-l-primary">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Total Campaign</p>
              <p className="text-3xl font-bold text-foreground">{stats.totalCampaigns}</p>
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-secondary">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Campaign Aktif</p>
              <p className="text-3xl font-bold text-foreground">{stats.activeCampaigns}</p>
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-accent">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Total Terkumpul</p>
              <p className="text-3xl font-bold text-foreground">Rp {(stats.totalRaised / 1000000).toFixed(1)}M</p>
            </div>
          </Card>
        </div>

        {/* Campaigns List */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Campaign Anda</h2>
            <p className="text-muted-foreground">Daftar semua campaign yang telah Anda buat</p>
          </div>

          {dataLoading ? (
            <div className="grid gap-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="space-y-3">
                    <div className="h-4 w-2/3 bg-muted rounded" />
                    <div className="h-3 w-full bg-muted rounded" />
                    <div className="h-2 w-1/3 bg-muted rounded" />
                  </div>
                </Card>
              ))}
            </div>
          ) : campaigns.length > 0 ? (
            <div className="grid gap-4">
              {campaigns.map((campaign) => (
                <Card key={campaign.id} className="p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between">
                        <h3 className="text-lg font-semibold text-foreground">{campaign.title}</h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            campaign.status === "active"
                              ? "bg-secondary/10 text-secondary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {campaign.status === "active" ? "Aktif" : "Tidak Aktif"}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-1">{campaign.description}</p>

                      <div className="pt-3 space-y-2">
                        <div className="h-2 overflow-hidden rounded-full bg-border">
                          <div
                            className="h-full bg-gradient-to-r from-primary to-secondary"
                            style={{
                              width: `${Math.min((campaign.current_amount / campaign.target_amount) * 100, 100)}%`,
                            }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Rp {(campaign.current_amount / 1000000).toFixed(1)}M terkumpul</span>
                          <span>Target Rp {(campaign.target_amount / 1000000).toFixed(1)}M</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 flex-shrink-0">
                      <Link href={`/admin/campaigns/${campaign.id}`}>
                        <Button size="sm" variant="outline">
                          Edit
                        </Button>
                      </Link>
                      <Link href={`/campaigns/${campaign.id}`}>
                        <Button size="sm" variant="ghost">
                          Lihat
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">Anda belum membuat campaign apapun</p>
              <Link href="/admin/campaigns/new">
                <Button>Buat Campaign Pertama</Button>
              </Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}       
    // <using System;
    // platform NETCore.App 7.0;


// // pages/admin/dashboard.tsx
// import { useState, useEffect } from "react"
// import Link from "next/link"
// import { Button } from "@/components/ui/button"
// import { Card } from "@/components/ui/card"
// import { Heart, BarChart3, Plus } from "lucide-react"
// import { createServerClient } from "@/lib/supabase/server"
// import { cookies } from "next/headers"

// interface Campaign {
//   id: string
//   title: string
//   description: string
//   target_amount: number
//   current_amount: number
//   status: string
//   created_at: string
// }

// interface Props {
//   user: {
//     id: string
//     email: string
//     role: string
//   }
// }

// export default function AdminDashboardPage({ user }: Props) {
//   const [campaigns, setCampaigns] = useState<Campaign[]>([])
//   const [stats, setStats] = useState({
//     totalCampaigns: 0,
//     activeCampaigns: 0,
//     totalRaised: 0,
//   })
//   const [dataLoading, setDataLoading] = useState(true)

//   useEffect(() => {
//     fetchCampaigns()
//   }, [])

//   const fetchCampaigns = async () => {
//     try {
//       const res = await fetch("/api/campaigns?limit=100")
//       const data = await res.json()

//       if (data.success) {
//         const adminCampaigns = data.data.campaigns
//         setCampaigns(adminCampaigns)

//         setStats({
//           totalCampaigns: adminCampaigns.length,
//           activeCampaigns: adminCampaigns.filter((c: Campaign) => c.status === "active").length,
//           totalRaised: adminCampaigns.reduce((sum: number, c: Campaign) => sum + c.current_amount, 0),
//         })
//       }
//     } catch (error) {
//       console.error("Error fetching campaigns:", error)
//     } finally {
//       setDataLoading(false)
//     }
//   }

//   if (dataLoading) {
//     return (
//       <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
//           <p className="text-muted-foreground">Loading...</p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-background to-muted">
//       {/* Header */}
//       <div className="border-b border-border bg-card shadow-sm">
//         <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <div className="rounded-full bg-primary/10 p-2">
//                 <Heart className="h-6 w-6 text-primary" />
//               </div>
//               <div>
//                 <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
//                 <p className="text-sm text-muted-foreground">Kelola campaign Anda</p>
//               </div>
//             </div>
//             <Link href="/admin/campaigns/new">
//               <Button>
//                 <Plus className="h-4 w-4 mr-2" />
//                 Campaign Baru
//               </Button>
//             </Link>
//           </div>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
//         {/* Stats */}
//         <div className="grid gap-6 mb-8 sm:grid-cols-3">
//           <Card className="p-6 border-l-4 border-l-primary">
//             <div className="space-y-2">
//               <p className="text-sm font-medium text-muted-foreground">Total Campaign</p>
//               <p className="text-3xl font-bold text-foreground">{stats.totalCampaigns}</p>
//             </div>
//           </Card>

//           <Card className="p-6 border-l-4 border-l-secondary">
//             <div className="space-y-2">
//               <p className="text-sm font-medium text-muted-foreground">Campaign Aktif</p>
//               <p className="text-3xl font-bold text-foreground">{stats.activeCampaigns}</p>
//             </div>
//           </Card>

//           <Card className="p-6 border-l-4 border-l-accent">
//             <div className="space-y-2">
//               <p className="text-sm font-medium text-muted-foreground">Total Terkumpul</p>
//               <p className="text-3xl font-bold text-foreground">Rp {(stats.totalRaised / 1000000).toFixed(1)}M</p>
//             </div>
//           </Card>
//         </div>

//         {/* Campaigns List */}
//         <div className="space-y-6">
//           <div>
//             <h2 className="text-2xl font-bold text-foreground mb-2">Campaign Anda</h2>
//             <p className="text-muted-foreground">Daftar semua campaign yang telah Anda buat</p>
//           </div>

//           {campaigns.length > 0 ? (
//             <div className="grid gap-4">
//               {campaigns.map((campaign) => (
//                 <Card key={campaign.id} className="p-6 hover:shadow-md transition-shadow">
//                   <div className="flex items-start justify-between gap-4">
//                     <div className="flex-1 space-y-2">
//                       <div className="flex items-start justify-between">
//                         <h3 className="text-lg font-semibold text-foreground">{campaign.title}</h3>
//                         <span
//                           className={`px-3 py-1 rounded-full text-xs font-medium ${
//                             campaign.status === "active"
//                               ? "bg-secondary/10 text-secondary"
//                               : "bg-muted text-muted-foreground"
//                           }`}
//                         >
//                           {campaign.status === "active" ? "Aktif" : "Tidak Aktif"}
//                         </span>
//                       </div>
//                       <p className="text-sm text-muted-foreground line-clamp-1">{campaign.description}</p>

//                       <div className="pt-3 space-y-2">
//                         <div className="h-2 overflow-hidden rounded-full bg-border">
//                           <div
//                             className="h-full bg-gradient-to-r from-primary to-secondary"
//                             style={{
//                               width: `${Math.min((campaign.current_amount / campaign.target_amount) * 100, 100)}%`,
//                             }}
//                           />
//                         </div>
//                         <div className="flex justify-between text-xs text-muted-foreground">
//                           <span>Rp {(campaign.current_amount / 1000000).toFixed(1)}M terkumpul</span>
//                           <span>Target Rp {(campaign.target_amount / 1000000).toFixed(1)}M</span>
//                         </div>
//                       </div>
//                     </div>

//                     <div className="flex gap-2 flex-shrink-0">
//                       <Link href={`/admin/campaigns/${campaign.id}`}>
//                         <Button size="sm" variant="outline">
//                           Edit
//                         </Button>
//                       </Link>
//                       <Link href={`/campaigns/${campaign.id}`}>
//                         <Button size="sm" variant="ghost">
//                           Lihat
//                         </Button>
//                       </Link>
//                     </div>
//                   </div>
//                 </Card>
//               ))}
//             </div>
//           ) : (
//             <Card className="p-12 text-center">
//               <BarChart3 className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
//               <p className="text-muted-foreground mb-4">Anda belum membuat campaign apapun</p>
//               <Link href="/admin/campaigns/new">
//                 <Button>Buat Campaign Pertama</Button>
//               </Link>
//             </Card>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

// // Server-side session check
// export async function getServerSideProps(context: any) {
//   const supabase = createServerClient({ cookies: context.req.cookies })
//   const { data: { session } } = await supabase.auth.getSession()

//   if (!session) {
//     return { redirect: { destination: "/auth/login", permanent: false } }
//   }

//   const { data: userData } = await supabase
//     .from("users")
//     .select("role")
//     .eq("id", session.user.id)
//     .single()

//   if (userData?.role !== "admin") {
//     return { redirect: { destination: "/auth/login", permanent: false } }
//   }

//   return { props: { user: { ...session.user, role: userData?.role } } }
// }

