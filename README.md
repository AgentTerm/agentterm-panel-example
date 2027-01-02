# Session board (example)

An AgentTerm plugin with code: a panel that lists your sessions with their state, branch and how long they have been in that state, switches to the session you click, follows the application's theme, and notifies you when a session changes state (clicking the notification shows that session). It shows `main`, `panels`, `contributes.commands` and three permissions. About 150 lines, no libraries, no build step.

| File | Runs in | Does |
| --- | --- | --- |
| `plugin/main.js` | The plugin's hidden sandboxed host window | Reads the sessions, sends them to the panel, notifies, switches session on request, registers the "refresh" command |
| `plugin/panel.html`, `panel.css`, `panel.js` | A sandboxed frame in the work panel | Shows the list in the theme's colours, asks the host to refresh or to switch session |

## Messages

The panel has no `agentterm` object. It and the host exchange plain data, forwarded unchanged by the main window:

1. The panel loads and posts `{ type: "ready" }`. The Refresh button posts `{ type: "refresh" }`.
2. A click on a card posts `{ type: "focus", id }`. The host then calls `agentterm.sessions.focus(id)`.
3. The host answers any other message with `{ type: "sessions", sessions: [...], now }`, or `{ type: "error", message }`.
4. The host also sends the list whenever `agentterm.sessions.onChange` fires.
5. The application itself sends `{ agentterm: "theme", colors: {...} }` when the panel loads and when the theme changes.

The panel posts with `{ targetOrigin: "*", includeUserActivation: true }`. That is how the application knows a message follows a click in the panel: it lets a plugin navigate once, within 2 seconds of such a message, and refuses otherwise. After that one navigation, messages from the panel do not count for 2 seconds: the browser goes on calling a click recent for about five seconds, and one click is meant to be one navigation.

## Permissions

| Permission | Why |
| --- | --- |
| `sessions:read` | To list sessions: identifier, title, assistant, state, project display name, branch, whether it is a worktree, directory inside the project, and when the state began. No terminal content, no full paths |
| `notifications` | To tell you when a session changes state. AgentTerm allows 6 a minute |
| `navigate` | To switch to the session whose card you click. Only works right after your click |

It asks for nothing else: no terminal, file, Git or network access.

## Not verified

The example is installed, clicked and uninstalled in a real window by the application's own smoke test (`Tests/plugins-code-smoke.cjs`). System notifications are recorded there, not shown, so how a notification looks on each platform has not been checked.

## Use it as a repository

This directory is laid out as a repository root: `plugin/` is what ships, `tools/` and `.github/workflows/` are the same as in the [plugin template](https://github.com/AgentTerm/agentterm-plugin-template). Copy it as it is into a new repository named `agentterm-panel-example`, replace `AgentTerm` in `plugin/agentterm-plugin.json` with the owner, then:

```sh
node tools/validate.mjs plugin
node tools/pack.mjs plugin dist
git tag v1.1.0 && git push origin v1.1.0
```

MIT licence. 中文：这个目录按仓库根目录组织，原样拷进名为 `agentterm-panel-example` 的新仓库，把清单里的 `AgentTerm` 换成所有者即可校验、打包、打标签发布。
