// Panel side of the session board. This page runs in a sandboxed frame in the work panel.
// There is no `agentterm` object here. The panel and the plugin's host exchange plain data with postMessage;
// the main window passes each message on unchanged.
(function () {
  'use strict';
  var list = document.getElementById('list');
  var note = document.getElementById('note');

  function send(message) { window.parent.postMessage(message, '*'); }

  // Everything from the host is shown with textContent, never as HTML.
  function show(sessions) {
    list.textContent = '';
    note.textContent = sessions.length ? '' : 'No sessions.';
    sessions.forEach(function (session) {
      var item = document.createElement('li');
      add(item, 'title', session.title);
      add(item, 'status', session.status);
      add(item, 'detail', [session.agent, session.project].filter(Boolean).join(' · '));
      list.appendChild(item);
    });
  }
  function add(parent, name, value) {
    var node = document.createElement('span');
    node.className = name;
    node.textContent = value === undefined || value === null ? '' : String(value);
    parent.appendChild(node);
  }

  // Host -> panel.
  window.addEventListener('message', function (event) {
    var message = event.data;
    if (!message || typeof message !== 'object') return;
    if (message.type === 'sessions' && Array.isArray(message.sessions)) show(message.sessions);
    if (message.type === 'error') note.textContent = String(message.message);
  });

  // Panel -> host.
  document.getElementById('refresh').addEventListener('click', function () { send({ type: 'refresh' }); });
  send({ type: 'ready' });
})();
