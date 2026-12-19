import { Plugin } from "@opencode/plugin"

export default Plugin.define({
  id: "byomem4ai",
  setup(ctx) {
    const { url, source, token } = ctx.options
    if (typeof url !== "string" || !url.trim() || typeof source !== "string" || !source.trim()) {
      throw new Error("BYOMem4AI requires options.url and options.source")
    }

    const endpoint = new URL(url)
    endpoint.pathname = endpoint.pathname.replace(/\/+$/, "") + "/api/index-jobs"
    const headers = new Headers({ "Content-Type": "application/json" })
    if (token) headers.set("Authorization", `Bearer ${token.trim()}`)

    const controller = new AbortController()
    const { signal } = controller
    // Match the events OpenCode projects into SQLite idle messages.
    const events = ctx.event.subscribe({
      types: ["session.execution.succeeded", "session.execution.failed", "session.execution.interrupted"],
      signal,
    })

    async function watchIdle() {
      for await (const { type, data } of events) {
        // Shutdown suspends the turn for a later resume.
        if (type === "session.execution.interrupted" && data.reason === "shutdown") continue

        try {
          const response = await fetch(endpoint, {
            method: "POST",
            headers,
            body: JSON.stringify({ source, session_id: data.sessionID }),
            signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
          })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
        } catch (error) {
          if (signal.aborted) return
          console.warn(`BYOMem4AI: failed to enqueue ${data.sessionID}`, error)
        }
      }
    }

    void watchIdle().catch((error) => {
      if (!signal.aborted) console.error("BYOMem4AI: idle subscription failed", error)
    })
    return () => controller.abort()
  },
})
