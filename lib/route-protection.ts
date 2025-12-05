// Route protection utilities for authorization checks

import { getCurrentUser, getUserRole } from "./auth"
import { type NextRequest, NextResponse } from "next/server"

export async function requireAuth(request: NextRequest) {
  const user = await getCurrentUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return user
}

export async function requireRole(request: NextRequest, requiredRole: string) {
  const user = await getCurrentUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = await getUserRole(user.id)

  if (role !== requiredRole) {
    return NextResponse.json({ error: "Forbidden - insufficient permissions" }, { status: 403 })
  }

  return user
}
