import NextAuth from "next-auth"
import { authConfig } from "@/src/lib/auth"

const handler = NextAuth(authConfig)

export const GET = handler
export const POST = handler
