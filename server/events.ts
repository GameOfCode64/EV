import { EventEmitter } from "events"

type UpdateEvent =
  | { type: "booking-status"; bookingId: string; status: string }
  | { type: "wallet"; userId: string; balance: number }
  | { type: "reward"; userId: string; points: number; freeCredits: number }

class UpdatesEmitter extends EventEmitter {}
export const updates = new UpdatesEmitter()

export function emitBookingStatus(bookingId: string, status: string) {
  updates.emit("message", { type: "booking-status", bookingId, status } as UpdateEvent)
}

export function emitWallet(userId: string, balance: number) {
  updates.emit("message", { type: "wallet", userId, balance } as UpdateEvent)
}

export function emitReward(userId: string, points: number, freeCredits: number) {
  updates.emit("message", { type: "reward", userId, points, freeCredits } as UpdateEvent)
}
