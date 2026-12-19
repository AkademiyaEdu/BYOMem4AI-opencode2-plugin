type Memory = { path: string; content: string | null }
type Catalog = { path: string; catalog: Record<string, unknown> }

export function createApi(url: string, token: string | undefined, signal: AbortSignal) {
  const base = new URL(url)
  base.pathname = base.pathname.replace(/\/+$/, "") + "/api/"
  const headers = new Headers({ "Content-Type": "application/json" })
  if (token) headers.set("Authorization", `Bearer ${token.trim()}`)

  async function post(path: string, body: unknown) {
    const endpoint = new URL(base)
    endpoint.pathname += path
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
    })
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
    return response
  }

  return {
    async read(paths: string[]): Promise<{ memories: Memory[] }> {
      return (await post("memories/read", { paths })).json()
    },
    async catalog(queries: { path: string; depth: number }[]): Promise<{ catalogs: Catalog[] }> {
      return (await post("catalog", { queries })).json()
    },
    async enqueue(source: string, sessionID: string) {
      await post("index-jobs", { source, session_id: sessionID })
    },
  }
}

export type Api = ReturnType<typeof createApi>
