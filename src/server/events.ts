import { EventEmitter } from "events"

export const events = new EventEmitter()

export type AppEvent =
  | { type: "booking-status"; bookingId: string; status: string }
  | { type: "slot-updated"; slotId: string; isAvailable: boolean }
  | { type: "wallet"; userId: string; balance: number }
  | { type: "reward"; userId: string; points: number; freeCredits: number }

export function emitEvent(evt: AppEvent) {
  events.emit("message", evt)
}

export function emitWallet(userId: string, balance: number) {
  events.emit("message", { type: "wallet", userId, balance } as AppEvent)
}

export function emitReward(userId: string, points: number, freeCredits: number) {
  events.emit("message", { type: "reward", userId, points, freeCredits } as AppEvent)
}
