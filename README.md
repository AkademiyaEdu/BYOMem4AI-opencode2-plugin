# BYOMem4AI for OpenCode 2

<div align="center">

| 简体中文 | [English](./README.en.md) |
| -------- | ------------------------- |

[BYOMem4AI](https://github.com/AkademiyaEdu/BYOMem4AI) 为 OpenCode 2 提供额外功能的插件

</div>

## 项目功能

| 功能         | 安装插件后                                                                           | 服务端需要配置                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| 自动注入记忆 | 将指定的记忆和目录注入新会话的系统提示词，压缩上下文后重新注入                       | [长期记忆](https://github.com/AkademiyaEdu/BYOMem4AI#长期记忆)                                                         |
| 增量更新索引 | 每轮聊天结束后通知 BYOMem4AI 服务器更新该会话的向量索引，无需等待 60s 就能搜到新对话 | [历史会话](https://github.com/AkademiyaEdu/BYOMem4AI#历史会话)和[搜索](https://github.com/AkademiyaEdu/BYOMem4AI#搜索) |

## 安装

先给 BYOMem4AI 启用 [HTTP 模式](https://github.com/AkademiyaEdu/BYOMem4AI#http-模式)，然后只需在 OpenCode 2 服务端的 `~/.config/opencode/opencode.jsonc` 中加入以下配置，OpenCode 会自动从 GitHub 安装插件

```jsonc
{
  "plugins": [
    {
      "package": "github:AkademiyaEdu/BYOMem4AI-opencode2-plugin",
      "options": {
        // BYOMem4AI 服务地址，末尾不要加 /mcp
        "url": "http://127.0.0.1:8765",
        // 对应来源名，例如 sources.opencode 就填 opencode
        "source": "opencode",
        // 将主程序配置的 Token 填入，可以使用 `{env:ENV_NAME}` 或 `{file:/path/to/token}` 语法，关闭认证时可省略此项
        "token": "...",

        // 如果只需要增量更新会话索引，可以省略以下两项
        // 让 AI 创建 user 节点后取消下一行的注释，即可注入该节点的正文
        //
        // "inject": ["user"],

        // 注入目录和摘要，可以单独指定目录展开的深度
        "catalog": {
          "/": 1,
          // "project": 2,
        },
      },
    },
  ],
}
```

## 许可证

见 [LICENSE](./LICENSE)
