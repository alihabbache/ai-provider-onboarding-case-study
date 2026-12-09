/* GiraffeOne (fictional) — shared app shell. Exposes window.FB for the POCs. */
(function () {
  'use strict';

  var KEY_PREFIX = 'giraffeone-poc-';
  var store = {
    get: function (k) { try { return window.localStorage.getItem(KEY_PREFIX + k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(KEY_PREFIX + k, v); } catch (e) { /* storage unavailable: preference lasts for this page view only */ } },
    clearAll: function () {
      try {
        Object.keys(window.localStorage).forEach(function (k) { if (k.indexOf(KEY_PREFIX) === 0) window.localStorage.removeItem(k); });
      } catch (e) { /* nothing to clear */ }
    }
  };

  var ICONS = {
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18" opacity=".55"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.6L22.5 17.5l-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/></svg>',
    plug: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6v14h6z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
    caret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6.5A8 8 0 1 1 21 12z"/></svg>',
    hook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 1 0-7l2-2a5 5 0 0 1 7 7l-1 1M14 11a5 5 0 0 1 0 7l-2 2a5 5 0 0 1-7-7l1-1"/></svg>'
  };

  var PROVIDERS = {
    openai:    { name: 'OpenAI',          models: ['gpt-4.1', 'gpt-4.1-mini', 'o4-mini'], extra: null },
    anthropic: { name: 'Anthropic Claude', models: ['Claude Sonnet', 'Claude Haiku', 'Claude Opus'], extra: null },
    gemini:    { name: 'Google Gemini',    models: ['Gemini Pro', 'Gemini Flash'], extra: null },
    azure:     { name: 'Azure OpenAI',     models: ['gpt-4.1 (deployment)', 'gpt-4.1-mini (deployment)'], extra: 'Resource endpoint' },
    bedrock:   { name: 'AWS Bedrock',      models: ['Claude Sonnet', 'Amazon Nova Pro', 'Llama 3.3'], extra: 'AWS Region' },
    mistral:   { name: 'Mistral AI',       models: ['Mistral Large', 'Mistral Small', 'Codestral'], extra: null },
    groq:      { name: 'Groq',             models: ['Llama 3.3 70B', 'DeepSeek R1', 'Mixtral 8x7B'], extra: null },
    deepseek:  { name: 'DeepSeek',         models: ['DeepSeek-V3', 'DeepSeek-R1'], extra: null },
    cohere:    { name: 'Cohere',           models: ['Command R+', 'Command R'], extra: null },
    ollama:    { name: 'Ollama (self-hosted)', models: ['llama3.1', 'mistral', 'qwen2.5'], extra: 'Server URL' }
  };

  var STORIES = [
    ['GO-051', 'Apply a promo code to the cart total', 'Shopfront', 5, 'Low', 'Submitted'],
    ['GO-050', 'Send an order confirmation email after checkout', 'Shopfront', 3, 'Medium', 'Submitted'],
    ['GO-049', 'Reset a forgotten password by email', 'Shopfront', 8, 'Medium', 'Submitted'],
    ['GO-048', 'Sort products by price and name on the shop page', 'Shopfront', 3, 'Low', 'Active'],
    ['GO-047', 'Search products by name on the shop page', 'Shopfront', 5, 'Medium', 'Active'],
    ['GO-046', 'Persist the shopping cart across page reloads', 'Shopfront', 3, 'High', 'Active']
  ];

  var listeners = {};
  var state = { connected: false, provider: null, view: 'home', settingsOpen: false, menuOpen: false, drawerOpen: false };
  var toastTimer = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); }
  function emit(evt, data) { (listeners[evt] || []).forEach(function (fn) { fn(data); }); }

  function prioTag(p) { return '<span class="fb-tag ' + ({ Low: 't-low', Medium: 't-med', High: 't-high' }[p]) + '">' + p + '</span>'; }
  function statTag(s) { return '<span class="fb-tag ' + (s === 'Active' ? 't-active' : 't-sub') + '">' + s + '</span>'; }

  function shellHtml() {
    var rows = STORIES.map(function (s) {
      return '<tr><td class="fb-id">' + s[0] + '</td><td>' + esc(s[1]) + '<span class="fb-sub">' + s[2] + '</span></td><td>' + s[3] + '</td><td>' + prioTag(s[4]) + '</td><td>Alex Morgan</td><td>' + statTag(s[5]) + '</td></tr>';
    }).join('');

    return '' +
      '<div class="fb-app">' +
        '<div id="fb-banner-slot"></div>' +
        '<header class="fb-top">' +
          '<div class="fb-logo">' + ICONS.logo + '<span>GiraffeOne</span></div>' +
          '<div class="fb-spacer"></div>' +
          '<button class="fb-icon-btn" aria-label="Search" type="button">' + ICONS.search + '</button>' +
          '<button class="fb-arria-btn" id="fb-arria-btn" type="button">' + ICONS.spark + '<span>Arria</span><span class="fb-pill" id="fb-arria-pill">Setup needed</span></button>' +
          '<div class="fb-avatar" aria-label="Alex Morgan">AM</div>' +
        '</header>' +
        '<div class="fb-body">' +
          '<nav class="fb-side" aria-label="Primary">' +
            '<div class="fb-workspace"><span class="fb-ws-mark">A</span>Atlas team</div>' +
            '<button class="fb-nav-item is-active" id="fb-nav-home" type="button">' + ICONS.home + 'Home</button>' +
            '<button class="fb-nav-item" type="button">' + ICONS.chart + 'Dashboards</button>' +
            '<button class="fb-nav-item" type="button">' + ICONS.plug + 'Plugins</button>' +
            '<button class="fb-nav-item" type="button">' + ICONS.book + 'Wiki</button>' +
            '<button class="fb-nav-item" id="fb-nav-settings" type="button" aria-expanded="false">' + ICONS.gear + 'Settings<span class="fb-caret">' + ICONS.caret + '</span></button>' +
            '<div class="fb-subnav" id="fb-subnav" hidden>' +
              '<button class="fb-nav-item" type="button">General</button>' +
              '<button class="fb-nav-item" id="fb-nav-integrations" type="button">Installed integrations</button>' +
              '<button class="fb-nav-item" type="button">Members</button>' +
            '</div>' +
          '</nav>' +
          '<main class="fb-main" id="fb-main">' +
            '<section id="fb-view-home">' +
              '<div id="fb-home-slot"></div>' +
              '<div class="fb-crumb">GiraffeOne</div><h1 class="fb-h1">Dashboard</h1>' +
              '<div class="fb-tabs"><span class="is-on">Overview</span><span>Work boards</span><span>Sprint planning</span><span>PR health</span><span>Team performance</span></div>' +
              '<div class="fb-card"><table class="fb-table"><thead><tr><th>Story</th><th>Title</th><th>Points</th><th>Priority</th><th>Assignee</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
              '<div class="fb-stats">' +
                '<div class="fb-card fb-stat"><h4>Backlog remaining</h4><div class="n">33 <small>points</small></div><div class="fb-bar"><i style="width:55%"></i></div><div class="fb-note">41 of 74 sprint points done</div></div>' +
                '<div class="fb-card fb-stat"><h4>In progress and review</h4><div class="n">0 <small>points</small></div><div class="fb-bar"><i style="width:0"></i></div><div class="fb-note">0 items in review</div></div>' +
                '<div class="fb-card fb-stat"><h4>Completed points</h4><div class="n">41 <small>points</small></div><div class="fb-bar"><i style="width:55%"></i></div><div class="fb-note">18 items done</div></div>' +
              '</div>' +
            '</section>' +
            '<section id="fb-view-integrations" hidden>' +
              '<div class="fb-head-row"><div><div class="fb-crumb">Settings</div><h1 class="fb-h1">Installed integrations</h1></div>' +
                '<div class="fb-menu-wrap"><button class="fb-btn fb-btn-primary" id="fb-add-btn" type="button" aria-haspopup="menu" aria-expanded="false">+ Add integration</button>' +
                  '<div class="fb-menu" id="fb-add-menu" role="menu" hidden>' +
                    '<button type="button" role="menuitem" id="fb-menu-ai">' + ICONS.spark + 'AI provider</button>' +
                    '<button type="button" role="menuitem" data-stub="Chat">' + ICONS.chat + 'Chat</button>' +
                    '<button type="button" role="menuitem" data-stub="Webhook">' + ICONS.hook + 'Webhook</button>' +
                  '</div></div></div>' +
              '<div class="fb-card"><table class="fb-table"><thead><tr><th>Integration</th><th>Type</th><th>Status</th></tr></thead><tbody id="fb-int-rows">' +
                '<tr><td>Slack</td><td>Chat</td><td><span class="fb-tag t-ok">Connected</span></td></tr>' +
                '<tr><td>Microsoft Teams</td><td>Chat</td><td><span class="fb-tag t-ok">Connected</span></td></tr>' +
                '<tr><td>Google Chat</td><td>Chat</td><td><span class="fb-tag t-ok">Connected</span></td></tr>' +
              '</tbody></table></div>' +
            '</section>' +
          '</main>' +
        '</div>' +
        '<div id="fb-drawer-root"></div>' +
        '<div class="fb-toast" id="fb-toast" role="status" aria-live="polite" hidden></div>' +
      '</div>';
  }

  /* ---------- state helpers ---------- */
  function toast(msg) {
    var t = $('fb-toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  function setSettings(open) {
    state.settingsOpen = !!open;
    $('fb-subnav').hidden = !open;
    $('fb-nav-settings').setAttribute('aria-expanded', String(!!open));
  }

  function go(view) {
    state.view = view;
    $('fb-view-home').hidden = view !== 'home';
    $('fb-view-integrations').hidden = view !== 'integrations';
    $('fb-nav-home').classList.toggle('is-active', view === 'home');
    $('fb-nav-integrations').classList.toggle('is-active', view === 'integrations');
    if (view === 'integrations') setSettings(true);
    if (view !== 'integrations') setMenu(false);
    $('fb-main').scrollTop = 0;
    emit('view', view);
  }

  function setMenu(open) {
    state.menuOpen = !!open;
    $('fb-add-menu').hidden = !open;
    $('fb-add-btn').setAttribute('aria-expanded', String(!!open));
    emit('menu', !!open);
  }

  function renderArria() {
    var b = $('fb-arria-btn');
    b.classList.toggle('is-on', state.connected);
    $('fb-arria-pill').textContent = state.connected ? 'Connected' : 'Setup needed';
  }

  /* ---------- drawer ---------- */
  function drawerForm(providerId) {
    var opts = Object.keys(PROVIDERS).map(function (k) {
      return '<option value="' + k + '"' + (k === providerId ? ' selected' : '') + '>' + PROVIDERS[k].name + '</option>';
    }).join('');
    return '' +
      '<div class="fb-scrim" id="fb-scrim"></div>' +
      '<aside class="fb-drawer" id="fb-drawer" role="dialog" aria-modal="true" aria-labelledby="fb-drawer-title">' +
        '<div class="fb-drawer-head"><h2 id="fb-drawer-title">Add AI provider</h2><button class="fb-btn fb-btn-ghost" id="fb-drawer-x" type="button" aria-label="Close panel">Close</button></div>' +
        '<div class="fb-drawer-body" id="fb-drawer-body">' +
          '<div class="fb-demo-note">Prototype only. Nothing you type here is stored or sent anywhere.</div>' +
          '<div class="fb-field"><label for="fb-prov">Provider</label><select id="fb-prov">' + opts + '</select></div>' +
          '<div class="fb-field"><label for="fb-model">Default model</label><select id="fb-model"></select></div>' +
          '<div class="fb-field" id="fb-extra-wrap" hidden><label for="fb-extra" id="fb-extra-label"></label><input id="fb-extra" type="text" placeholder="https://"></div>' +
          '<div class="fb-field"><label for="fb-key">API key</label><input id="fb-key" type="password" autocomplete="off" placeholder="Paste your key"><div class="hint">Stored encrypted and never shown again.</div><div class="err" id="fb-key-err" hidden>Enter an API key to continue.</div></div>' +
        '</div>' +
        '<div class="fb-drawer-foot"><button class="fb-btn fb-btn-ghost" id="fb-drawer-cancel" type="button">Cancel</button><button class="fb-btn fb-btn-primary" id="fb-drawer-save" type="button">Test and connect</button></div>' +
      '</aside>';
  }

  function syncProvider() {
    var p = PROVIDERS[$('fb-prov').value];
    $('fb-model').innerHTML = p.models.map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('');
    $('fb-extra-wrap').hidden = !p.extra;
    if (p.extra) $('fb-extra-label').textContent = p.extra;
  }

  function openDrawer(providerId) {
    if (state.connected) { toast('An AI provider is already connected.'); return; }
    setMenu(false);
    if (state.view !== 'integrations') go('integrations');
    state.drawerOpen = true;
    $('fb-drawer-root').innerHTML = drawerForm(providerId || 'openai');
    syncProvider();
    $('fb-prov').addEventListener('change', syncProvider);
    $('fb-scrim').addEventListener('click', closeDrawer);
    $('fb-drawer-x').addEventListener('click', closeDrawer);
    $('fb-drawer-cancel').addEventListener('click', closeDrawer);
    $('fb-drawer-save').addEventListener('click', save);
    $('fb-key').focus();
    emit('drawer', true);
  }

  function closeDrawer() {
    if (!state.drawerOpen) return;
    state.drawerOpen = false;
    $('fb-drawer-root').innerHTML = '';
    emit('drawer', false);
  }

  function save() {
    var key = $('fb-key').value.trim();
    $('fb-key-err').hidden = !!key;
    if (!key) { $('fb-key').focus(); return; }
    var id = $('fb-prov').value;
    var btn = $('fb-drawer-save');
    btn.disabled = true; btn.textContent = 'Testing connection…';
    setTimeout(function () {
      state.connected = true; state.provider = id;
      $('fb-drawer-body').innerHTML = '<div class="fb-success"><div class="tick" aria-hidden="true">&#10003;</div><h3>' + esc(PROVIDERS[id].name) + ' connected</h3><p>Arria is now active for everyone in Atlas team.</p></div>';
      $('fb-drawer-cancel').hidden = true;
      btn.disabled = false; btn.textContent = 'Done';
      btn.onclick = closeDrawer;
      btn.removeEventListener('click', save);
      $('fb-int-rows').insertAdjacentHTML('beforeend', '<tr><td>' + esc(PROVIDERS[id].name) + '</td><td>AI provider</td><td><span class="fb-tag t-ok">Connected</span></td></tr>');
      renderArria();
      emit('connected', { provider: id, name: PROVIDERS[id].name });
    }, 900);
  }

  /* ---------- init ---------- */
  function mount(el, opts) {
    opts = opts || {};
    el.innerHTML = shellHtml();
    $('fb-nav-home').addEventListener('click', function () { go('home'); });
    $('fb-nav-settings').addEventListener('click', function () { setSettings(!state.settingsOpen); });
    $('fb-nav-integrations').addEventListener('click', function () { go('integrations'); });
    $('fb-add-btn').addEventListener('click', function (e) { e.stopPropagation(); setMenu(!state.menuOpen); });
    $('fb-menu-ai').addEventListener('click', function () { openDrawer(); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-stub]'), function (b) {
      b.addEventListener('click', function () { setMenu(false); toast(b.getAttribute('data-stub') + ' is not part of this prototype.'); });
    });
    $('fb-arria-btn').addEventListener('click', function () {
      if (state.connected) toast('Arria is ready. Ask anything about your sprint.');
      else emit('arria-click');
    });
    document.addEventListener('click', function (e) {
      if (state.menuOpen && !e.target.closest('.fb-menu-wrap') && !opts.keepMenuOpen) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { emit('escape'); if (state.drawerOpen && !opts.lockDrawer) closeDrawer(); }
    });
    var reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'fb-reset'; reset.textContent = 'Reset demo';
    reset.addEventListener('click', function () { store.clearAll(); location.reload(); });
    document.body.appendChild(reset);
    renderArria();
  }

  window.FB = {
    store: store,
    mount: mount, on: on, emit: emit, state: state, toast: toast,
    go: go, setSettings: setSettings, setMenu: setMenu, openDrawer: openDrawer, closeDrawer: closeDrawer,
    providers: PROVIDERS, icons: ICONS, esc: esc
  };
})();
