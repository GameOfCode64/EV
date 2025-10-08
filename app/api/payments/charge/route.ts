import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"
import { prisma } from "@/src/lib/db"

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.AUTH_SECRET })
  if (!token?.uid) return new Response("Unauthorized", { status: 401 })

  const body = await req.json().catch(() => ({}))
  const { bookingId, amount } = body as { bookingId: string; amount: number }
  if (!bookingId || !amount || amount <= 0) return Response.json({ error: "Invalid payload" }, { status: 400 })

  // TODO: Place Stripe/UPI charge flow here
  // For demo: debit wallet if sufficient funds
  const wallet = await prisma.wallet.findUnique({ where: { userId: token.uid as string } })
  if (!wallet || wallet.balance < amount) {
    return Response.json({ error: "Insufficient wallet balance" }, { status: 400 })
  }

  const updated = await prisma.wallet.update({
    where: { id: wallet.id },
    data: { balance: { decrement: amount } },
  })
  await prisma.transaction.create({
    data: { walletId: wallet.id, type: "PAYMENT", amount, metadata: { bookingId, provider: "stub" } },
  })
  await prisma.auditLog.create({
    data: { userId: token.uid as string, action: "WALLET_PAYMENT", metadata: { amount, bookingId } },
  })

  return Response.json({ ok: true, wallet: updated })
}
