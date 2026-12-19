import type { Plugin } from "@opencode/plugin"
import type { Api } from "./api"

export async function setupMemory(ctx: Plugin.Context, api: Api, signal: AbortSignal) {
  const { inject = [], catalog = {} } = ctx.options
  if (!Array.isArray(inject) || !inject.every((path) => typeof path === "string" && path.trim())) {
    throw new Error("BYOMem4AI options.inject must be an array of memory paths")
  }
  if (!catalog || typeof catalog !== "object" || Array.isArray(catalog)) {
    throw new Error("BYOMem4AI options.catalog must map paths to depths")
  }
  const queries = Object.entries(catalog).map(([path, depth]) => {
    if (!path.trim() || typeof depth !== "number" || !Number.isInteger(depth) || depth < 1) {
      throw new Error("BYOMem4AI options.catalog requires paths with positive integer depths")
    }
    return { path, depth }
  })
  if (!inject.length && !queries.length) return

  async function readMemories() {
    if (!inject.length) return []
    const { memories } = await api.read(inject)
    return memories.filter(({ content }) => content?.trim()).map(({ path, content }) => `## ${path}\n${content}`)
  }

  async function readCatalogs() {
    if (!queries.length) return []
    const { catalogs } = await api.catalog(queries)
    return catalogs.map(({ path, catalog }) => `## Catalog: ${path}\n${JSON.stringify(catalog)}`)
  }

  async function load() {
    const sections: string[] = []
    for (const result of await Promise.allSettled([readMemories(), readCatalogs()])) {
      if (result.status === "fulfilled") sections.push(...result.value)
      else if (!signal.aborted) console.warn("BYOMem4AI: failed to load memory context", result.reason)
    }
    return sections.length ? `# BYOMem4AI\n\n${sections.join("\n\n")}` : ""
  }

  const cache = new Map<string, Promise<string>>()
  await ctx.session.hook("context", async ({ sessionID, system }) => {
    let pending = cache.get(sessionID)
    if (!pending) {
      pending = load()
      cache.set(sessionID, pending)
    }
    const text = await pending
    if (text) system.push({ type: "text", text })
  })

  // A background summary may never be used. Refresh only once a checkpoint lands.
  async function invalidate() {
    const events = ctx.event.subscribe({ types: ["session.compaction.ended", "session.deleted"], signal })
    for await (const { data } of events) cache.delete(data.sessionID)
  }
  void invalidate().catch((error) => {
    if (!signal.aborted) console.error("BYOMem4AI: cache subscription failed", error)
  })
}
