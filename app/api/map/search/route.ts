import type { NextRequest } from "next/server"
import { prisma } from "@/src/lib/db"

// Haversine distance in KM
function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (d: number) => (d * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const chargerType = url.searchParams.get("chargerType") as "FAST" | "NORMAL" | null
  const priceMin = Number(url.searchParams.get("priceMin") ?? "0")
  const priceMax = Number(url.searchParams.get("priceMax") ?? "1000000")
  const availability = url.searchParams.get("availability") // 'true' | 'false' | null
  const lat = Number(url.searchParams.get("lat") ?? "0")
  const lng = Number(url.searchParams.get("lng") ?? "0")
  const distanceLimit = Number(url.searchParams.get("distanceKm") ?? "0")

  // Fetch stations + chargers
  const stations = await prisma.station.findMany({
    include: {
      chargers: {
        where: {
          ...(chargerType ? { type: chargerType } : {}),
          pricePerKwh: { gte: priceMin, lte: priceMax },
        },
        include: {
          slots: availability ? { where: { isAvailable: availability === "true" } } : true,
        },
      },
      reviews: true,
    },
    take: 200,
  })

  // Filter by distance in memory if lat/lng provided
  const filtered = stations.filter((s) => {
    if (distanceLimit > 0 && lat && lng) {
      const dist = distanceKm(lat, lng, s.latitude, s.longitude)
      if (dist > distanceLimit) return false
    }
    // Ensure there is at least one charger passing charger filters
    return s.chargers.length > 0
  })

  return Response.json({ results: filtered })
}
