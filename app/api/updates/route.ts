import type { NextRequest } from "next/server"
import { events } from "@/src/server/events"

export const runtime = "nodejs" // ensure server runtime in Next.js

export async function GET(_req: NextRequest) {
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder()
      const send = (data: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
      }
      const listener = (msg: unknown) => send(msg)
      events.on("message", listener)

      // initial heartbeat
      send({ type: "hello" })

      const heartbeat = setInterval(() => send({ type: "ping", t: Date.now() }), 25000)

      return () => {
        clearInterval(heartbeat)
        events.off("message", listener)
      }
    },
  })
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  })
}
