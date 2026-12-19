# BYOMem4AI for OpenCode 2

| [简体中文](./README.md) | English |
| ----------------------- | ------- |

<div align="center">

A plugin that brings extra [BYOMem4AI](https://github.com/AkademiyaEdu/BYOMem4AI/blob/main/README.en.md) features to OpenCode 2

</div>

## Features

| Feature                    | What the plugin does                                                                                                           | Server setup                                                                                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Automatic memory injection | Adds selected memories and catalogs to the system prompt in new sessions and refreshes them after context compaction.          | [Long-term memory](https://github.com/AkademiyaEdu/BYOMem4AI/blob/main/README.en.md#long-term-memory)                                                                                               |
| Incremental indexing       | Asks BYOMem4AI to update the session’s vector index after each turn so you can search new messages without waiting 60 seconds. | [Conversation history](https://github.com/AkademiyaEdu/BYOMem4AI/blob/main/README.en.md#conversation-history) and [Search](https://github.com/AkademiyaEdu/BYOMem4AI/blob/main/README.en.md#search) |

## Installation

Enable [HTTP mode](https://github.com/AkademiyaEdu/BYOMem4AI/blob/main/README.en.md#http-mode) in BYOMem4AI, then add the following to `~/.config/opencode/opencode.jsonc` on the machine running the OpenCode 2 server. OpenCode will install the plugin directly from GitHub.

```jsonc
{
  "plugins": [
    {
      "package": "github:AkademiyaEdu/BYOMem4AI-opencode2-plugin",
      "options": {
        // BYOMem4AI server URL, without the trailing /mcp
        "url": "http://127.0.0.1:8765",
        // Use the source name from config.yaml, e.g. opencode for sources.opencode
        "source": "opencode",
        // Use your BYOMem4AI token, {env:ENV_NAME}, or {file:/path/to/token}.
        // Omit this option if authentication is disabled.
        "token": "...",

        // If you only need incremental indexing, omit both options below.
        // Ask your AI to create the user node, then uncomment this line
        // to include its contents in the system prompt.
        // "inject": ["user"],

        // Include directory listings and summaries. Set a depth for each directory.
        "catalog": {
          "/": 1,
          // "project": 2,
        },
      },
    },
  ],
}
```

## LICENSE

See [LICENSE](./LICENSE).
