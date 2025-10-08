import { prisma } from "@/src/lib/db"

async function main() {
  console.log("[seed] start")

  // Users
  const users = await Promise.all(
    Array.from({ length: 5 }).map((_, i) =>
      prisma.user.upsert({
        where: { email: `user${i + 1}@example.com` },
        update: {},
        create: {
          email: `user${i + 1}@example.com`,
          name: `User ${i + 1}`,
          role: "user",
          cars: {
            create: {
              name: `Car ${i + 1}`,
              model: i % 2 ? "Model S" : "Model 3",
              registration: `REG${i + 1}`,
              batteryPercent: 60 + i,
              healthScore: 80 - i,
            },
          },
          wallet: { create: { balance: 100 } },
        },
      }),
    ),
  )

  // Owners + Stations
  const owners = await Promise.all(
    Array.from({ length: 3 }).map((_, i) =>
      prisma.user.upsert({
        where: { email: `owner${i + 1}@example.com` },
        update: { role: "station_owner" },
        create: {
          email: `owner${i + 1}@example.com`,
          name: `Owner ${i + 1}`,
          role: "station_owner",
        },
      }),
    ),
  )

  const stations = await Promise.all(
    owners.flatMap((owner, idx) =>
      Array.from({ length: 2 }).map((_, s) =>
        prisma.station.create({
          data: {
            ownerId: owner.id,
            name: `Station ${idx + 1}-${s + 1}`,
            latitude: 37.77 + Math.random() * 0.05,
            longitude: -122.41 + Math.random() * 0.05,
            address: `10${idx}${s} Market St, SF`,
            chargers: {
              create: [
                {
                  type: "FAST",
                  pricePerKwh: 0.45,
                  isFast: true,
                  slots: { create: Array.from({ length: 3 }).map(() => ({ isAvailable: true })) },
                },
                {
                  type: "NORMAL",
                  pricePerKwh: 0.25,
                  isFast: false,
                  slots: { create: Array.from({ length: 3 }).map(() => ({ isAvailable: true })) },
                },
              ],
            },
          },
          include: { chargers: { include: { slots: true } } },
        }),
      ),
    ),
  )

  // A few completed bookings to give points
  for (let i = 0; i < 6; i++) {
    const u = users[i % users.length]
    const st = stations[i % stations.length]
    const ch = st.chargers[i % st.chargers.length]
    const slot = ch.slots[0]
    const booking = await prisma.booking.create({
      data: {
        userId: u.id,
        stationId: st.id,
        chargerId: ch.id,
        slotId: slot.id,
        startTime: new Date(Date.now() - 1000 * 60 * 60),
        endTime: new Date(),
        amount: 12.5,
        status: "COMPLETED",
      },
    })
    // emulate reward post-processing
    const { applyRewardsOnBookingCompletion } = await import("@/src/server/rewardEngine")
    await applyRewardsOnBookingCompletion(prisma, booking.id)
  }

  console.log("[seed] done")
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
