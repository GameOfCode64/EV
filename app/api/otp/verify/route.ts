import type { NextRequest } from "next/server";
import { prisma } from "@/src/lib/db";
import { compareAsc } from "date-fns";
import { z } from "zod";

const otpVerifySchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().min(6).max(20).optional(),
  code: z.string().min(4).max(8),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = otpVerifySchema.safeParse(body);
  if (!parsed.success)
    return Response.json({ error: "Invalid payload" }, { status: 400 });

  const { email, phone, code } = parsed.data;

  const token = await prisma.otpToken.findFirst({
    where: { code, ...(email ? { email } : {}), ...(phone ? { phone } : {}) },
    orderBy: { createdAt: "desc" },
  });

  if (!token)
    return Response.json(
      { ok: false, reason: "OTP not found" },
      { status: 400 }
    );

  if (compareAsc(new Date(), token.expiresAt) === 1) {
    return Response.json({ ok: false, reason: "OTP expired" }, { status: 400 });
  }

  // Clean expired tokens occasionally
  if (Math.random() < 0.1) {
    await prisma.otpToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }

  return Response.json({ ok: true });
}
