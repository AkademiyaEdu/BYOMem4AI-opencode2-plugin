import type { Plugin } from "@opencode/plugin"

export async function setupTools(ctx: Plugin.Context) {
  const { mcp, direct = [] } = ctx.options
  if (!Array.isArray(direct) || !direct.every((name) => typeof name === "string" && name.trim())) {
    throw new Error("BYOMem4AI options.direct must be an array of MCP tool names")
  }
  if (!direct.length) return
  if (typeof mcp !== "string" || !mcp.trim()) {
    throw new Error("BYOMem4AI options.direct requires the MCP server name in options.mcp")
  }

  // OpenCode normalizes both the MCP namespace and the tool name for direct calls.
  const normalize = (name: string) => name.replace(/[^a-zA-Z0-9_-]/g, "_")
  const namespace = normalize(mcp)
  const names = new Set<string>(direct)
  const ids = Array.from(names, (name) => `${namespace}_${normalize(name)}`)
  await ctx.tool.transform((editor) => {
    const grammar = editor.get("patch")?.freeform
    for (const tool of editor.list()) {
      if (tool.options?.namespace !== namespace || !names.has(tool.name)) continue
      editor.update(tool.id, (draft) => {
        draft.options = { ...draft.options, codemode: false }
        if (draft.name === "patch" && grammar?.type === "lark") draft.freeform = { ...grammar }
      })
    }
  })

  await ctx.session.hook("context", ({ tools, system }) => {
    // Follow the native editing tools selected for this request, even after a model switch.
    const patch = `${namespace}_patch`
    const edit = `${namespace}_edit`
    if (names.has("patch") && names.has("edit") && tools[patch] && tools[edit]) {
      if (tools.patch && !tools.edit) delete tools[edit]
      else if (tools.edit && !tools.patch) delete tools[patch]
    }

    const visible = ids.filter((id) => Object.hasOwn(tools, id))
    if (visible.length) {
      system.push({ type: "text", text: `Call these BYOMem4AI tools directly, outside execute: ${visible.join(", ")}.` })
    }
  })
}
