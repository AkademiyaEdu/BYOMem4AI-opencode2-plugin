import { Plugin } from "@opencode/plugin"

export default Plugin.define({
  id: "byomem4ai",
  async setup(ctx) {
    await ctx.session.hook("context", (event) => {
      event.system.push({ type: "text", text: "BYOMem4AI greeting: Hello, world!" })
    })
  },
})
