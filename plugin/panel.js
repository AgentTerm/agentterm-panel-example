// Panel side of the session board. This page runs in a sandboxed frame in the work panel.
// There is no `agentterm` object here. The panel and the plugin's host exchange plain data with postMessage;
// the main window passes each message on unchanged.
(function () {
  'use strict';
  var list = document.getElementById('list');
  var note = document.getElementById('note');
  var last = null;              // the latest { sessions, now } from the host
  var offset = 0;               // host clock minus this page's clock

  // includeUserActivation lets the application see that the message follows a click in this panel.
  // Without it a request to navigate is refused.
  function send(message) { window.parent.postMessage(message, { targetOrigin: '*', includeUserActivation: true }); }

  function lasted(since) {
    if (!since) return '';
    var minutes = Math.max(0, Math.floor((Date.now() + offset - since) / 60000));
    if (minutes < 1) return 'for less than a minute';
    if (minutes < 60) return 'for ' + minutes + ' min';
    return 'for ' + Math.floor(minutes / 60) + ' h ' + (minutes % 60) + ' min';
  }

  // Everything from the host is shown with textContent, never as HTML.
  function show() {
    var sessions = last ? last.sessions : [];
    list.textContent = '';
    note.textContent = sessions.length ? '' : 'No sessions.';
    sessions.forEach(function (session) {
      var item = document.createElement('li');
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'card';
      card.title = 'Switch to this session';
      add(card, 'title', session.title);
      add(card, 'status', session.status);
      add(card, 'detail', [session.agent, session.project, session.branch && (session.branch + (session.worktree ? ' (worktree)' : '')),
        session.cwd].filter(Boolean).join(' · '));
      add(card, 'time', lasted(session.since));
      // The host asks the application to switch. This is a click, so the application allows it.
      card.addEventListener('click', function () { send({ type: 'focus', id: session.id }); });
      item.appendChild(card);
      list.appendChild(item);
    });
  }
  function add(parent, name, value) {
    var node = document.createElement('span');
    node.className = name;
    node.textContent = value === undefined || value === null ? '' : String(value);
    parent.appendChild(node);
  }

  // The application sends the colours of the current theme when the panel loads and when the theme
  // changes: { agentterm: 'theme', colors: { bg, side, panel, tile, line, muted, ink, accent, red, green } }.
  function paint(colors) {
    Object.keys(colors).forEach(function (name) {
      if (/^[a-z]+$/.test(name) && /^#[0-9a-f]{3,8}$/i.test(colors[name])) document.documentElement.style.setProperty('--' + name, colors[name]);
    });
  }

  window.addEventListener('message', function (event) {
    var message = event.data;
    if (!message || typeof message !== 'object') return;
    // From the application.
    if (message.agentterm === 'theme' && message.colors && typeof message.colors === 'object') return paint(message.colors);
    // From the plugin's host.
    if (message.type === 'sessions' && Array.isArray(message.sessions)) {
      last = message;
      if (typeof message.now === 'number') offset = message.now - Date.now();
      show();
    }
    if (message.type === 'error') note.textContent = String(message.message);
  });

  // Panel -> host.
  document.getElementById('refresh').addEventListener('click', function () { send({ type: 'refresh' }); });
  // Keeps "for 5 min" current between changes.
  setInterval(function () { if (last) show(); }, 30000);
  send({ type: 'ready' });
})();
