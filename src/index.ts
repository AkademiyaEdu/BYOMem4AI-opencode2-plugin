import { Plugin } from "@opencode/plugin"
import { createApi } from "./api"
import { setupMemory } from "./memory"
import { setupTools } from "./tools"

export default Plugin.define({
  id: "byomem4ai",
  async setup(ctx) {
    const { url, source, token } = ctx.options
    if (typeof url !== "string" || !url.trim() || typeof source !== "string" || !source.trim()) {
      throw new Error("BYOMem4AI requires options.url and options.source")
    }

    const controller = new AbortController()
    const { signal } = controller
    const api = createApi(url, token, signal)
    await setupTools(ctx)
    await setupMemory(ctx, api, signal)

    const events = ctx.event.subscribe({
      types: [
        // Match the events OpenCode projects into SQLite idle messages.
        "session.execution.succeeded",
        "session.execution.failed",
        "session.execution.interrupted",
        // Refreshing a missing session removes its indexed turns.
        "session.deleted",
      ],
      signal,
    })

    async function watchSessions() {
      for await (const { type, data } of events) {
        // Shutdown suspends the turn for a later resume.
        if (type === "session.execution.interrupted" && data.reason === "shutdown") continue

        try {
          await api.enqueue(source, data.sessionID)
        } catch (error) {
          if (signal.aborted) return
          console.warn(`BYOMem4AI: failed to enqueue ${data.sessionID}`, error)
        }
      }
    }

    void watchSessions().catch((error) => {
      if (!signal.aborted) console.error("BYOMem4AI: session subscription failed", error)
    })
    return () => controller.abort()
  },
})
