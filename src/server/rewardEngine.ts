import type { PrismaClient } from "@prisma/client"

export const REWARD_POINTS_PER_COMPLETION = 10
export const POINTS_TO_FREE_CREDIT = 100

export async function applyRewardsOnBookingCompletion(prisma: PrismaClient, bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true, status: true, userId: true },
  })
  if (!booking) throw new Error("Booking not found")
  if (booking.status !== "COMPLETED") return { changed: false }

  const user = await prisma.user.findUnique({
    where: { id: booking.userId },
    select: { id: true, points: true, freeCredits: true },
  })
  if (!user) throw new Error("User not found")

  const newPoints = user.points + REWARD_POINTS_PER_COMPLETION
  let freeCredits = user.freeCredits
  let remainingPoints = newPoints

  // auto convert
  while (remainingPoints >= POINTS_TO_FREE_CREDIT) {
    freeCredits += 1
    remainingPoints -= POINTS_TO_FREE_CREDIT
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { points: remainingPoints, freeCredits },
    }),
    prisma.reward.create({
      data: {
        userId: user.id,
        points: REWARD_POINTS_PER_COMPLETION,
        reason: `Booking ${booking.id} completed`,
      },
    }),
  ])

  return {
    changed: true,
    pointsAdded: REWARD_POINTS_PER_COMPLETION,
    freeCreditsAwarded: freeCredits - user.freeCredits,
  }
}

export async function redeemFreeCredit(prisma: PrismaClient, userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, freeCredits: true } })
  if (!user) throw new Error("User not found")
  if (user.freeCredits <= 0) throw new Error("No free credits to redeem")

  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { freeCredits: { decrement: 1 } } }),
    prisma.auditLog.create({
      data: {
        userId,
        action: "REDEEM_CREDIT",
        metadata: { source: "api", reason: "User-initiated redeem" },
      },
    }),
  ])

  return { success: true }
}
