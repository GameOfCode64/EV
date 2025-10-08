import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: "user" | "station_owner" | "admin"
      phone?: string | null
    } & DefaultSession["user"]
  }
  interface User {
    id: string
    role: "user" | "station_owner" | "admin"
    phone?: string | null
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    uid?: string
    role?: "user" | "station_owner" | "admin"
    phone?: string | null
  }
}
