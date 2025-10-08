import { prisma } from "@/src/lib/db"
import {
  applyRewardsOnBookingCompletion,
  REWARD_POINTS_PER_COMPLETION,
  POINTS_TO_FREE_CREDIT,
} from "@/src/server/rewardEngine"

async function run() {
  console.log("[test] reward engine")
  // setup: user with 95 points
  const user = await prisma.user.create({
    data: {
      email: "test-reward@example.com",
      name: "Test Reward",
      role: "user",
      points: POINTS_TO_FREE_CREDIT - 5,
      freeCredits: 0,
    },
  })
  const owner = await prisma.user.create({
    data: { email: "owner-reward@example.com", role: "station_owner", name: "Owner" },
  })
  const station = await prisma.station.create({
    data: { ownerId: owner.id, name: "R Station", latitude: 0, longitude: 0, address: "Nowhere" },
  })
  const charger = await prisma.charger.create({
    data: { stationId: station.id, type: "FAST", pricePerKwh: 0.3, isFast: true },
  })
  const booking = await prisma.booking.create({
    data: {
      userId: user.id,
      stationId: station.id,
      chargerId: charger.id,
      startTime: new Date(),
      amount: 5,
      status: "COMPLETED",
    },
  })

  await applyRewardsOnBookingCompletion(prisma, booking.id)
  const updated = await prisma.user.findUnique({ where: { id: user.id } })

  if (!updated) throw new Error("User not found after test")
  console.log("[test] points:", updated.points, "freeCredits:", updated.freeCredits)

  const expectedPoints = POINTS_TO_FREE_CREDIT - 5 + REWARD_POINTS_PER_COMPLETION - POINTS_TO_FREE_CREDIT // 95 + 10 - 100 = 5
  const expectedCredits = 1
  if (updated.points !== expectedPoints) throw new Error(`Expected points ${expectedPoints}, got ${updated.points}`)
  if (updated.freeCredits !== expectedCredits)
    throw new Error(`Expected credits ${expectedCredits}, got ${updated.freeCredits}`)

  console.log("[test] PASS")
}

run().catch((e) => {
  console.error("[test] FAIL", e)
  process.exit(1)
})
