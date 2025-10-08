import type { NextRequest } from "next/server"
import { prisma } from "@/src/lib/db"
import { getToken } from "next-auth/jwt"

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.AUTH_SECRET })
  if (!token?.uid) return new Response("Unauthorized", { status: 401 })

  const body = await req.json().catch(() => ({}))
  const { stationId, chargerId, slotId, startTime, amount } = body

  // Optional: validate slot availability
  if (slotId) {
    const slot = await prisma.slot.findUnique({ where: { id: slotId } })
    if (!slot?.isAvailable) return Response.json({ error: "Slot not available" }, { status: 400 })
  }

  const booking = await prisma.booking.create({
    data: {
      userId: token.uid as string,
      stationId,
      chargerId,
      slotId,
      startTime: new Date(startTime),
      amount: Number(amount) || 0,
      status: "PENDING",
    },
  })

  if (slotId) {
    await prisma.slot.update({ where: { id: slotId }, data: { isAvailable: false } })
  }

  return Response.json({ booking })
}
