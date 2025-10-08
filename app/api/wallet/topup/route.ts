import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { emitWallet } from "@/server/events"

export async function POST(req: Request) {
  const session = await getServerSession()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { amount } = await req.json().catch(() => ({}))
  if (!amount || amount <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 })

  // Integrate Stripe/UPI here:
  // - Create PaymentIntent (Stripe) using process.env.STRIPE_SECRET_KEY
  // - Verify webhook and then credit the wallet
  // For demo purposes, we immediately credit the wallet.
  const wallet = await prisma.wallet.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id, balance: 0 },
    update: {},
  })

  const updated = await prisma.wallet.update({
    where: { id: wallet.id },
    data: {
      balance: { increment: amount },
      transactions: {
        create: {
          type: "TOPUP",
          amount,
          metadata: { source: "demo" },
        },
      },
    },
  })

  emitWallet(session.user.id, updated.balance)
  return NextResponse.json({ ok: true, balance: updated.balance })
}
