import type { NextRequest } from "next/server"
import { prisma } from "@/src/lib/db"
import { getToken } from "next-auth/jwt"
import { applyRewardsOnBookingCompletion } from "@/src/server/rewardEngine"
import { emitEvent } from "@/src/server/events"
import { z } from "zod"

const updateSchema = z.object({
  bookingId: z.string().min(1),
  status: z.enum(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
  idempotencyKey: z.string().min(8).max(128).optional(),
})

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.AUTH_SECRET })
  if (!token?.uid) return new Response("Unauthorized", { status: 401 })

  const payload = await req.json().catch(() => ({}))
  const parsed = updateSchema.safeParse(payload)
  if (!parsed.success) return Response.json({ error: "Invalid payload" }, { status: 400 })
  const { bookingId, status, idempotencyKey } = parsed.data

  if (idempotencyKey) {
    const existing = await prisma.auditLog.findFirst({
      where: { action: "BOOKING_STATUS", metadata: { path: ["idempotencyKey"], equals: idempotencyKey } as any },
      select: { id: true },
    })
    if (existing) {
      return Response.json({ ok: true, idempotent: true })
    }
  }

  const data: any = { status }
  if (status === "COMPLETED") data.endTime = new Date()

  const booking = await prisma.booking.update({
    where: { id: bookingId },
    data,
    select: { id: true, status: true },
  })

  emitEvent({ type: "booking-status", bookingId: booking.id, status: booking.status })

  if (status === "COMPLETED") {
    await applyRewardsOnBookingCompletion(prisma, bookingId)
  }

  if (idempotencyKey) {
    await prisma.auditLog.create({
      data: { userId: token.uid as string, action: "BOOKING_STATUS", metadata: { bookingId, idempotencyKey, status } },
    })
  }

  return Response.json({ booking })
}
