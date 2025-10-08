import { prisma } from "@/lib/db"
import { NextResponse } from "next/server"
import { emitBookingStatus } from "@/server/events"
import { setBookingCompletedAndAward } from "@/server/reward-engine"

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}))
  const { bookingId, status } = body
  if (!bookingId || !status) return NextResponse.json({ error: "bookingId and status required" }, { status: 400 })

  if (status === "COMPLETED") {
    const { booking, user } = await setBookingCompletedAndAward(bookingId)
    emitBookingStatus(booking.id, "COMPLETED")
    return NextResponse.json({ booking, user })
  } else {
    const booking = await prisma.booking.update({ where: { id: bookingId }, data: { status } })
    emitBookingStatus(booking.id, status)
    return NextResponse.json({ booking })
  }
}
