import type { NextRequest } from "next/server";
import nodemailer from "nodemailer";
import { prisma } from "@/src/lib/db";
import { z } from "zod";

const otpRequestSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().min(6).max(20).optional(),
});

// Simple in-memory rate limiter
const globalAny = globalThis as unknown as {
  __otpLimiter?: Map<string, { count: number; resetAt: number }>;
};
if (!globalAny.__otpLimiter) globalAny.__otpLimiter = new Map();
const limiter = globalAny.__otpLimiter;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = otpRequestSchema.safeParse(body);
  if (!parsed.success)
    return Response.json({ error: "Invalid payload" }, { status: 400 });

  const { email, phone } = parsed.data;
  if (!email && !phone)
    return Response.json({ error: "Provide email or phone" }, { status: 400 });

  // rate limit per IP
  const ip =
    (
      req.headers.get("x-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "unknown"
    )
      .split(",")[0]
      .trim() || "unknown";

  const now = Date.now();
  const windowMs = 5 * 60 * 1000;
  const entry = limiter.get(ip);
  if (!entry || entry.resetAt < now) {
    limiter.set(ip, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
    if (entry.count > 5) {
      return Response.json(
        { error: "Rate limited. Try again later." },
        { status: 429 }
      );
    }
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 5); // 5 mins

  await prisma.otpToken.create({
    data: { email, phone, code, expiresAt },
  });

  // Send OTP email via Gmail
  if (email) {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Smart Auth" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: "Your OTP Code",
      html: `
        <h2>Verification Code</h2>
        <p>Your OTP code is: <b>${code}</b></p>
        <p>This code will expire in 5 minutes.</p>
      `,
    };

    await transporter.sendMail(mailOptions);
  }

  return Response.json({ ok: true, expiresAt });
}
