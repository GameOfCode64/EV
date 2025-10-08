# EV Charge Pro

Full-stack Next.js (App Router) app for EV Charging & Rewards using Prisma (PostgreSQL) and NextAuth (OTP). Features:
- OTP auth (email or phone) with NextAuth Credentials provider.
- Role-based access for `/app` (users), `/owner` (station owners), `/admin` (admins).
- Rewards: +10 points on completed booking; auto-convert 100 points to 1 free credit. Redeem endpoint.
- Wallet & transactions with stubbed Stripe/UPI endpoints.
- SSE updates for booking status: `GET /api/updates`.
- Map search endpoint with filters: `GET /api/map/search?chargerType=FAST&priceMin=0.2&priceMax=0.5&availability=true&lat=..&lng=..&distanceKm=5`.
- Seed script and reward-engine tests.

## Folder Tree (important parts)
- prisma/schema.prisma
- src/lib/db.ts
- src/lib/auth.ts
- src/server/rewardEngine.ts
- src/server/events.ts
- app/api/auth/[...nextauth]/route.ts
- app/api/otp/request/route.ts
- app/api/otp/verify/route.ts
- app/api/bookings/create/route.ts
- app/api/bookings/update-status/route.ts
- app/api/rewards/redeem/route.ts
- app/api/payments/topup/route.ts
- app/api/payments/charge/route.ts
- app/api/map/search/route.ts
- app/page.tsx
- middleware.ts
- scripts/seed.ts
- scripts/test-reward-engine.ts

## Environment
Set the following in the Vars panel:
- DATABASE_URL="postgresql://user:pass@host:port/db"
- AUTH_SECRET="a-strong-random-string"
- STRIPE_SECRET_KEY (optional, for real payments)
- NEXT_PUBLIC_GOOGLE_MAPS_API_KEY (optional, for map rendering on client)
- SMS/Email provider keys (optional) for sending OTPs

## Prisma
- Migrate: npx prisma migrate dev --name init
- Generate: npx prisma generate

## Seed
- Run the seed script from v0 scripts or Node: ts-node scripts/seed.ts (v0 can run scripts)

## Dev
- Start the preview in v0. App Router and API routes are ready.
- Auth endpoints: /api/auth/*, OTP endpoints: /api/otp/*
- Test SSE: curl -N http://localhost:3000/api/updates

## Tests
- Run reward engine tests via v0 scripts: ts-node scripts/test-reward-engine.ts

## Deployment
- Publish to Vercel via v0 "Publish".
- Ensure Vars: DATABASE_URL, AUTH_SECRET, and any payment/map provider keys.
- Replace stubbed Stripe/UPI code in `/api/payments/*` with real integrations. Follow Stripe docs.

## Notes
- OTP sending is stubbed; integrate Email/SMS providers where marked.
- Distance filtering is computed with Haversine in memory for demo; consider geospatial indexes in production.
- SSE is in-memory and not durable. Use a message broker for scale.
