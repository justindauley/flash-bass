/* Flash Bass - manual handoff between devices using the system file picker. */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el, store = FB.store;

  function shareable(file) {
    try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); }
    catch (e) { return false; }
  }

  function summary(label, p) {
    function amount(n, what) { return n + ' ' + what + (n === 1 ? '' : 's'); }
    var known = Object.keys(p.study).filter(function (id) { return p.study[id].confident; }).length;
    return el('div', { class: 'transfer-summary' },
      el('strong', { text: label }), el('b', { text: p.xp + ' XP' }),
      el('span', { text: 'Level ' + p.unlockedLevel + ' · ' + amount(p.stats.answered, 'answer') }),
      el('span', { text: amount(Object.keys(p.completed).length, 'module') + ' · ' + amount(known, 'confident card') }));
  }

  FB.screens.transfer = function (root, message) {
    var status = el('div', { class: 'transfer-status small', role: 'status', text: message || '' });
    var controls = el('div', { class: 'transfer-actions' });
    var preview = el('div', { class: 'transfer-preview', tabindex: '-1' });
    var input = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: choose });
    var share = typeof File === 'function' && shareable(new File(['{}'], 'Flash-Bass.json', { type: 'application/json' }));

    function button(text, style, fn) {
      return el('button', { class: 'btn ' + style, type: 'button', text: text, onclick: fn });
    }

    function save(useShare) {
      var text = store.exportProgress();
      if (!text) { status.textContent = 'Can’t read saved progress. Keep this tab open and check browser storage.'; return; }
      var name = 'Flash-Bass-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json';
      var blob = new Blob([text], { type: 'application/json' });
      if (blob.size > store.transferLimit) { status.textContent = 'This save is too large to transfer.'; return; }
      if (useShare) {
        var file = new File([blob], name, { type: blob.type });
        status.textContent = 'Choose Save to Files, then iCloud Drive.';
        if (shareable(file)) {
          navigator.share({ files: [file] }).catch(function (err) {
            status.textContent = err.name === 'AbortError' ? 'Canceled.' : 'Try Download file instead.';
          });
        } else status.textContent = 'Try Download file instead.';
        return;
      }
      var url = URL.createObjectURL(blob);
      var link = el('a', { href: url, download: name, hidden: true });
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      status.textContent = 'Look for the Flash-Bass file in Downloads. Move it to iCloud Drive if needed.';
    }

    function choose() {
      var file = input.files[0];
      input.value = '';
      if (!file) return;
      if (file.size > store.transferLimit) { status.textContent = 'Choose a Flash Bass file under 5 MB.'; return; }
      var reader = new FileReader();
      controls.hidden = true;
      status.textContent = 'Reading file…';
      reader.onerror = function () { controls.hidden = false; status.textContent = 'Can’t open this file. Try downloading it first.'; };
      reader.onload = function () { controls.hidden = false; show(store.previewTransfer(reader.result)); };
      reader.readAsText(file);
    }

    function close(msg) {
      U.clear(preview);
      controls.hidden = false;
      status.textContent = msg;
      open.focus();
    }

    function show(plan) {
      if (!plan) {
        status.textContent = store._saveFailing() ? 'Wait for progress to save, then try again.' :
          'Can’t load this save. Choose a valid Flash Bass progress file and check device storage.';
        return;
      }
      if (plan.same) { close('This device already has the same progress. Nothing changed.'); return; }
      controls.hidden = true;
      status.textContent = '';
      var undo = plan.undo;
      U.clear(preview).appendChild(el('div', {},
        summary('This device', plan.before),
        summary(undo ? 'Before last transfer' : 'Selected file', plan.incoming),
        !undo ? el('p', { class: 'small muted', text: 'Saved ' + new Date(plan.at).toLocaleString() }) : null,
        plan.before.xp > plan.incoming.xp || plan.before.unlockedLevel > plan.incoming.unlockedLevel ||
          plan.before.stats.answered > plan.incoming.stats.answered ?
          el('strong', { class: 'transfer-warning', text: 'This device is further ahead on some scores.' }) : null,
        el('p', { class: 'small', text: 'This replaces progress on this device. Scores won’t combine. Your settings stay here. You can undo the most recent replacement.' }),
        el('div', { class: 'transfer-actions' },
          button(undo ? 'Restore previous progress' : 'Replace progress', 'primary transfer-confirm', function () {
            if (!store.confirmTransfer(plan)) { close('Nothing replaced. Check for newer progress or low storage, then try again.'); return; }
            FB.screens.settings(root, undo ? 'Previous progress restored.' : 'Progress loaded. You’re ready to practice here.');
            root.querySelector('.transfer-panel').scrollIntoView({ block: 'center' });
          }), button('Cancel', 'ghost', function () { close('Nothing changed.'); }))));
      preview.focus();
      preview.scrollIntoView({ block: 'center' });
    }

    var open = button('Open progress file', 'transfer-open', function () { input.click(); });
    U.append(controls, [
      share ? button('Save via Share…', 'primary transfer-share', function () { save(true); }) : null,
      button('Download file', (share ? 'ghost' : 'primary') + ' transfer-download', function () { save(false); }),
      open,
      store.get().previousTransfer ? button('Undo last transfer', 'ghost transfer-undo', function () { show(store.previewTransfer()); }) : null
    ]);
    return el('section', { class: 'card-box transfer-panel' },
      el('h2', { class: 'section-title', text: 'Transfer progress' }),
      el('p', { class: 'small', text: 'Save your progress file to iCloud Drive. On the other device, open it in Settings before you play.' }),
      el('p', { class: 'small muted', text: 'Repeat when switching back. There’s no automatic sync.' }),
      input, controls, preview, status);
  };
})();
