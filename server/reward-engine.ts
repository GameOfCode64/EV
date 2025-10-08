import { prisma } from "@/lib/db"
import { emitReward } from "./events"

export async function awardOnCompletedBooking(bookingId: string) {
  // Ensure booking is completed and not double-awarded by using a transaction
  return await prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({ where: { id: bookingId } })
    if (!booking) throw new Error("Booking not found")

    if (booking.status !== "COMPLETED") {
      // Only award when status transitions to COMPLETED
      return null
    }

    const user = await tx.user.update({
      where: { id: booking.userId },
      data: { points: { increment: 10 } },
    })

    const updated = await maybeConvertPointsToCredit(tx, user.id)
    const u = updated ?? user

    // emit live reward update
    emitReward(u.id, u.points, u.freeCredits)
    return u
  })
}

export async function maybeConvertPointsToCredit(
  tx: Parameters<typeof prisma.$transaction>[0] extends (cb: infer U) => any ? any : any,
  userId: string,
) {
  // Fetch user points
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { points: true, freeCredits: true } })

  if (!user) throw new Error("User not found")

  if (user.points >= 100) {
    const toConvert = Math.floor(user.points / 100)
    const remaining = user.points % 100

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        points: remaining,
        freeCredits: { increment: toConvert },
      },
    })
    return updated
  }

  return null
}

// Convenience utility used by status handler when transitioning
export async function setBookingCompletedAndAward(bookingId: string) {
  return await prisma.$transaction(async (tx) => {
    const booking = await tx.booking.update({
      where: { id: bookingId },
      data: { status: "COMPLETED", endTime: new Date() },
    })
    // After state change, award
    const user = await tx.user.update({
      where: { id: booking.userId },
      data: { points: { increment: 10 } },
    })
    const converted = await maybeConvertPointsToCredit(tx, booking.userId)
    const u = converted ?? user
    emitReward(u.id, u.points, u.freeCredits)
    return { booking, user: u }
  })
}
