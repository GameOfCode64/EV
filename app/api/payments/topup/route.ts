import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"
import { prisma } from "@/src/lib/db"
import { emitWallet } from "@/src/server/events"

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.AUTH_SECRET })
  if (!token?.uid) return new Response("Unauthorized", { status: 401 })
  const body = await req.json().catch(() => ({}))
  const amount = Number(body.amount || 0)
  if (amount <= 0) return Response.json({ error: "Invalid amount" }, { status: 400 })

  // TODO: Place Stripe/UPI initiation flow here
  // Example (pseudo):
  // const paymentIntent = await stripe.paymentIntents.create({ amount: amount * 100, currency: 'usd', ... })

  // For demo: instantly credit wallet
  const wallet = await prisma.wallet.upsert({
    where: { userId: token.uid as string },
    update: { balance: { increment: amount } },
    create: { userId: token.uid as string, balance: amount },
  })
  await prisma.transaction.create({
    data: {
      walletId: wallet.id,
      type: "TOPUP",
      amount,
      metadata: { provider: "stub", note: "Replace with Stripe/UPI" },
    },
  })

  await prisma.auditLog.create({
    data: { userId: token.uid as string, action: "WALLET_TOPUP", metadata: { amount } },
  })

  emitWallet(token.uid as string, wallet.balance)

  return Response.json({ ok: true, wallet })
}
