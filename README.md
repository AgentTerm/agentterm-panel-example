# Session board (example)

An AgentTerm plugin with code: a panel that lists your sessions and their state, and a notification when a session changes state. It shows `main`, `panels`, `contributes.commands` and two permissions. About 100 lines, no libraries, no build step.

| File | Runs in | Does |
| --- | --- | --- |
| `plugin/main.js` | The plugin's hidden sandboxed host window | Reads the sessions, sends them to the panel, notifies, registers the "refresh" command |
| `plugin/panel.html`, `panel.css`, `panel.js` | A sandboxed frame in the work panel | Shows the list and asks the host to refresh |

## Messages

The panel has no `agentterm` object. It and the host exchange plain data, forwarded unchanged by the main window:

1. The panel loads and posts `{ type: "ready" }`. The Refresh button posts `{ type: "refresh" }`.
2. The host answers any message with `{ type: "sessions", sessions: [...] }`, or `{ type: "error", message }`.
3. The host also sends the list whenever `agentterm.sessions.onChange` fires.

## Permissions

| Permission | Why |
| --- | --- |
| `sessions:read` | To list sessions: identifier, title, assistant, state, project display name. No terminal content, no full paths |
| `notifications` | To tell you when a session changes state. AgentTerm allows 6 a minute |

It asks for nothing else: no terminal, file, Git or network access.

## Not verified

The plugin specification (version 1, draft) names the session fields but not their property names. This example assumes `id`, `title`, `agent`, `status` and `project`, and that the host script is loaded as a classic script. It has been checked with the validator only, not in a running AgentTerm, because the plugin host is not released yet.

## Use it as a repository

This directory is laid out as a repository root: `plugin/` is what ships, `tools/` and `.github/workflows/` are the same as in the [plugin template](https://github.com/AgentTerm/agentterm-plugin-template). Copy it as it is into a new repository named `agentterm-panel-example`, replace `AgentTerm` in `plugin/agentterm-plugin.json` with the owner, then:

```sh
node tools/validate.mjs plugin
node tools/pack.mjs plugin dist
git tag v1.0.0 && git push origin v1.0.0
```

MIT licence. 中文：这个目录按仓库根目录组织，原样拷进名为 `agentterm-panel-example` 的新仓库，把清单里的 `AgentTerm` 换成所有者即可校验、打包、打标签发布。
