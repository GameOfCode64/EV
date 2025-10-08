import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"
import { prisma } from "@/src/lib/db"
import { redeemFreeCredit } from "@/src/server/rewardEngine"
import { emitReward } from "@/src/server/events"

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.AUTH_SECRET })
  if (!token?.uid) return new Response("Unauthorized", { status: 401 })

  try {
    const res = await redeemFreeCredit(prisma, token.uid as string)
    const user = await prisma.user.findUnique({
      where: { id: token.uid as string },
      select: { points: true, freeCredits: true },
    })
    if (user) emitReward(token.uid as string, user.points, user.freeCredits)
    return Response.json(res)
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 400 })
  }
}
