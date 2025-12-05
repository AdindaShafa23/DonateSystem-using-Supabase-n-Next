"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Heart, AlertCircle } from "lucide-react"

export default function SignUpPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    role: "donor",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok) {
        if (data.data?.password) {
          setError(data.data.password)
        } else if (data.data?.email) {
          setError(data.data.email)
        } else {
          setError(data.error || "Pendaftaran gagal")
        }
        return
      }

      // Redirect to login
      router.push("/auth/login?success=true")
    } catch (err) {
      setError("Terjadi kesalahan, silakan coba lagi")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted px-4 py-8">
      <Card className="w-full max-w-md border-0 shadow-lg">
        <div className="space-y-6 p-8">
          {/* Header */}
          <div className="space-y-2 text-center">
            <div className="flex justify-center mb-4">
              <div className="rounded-full bg-primary/10 p-3">
                <Heart className="h-6 w-6 text-primary" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-foreground">Daftar</h1>
            <p className="text-sm text-muted-foreground">Bergabunglah dengan komunitas OpenDonasi</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex gap-3 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nama Lengkap</Label>
              <Input
                id="fullName"
                placeholder="Nama Anda"
                value={formData.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="anda@example.com"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => handleChange("password", e.target.value)}
                required
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground">Minimal 8 karakter dengan huruf besar, kecil, dan angka</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Tipe Akun</Label>
              <Select value={formData.role} onValueChange={(value) => handleChange("role", value)} disabled={loading}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="donor">Pendonasi</SelectItem>
                  <SelectItem value="admin">Admin Campaign</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Sedang Daftar..." : "Daftar"}
            </Button>
          </form>

          {/* Footer */}
          <div className="space-y-4 text-center text-sm">
            <p className="text-muted-foreground">
              Sudah punya akun?{" "}
              <Link href="/auth/login" className="font-semibold text-primary hover:underline">
                Login di sini
              </Link>
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
