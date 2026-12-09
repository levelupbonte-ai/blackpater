// Dona, the LevelUp assistant for visitors (docs/dona-plan.md in leveldashs).
// Shows only when the owner turned her on in the LevelUp dashboard: the
// public RPC returns her look (name, colour, welcome) or null. The widget is
// a copy of levelup-ecosystem.com/sdk/v1/dona.js (same file, served from this
// site so the CSP keeps script-src 'self') and talks only to its /api/v1/dona relay.
// Hidden in the member portal, which has its own assistant.
(function () {
  'use strict';
  var cfg = window.LEVELUP;
  if (!cfg || !cfg.supabaseUrl || !cfg.publishableKey || !/^ws_[a-z0-9]{8,32}$/.test(cfg.websiteId || '')) return;
  var HUB = 'https://levelup-ecosystem.com/';
  var inPortal = function () { return /^\/portal(\/|$)/.test(location.pathname); };

  fetch(cfg.supabaseUrl + '/rest/v1/rpc/get_dona_public', {
    method: 'POST',
    headers: { apikey: cfg.publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_website_id: cfg.websiteId })
  })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (look) {
      if (!look || typeof look !== 'object') return;
      var style = document.createElement('style');
      style.textContent = 'html.lu-portal [data-levelup-dona]{display:none!important}';
      document.head.appendChild(style);
      var sync = function () { document.documentElement.classList.toggle('lu-portal', inPortal()); };
      sync();
      setInterval(sync, 800);
      window.LevelUp = window.LevelUp || {};
      window.LevelUp._dona = { api: HUB + 'api/v1/', site: cfg.websiteId, look: look };
      var s = document.createElement('script');
      s.src = '/js/dona.js';
      s.async = true;
      document.head.appendChild(s);
    })
    .catch(function () {});
})();
