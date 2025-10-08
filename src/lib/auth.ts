import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/src/lib/db";
import { compareAsc } from "date-fns";

export type AppUserRole = "user" | "station_owner" | "admin";

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  providers: [
    Credentials({
      name: "OTP",
      credentials: {
        email: { label: "Email", type: "text", required: false },
        phone: { label: "Phone", type: "text", required: false },
        code: { label: "OTP Code", type: "text", required: true },
      },
      async authorize(creds) {
        const email = (creds.email as string | undefined)?.trim() || undefined;
        const phone = (creds.phone as string | undefined)?.trim() || undefined;
        const code = (creds.code as string).trim();

        if ((!email && !phone) || !code) return null;

        const token = await prisma.otpToken.findFirst({
          where: {
            code,
            ...(email ? { email } : {}),
            ...(phone ? { phone } : {}),
          },
          orderBy: { createdAt: "desc" },
        });

        if (!token) return null;
        if (compareAsc(new Date(), token.expiresAt) === 1) {
          // expired
          return null;
        }

        // upsert user by email or phone
        const user = await prisma.user.upsert({
          where: email ? { email } : { phone: phone! },
          update: {},
          create: {
            email,
            phone,
            role: "user",
            name: email ?? phone ?? "New User",
          },
        });

        // Optionally delete used OTPs (keep last few minutes for audit)
        await prisma.otpToken.deleteMany({
          where: {
            ...(email ? { email } : {}),
            ...(phone ? { phone } : {}),
            code,
          },
        });

        return {
          id: user.id,
          email: user.email ?? undefined,
          name: user.name ?? undefined,
          // phone not standard field; we'll include it in token in callbacks
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const dbUser = await prisma.user.findFirst({
          where: {
            OR: [{ email: user.email ?? "" }, { id: (user as any).id }],
          },
          select: { id: true, role: true, phone: true },
        });
        if (dbUser) {
          token.uid = dbUser.id;
          token.role = dbUser.role;
          token.phone = dbUser.phone;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.uid;
        (session.user as any).role = token.role;
        (session.user as any).phone = token.phone;
      }
      return session;
    },
  },
  pages: {},
};
