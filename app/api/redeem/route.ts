import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { emitReward } from "@/server/events"

export async function POST() {
  const session = await getServerSession()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { freeCredits: true, points: true },
  })
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })
  if (user.freeCredits < 1) return NextResponse.json({ error: "No credits to redeem" }, { status: 400 })

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: { freeCredits: { decrement: 1 } },
  })
  emitReward(session.user.id, updated.points, updated.freeCredits)
  return NextResponse.json({ ok: true, freeCredits: updated.freeCredits })
}
