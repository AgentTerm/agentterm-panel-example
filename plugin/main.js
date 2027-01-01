// Host side of the session board. This file runs in the plugin's hidden sandboxed window.
// The only way out of that window is the global `agentterm` object; every call returns a Promise.
// It is written as a plain script: no imports, no build step.
(function () {
  'use strict';
  var PANEL = 'board';          // the panel id from agentterm-plugin.json
  var known = new Map();        // session id -> last state seen, to notice changes

  // Read the sessions (needs the "sessions:read" permission) and send them to the panel.
  function publish() {
    return agentterm.sessions.list().then(function (sessions) {
      announce(sessions);
      return agentterm.panel.post(PANEL, { type: 'sessions', sessions: sessions });
    }).catch(function (error) {
      return agentterm.panel.post(PANEL, { type: 'error', message: String(error && error.message || error) });
    });
  }

  // Tell the user when a session changes state (needs the "notifications" permission).
  // The application allows 6 notifications a minute per plugin; a rejected call is ignored here.
  function announce(sessions) {
    var first = known.size === 0;
    var seen = new Map();
    sessions.forEach(function (session) {
      var before = known.get(session.id);
      seen.set(session.id, session.status);
      if (!first && before !== undefined && before !== session.status) {
        agentterm.notify(String(session.title), String(session.status)).catch(function () {});
      }
    });
    known = seen;
  }

  // Panel -> host. The panel asks for data when it opens and when its button is pressed.
  // Whatever it sends, the answer is the current list, so this does not depend on the message content.
  agentterm.panel.onMessage(function () { publish(); });

  // Host -> panel, whenever a session is added, removed or changes.
  agentterm.sessions.onChange(function () { publish(); });

  // The command declared under contributes.commands. It appears in the search panel.
  agentterm.commands.register('refresh', function () { return publish(); });

  publish();
})();
