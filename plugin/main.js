// Host side of the session board. This file runs in the plugin's hidden sandboxed window.
// The only way out of that window is the global `agentterm` object; every call returns a Promise.
// It is written as a plain script: no imports, no build step.
(function () {
  'use strict';
  var PANEL = 'board';          // the panel id from agentterm-plugin.json
  var known = new Map();        // session id -> last state seen, to notice changes

  function fail(error) {
    return agentterm.panel.post(PANEL, { type: 'error', message: String(error && error.message || error) });
  }

  // Read the sessions (needs the "sessions:read" permission) and send them to the panel.
  // Each session has id, title, agent, status, project, branch, worktree, since, created and cwd.
  // `since` is when the session entered its current status, in milliseconds: the panel turns it
  // into "for 5 min". `now` travels along so that the panel does not depend on its own clock.
  function publish() {
    return agentterm.sessions.list().then(function (sessions) {
      announce(sessions);
      return agentterm.panel.post(PANEL, { type: 'sessions', sessions: sessions, now: Date.now() });
    }).catch(fail);
  }

  // Tell the user when a session changes state (needs the "notifications" permission).
  // The third argument is the session to show when the user clicks the notification.
  // The application allows 6 notifications a minute per plugin; a rejected call is ignored here.
  function announce(sessions) {
    var first = known.size === 0;
    var seen = new Map();
    sessions.forEach(function (session) {
      var before = known.get(session.id);
      seen.set(session.id, session.status);
      if (!first && before !== undefined && before !== session.status) {
        agentterm.notify(String(session.title), String(session.status), session.id).catch(function () {});
      }
    });
    known = seen;
  }

  // Panel -> host. "focus" comes from a click on a card: switch to that session (needs the
  // "navigate" permission). The application only allows this right after the user acted in the
  // panel, so it works for a click and is refused for anything the plugin tries on its own.
  // Any other message is a request for the current list.
  agentterm.panel.onMessage(function (_panel, message) {
    if (message && message.type === 'focus' && typeof message.id === 'string') {
      agentterm.sessions.focus(message.id).catch(fail);
      return;
    }
    publish();
  });

  // Host -> panel, whenever a session is added, removed or changes.
  agentterm.sessions.onChange(function () { publish(); });

  // The command declared under contributes.commands. It appears in the search panel.
  agentterm.commands.register('refresh', function () { return publish(); });

  publish();
})();
