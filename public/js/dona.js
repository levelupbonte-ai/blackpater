/*!
 * Dona for LevelUp websites — https://levelup-ecosystem.com
 *
 * Loaded by the LevelUp tag (levelup.js) only when the website's owner turned
 * Dona on in the LevelUp dashboard. Never add this file by hand.
 *
 * - Lives in a closed Shadow DOM: the site's styles can't break her and she
 *   can't break the site.
 * - Every text is inserted as text, never as HTML.
 * - No cookie. A random visitor id and the current chat stay in this tab
 *   (sessionStorage) so the chat follows the visitor from page to page.
 * - Each question and answer is saved in the business's LevelUp Messages.
 * - When Dona can't answer (monthly amount used, pause, error), she becomes a
 *   simple "leave a message" form: the message still reaches the business.
 */
(function () {
  'use strict';
  var cfg = window.LevelUp && window.LevelUp._dona;
  if (!cfg || !cfg.site || !cfg.api || window.__levelupDona) return;
  window.__levelupDona = true;

  var look = cfg.look || {};
  var ENDPOINT = cfg.api + 'dona';
  var ACCENTS = {
    violet: '#7c3aed',
    blue: '#2563eb',
    green: '#059669',
    rose: '#e11d48',
    amber: '#d97706',
    slate: '#334155'
  };
  var accent = ACCENTS[look.accent] || ACCENTS.violet;
  var left = look.position === 'left';
  // Phones: room for a bar the site keeps at the bottom (set by the site's loader).
  var lift = Math.max(0, Math.min(160, Number(cfg.liftMobile) || 0));
  var name = typeof look.name === 'string' && look.name.trim() ? look.name.trim().slice(0, 40) : 'Dona';
  var lang = (document.documentElement.lang || navigator.language || 'en').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en';

  var T = {
    en: {
      open: 'Chat with ' + name,
      close: 'Close',
      by: 'Assistant · by LevelUp',
      welcome: look.welcome_en || 'Hi! I’m ' + name + '. Ask me anything about our services, prices or hours.',
      placeholder: 'Write your question…',
      send: 'Send',
      typing: name + ' is writing',
      contact: 'Leave a message',
      contactTitle: 'Leave a message',
      contactIntro: 'The team will answer you by e-mail.',
      yourName: 'Your name',
      yourEmail: 'Your e-mail',
      yourMessage: 'Your message',
      sendMessage: 'Send the message',
      back: 'Back',
      sent: 'Thanks! Your message was sent. The team will answer you by e-mail.',
      resting: 'I can’t answer right now, but you can leave a message: the team will answer you by e-mail.',
      limited: 'Too many messages for now. Please try again in a few minutes.',
      error: 'Something went wrong. Please try again.',
      invalid: 'Please check your e-mail and your message.',
      privacy: 'Your questions are shared with this business to answer you. Don’t share passwords or card numbers.',
      newChat: 'New conversation'
    },
    fr: {
      open: 'Discuter avec ' + name,
      close: 'Fermer',
      by: 'Assistante · par LevelUp',
      welcome: look.welcome_fr || 'Bonjour ! Je suis ' + name + '. Posez-moi vos questions sur nos services, nos prix ou nos horaires.',
      placeholder: 'Écrivez votre question…',
      send: 'Envoyer',
      typing: name + ' écrit',
      contact: 'Laisser un message',
      contactTitle: 'Laisser un message',
      contactIntro: 'L’équipe vous répondra par e-mail.',
      yourName: 'Votre nom',
      yourEmail: 'Votre e-mail',
      yourMessage: 'Votre message',
      sendMessage: 'Envoyer le message',
      back: 'Retour',
      sent: 'Merci ! Votre message est parti. L’équipe vous répondra par e-mail.',
      resting: 'Je ne peux pas répondre pour le moment, mais vous pouvez laisser un message : l’équipe vous répondra par e-mail.',
      limited: 'Trop de messages pour le moment. Réessayez dans quelques minutes.',
      error: 'Un problème est survenu. Réessayez.',
      invalid: 'Vérifiez votre e-mail et votre message.',
      privacy: 'Vos questions sont partagées avec cette entreprise pour vous répondre. N’y mettez ni mot de passe ni numéro de carte.',
      newChat: 'Nouvelle conversation'
    }
  }[lang];

  // ------------------------------------------------------------ state (this tab)
  var KEY = 'levelup_dona_' + cfg.site;
  function load() {
    try {
      var s = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (s && typeof s.visitor === 'string' && Array.isArray(s.messages)) return s;
    } catch (e) {
      /* storage unavailable */
    }
    return null;
  }
  function randomId() {
    var a = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  var state = load() || { visitor: randomId(), conversation: null, messages: [], resting: false };
  function save() {
    try {
      state.messages = state.messages.slice(-30);
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* storage unavailable */
    }
  }

  // ------------------------------------------------------------ DOM
  var host = document.createElement('div');
  host.setAttribute('data-levelup-dona', '');
  host.style.cssText = 'position:fixed;z-index:2147483000;bottom:0;' + (left ? 'left:0;' : 'right:0;') + 'width:0;height:0;';
  var root = host.attachShadow ? host.attachShadow({ mode: 'closed' }) : host;

  var css =
    ':host{all:initial}' +
    // Inherited properties cross the Shadow DOM: reset the ones a site may set.
    '*{box-sizing:border-box;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;' +
    'letter-spacing:normal;word-spacing:normal;text-transform:none;text-indent:0;text-shadow:none;font-style:normal;' +
    'font-variant:normal;font-weight:400;line-height:1.4;text-align:left;direction:ltr;visibility:inherit;cursor:auto}' +
    'b{font-weight:700}button{cursor:pointer;font-weight:500}' +
    '.orb{position:fixed;bottom:20px;' + (left ? 'left' : 'right') + ':20px;width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;' +
    'background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.75),rgba(255,255,255,0) 42%),radial-gradient(circle at 70% 75%,rgba(0,0,0,.25),rgba(0,0,0,0) 55%),' + accent + ';' +
    'box-shadow:0 10px 30px -8px ' + accent + ',0 2px 6px rgba(0,0,0,.18);transition:transform .2s ease}' +
    '.orb:hover{transform:scale(1.06)}.orb:focus-visible{outline:3px solid #111;outline-offset:3px}' +
    '.orb svg{width:26px;height:26px;color:#fff;display:block;margin:auto}' +
    '.teaser{position:fixed;bottom:88px;' + (left ? 'left' : 'right') + ':20px;max-width:260px;background:#fff;color:#1f1f23;border:1px solid rgba(0,0,0,.08);' +
    'border-radius:16px;padding:10px 32px 10px 14px;font-size:14px;line-height:1.4;box-shadow:0 12px 30px -12px rgba(0,0,0,.35);cursor:pointer}' +
    '.teaser b{display:block;font-size:13px;margin-bottom:2px}' +
    '.teaser button{position:absolute;top:6px;right:6px;border:0;background:none;font-size:16px;line-height:1;color:#777;cursor:pointer;padding:4px}' +
    '.panel{position:fixed;bottom:92px;' + (left ? 'left' : 'right') + ':20px;width:370px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 120px);' +
    'background:#fff;color:#1f1f23;border-radius:22px;border:1px solid rgba(0,0,0,.08);box-shadow:0 24px 60px -18px rgba(0,0,0,.4);display:flex;flex-direction:column;overflow:hidden}' +
    '@media (max-width:520px){.panel{left:8px;right:8px;bottom:8px;width:auto;max-width:none;height:calc(100vh - 16px);max-height:none}.panel.open~.orb{display:none}}' +
    (lift ? '@media (max-width:767px){.orb{bottom:' + (20 + lift) + 'px}.teaser{bottom:' + (88 + lift) + 'px}}' : '') +
    '.head{display:flex;align-items:center;gap:10px;padding:14px 14px 12px;border-bottom:1px solid rgba(0,0,0,.06)}' +
    '.dot{width:34px;height:34px;border-radius:50%;flex:none;background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.75),rgba(255,255,255,0) 42%),' + accent + '}' +
    '.title{flex:1;min-width:0}.title b{display:block;font-size:15px}.title span{display:block;font-size:11.5px;color:#6b6b75}' +
    '.icon{border:0;background:none;color:#55555f;cursor:pointer;padding:6px;border-radius:8px;font-size:12px}.icon:hover{background:#f2f2f5}' +
    '.icon:focus-visible,.send:focus-visible,.link:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid ' + accent + ';outline-offset:1px}' +
    '.list{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;scroll-behavior:smooth}' +
    '.msg{max-width:85%;padding:9px 13px;border-radius:16px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}' +
    '.bot{align-self:flex-start;background:#f3f2f7;border-bottom-left-radius:6px}' +
    '.me{align-self:flex-end;background:' + accent + ';color:#fff;border-bottom-right-radius:6px}' +
    '.note{align-self:center;font-size:12.5px;color:#55555f;text-align:center;max-width:95%}' +
    '.typing{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;background:#f3f2f7;border-radius:16px}' +
    '.typing i{width:6px;height:6px;border-radius:50%;background:#9a9aa5;animation:b 1s infinite}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}' +
    '@keyframes b{0%,60%,100%{opacity:.3}30%{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.typing i{animation:none}.orb{transition:none}.list{scroll-behavior:auto}}' +
    '.chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 8px}' +
    '.link{border:1px solid rgba(0,0,0,.12);background:#fff;color:#1f1f23;border-radius:999px;padding:6px 12px;font-size:12.5px;cursor:pointer}.link:hover{background:#f7f7fa}' +
    '.compose{display:flex;gap:8px;align-items:flex-end;padding:10px 12px 8px;border-top:1px solid rgba(0,0,0,.06)}' +
    'textarea,input{width:100%;border:1px solid rgba(0,0,0,.14);border-radius:14px;padding:9px 12px;font-size:14px;color:#1f1f23;background:#fff;resize:none}' +
    '.compose textarea{max-height:110px;min-height:40px}' +
    '.send{flex:none;width:40px;height:40px;border-radius:50%;border:0;background:' + accent + ';color:#fff;cursor:pointer}.send:disabled{opacity:.45;cursor:default}' +
    '.send svg{width:18px;height:18px;display:block;margin:auto}' +
    '.fine{font-size:10.5px;color:#8a8a94;padding:0 14px 10px;line-height:1.35}' +
    '.form{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}.form p{margin:0;font-size:13.5px;color:#55555f}' +
    '.form label{font-size:12.5px;font-weight:600;display:flex;flex-direction:column;gap:4px}' +
    '.primary{border:0;border-radius:999px;background:' + accent + ';color:#fff;font-size:14px;font-weight:600;padding:11px 16px;cursor:pointer}.primary:disabled{opacity:.5}' +
    '.err{color:#b42318;font-size:12.5px}.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '[hidden]{display:none!important}';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function svg(path) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', path);
    s.appendChild(p);
    return s;
  }

  var style = el('style');
  style.textContent = css;
  root.appendChild(style);

  // Panel
  var panel = el('div', 'panel');
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', name);

  var head = el('div', 'head');
  head.appendChild(el('span', 'dot'));
  var title = el('div', 'title');
  title.appendChild(el('b', null, name));
  title.appendChild(el('span', null, T.by));
  head.appendChild(title);
  var resetBtn = el('button', 'icon', '↺');
  resetBtn.type = 'button';
  resetBtn.title = T.newChat;
  resetBtn.setAttribute('aria-label', T.newChat);
  var closeBtn = el('button', 'icon', '✕');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', T.close);
  head.appendChild(resetBtn);
  head.appendChild(closeBtn);
  panel.appendChild(head);

  // Chat view
  var chatView = el('div');
  chatView.style.cssText = 'display:flex;flex-direction:column;flex:1;min-height:0';
  var list = el('div', 'list');
  list.setAttribute('aria-live', 'polite');
  var chips = el('div', 'chips');
  var contactChip = el('button', 'link', T.contact);
  contactChip.type = 'button';
  chips.appendChild(contactChip);
  var compose = el('form', 'compose');
  var input = el('textarea');
  input.rows = 1;
  input.maxLength = 1000;
  input.placeholder = T.placeholder;
  input.setAttribute('aria-label', T.placeholder);
  var send = el('button', 'send');
  send.type = 'submit';
  send.setAttribute('aria-label', T.send);
  send.appendChild(svg('M5 12h14M13 6l6 6-6 6'));
  compose.appendChild(input);
  compose.appendChild(send);
  chatView.appendChild(list);
  chatView.appendChild(chips);
  chatView.appendChild(compose);
  chatView.appendChild(el('p', 'fine', T.privacy));
  panel.appendChild(chatView);

  // Contact view
  var formView = el('form', 'form');
  formView.hidden = true;
  formView.noValidate = true;
  formView.appendChild(el('b', null, T.contactTitle));
  var formIntro = el('p', null, T.contactIntro);
  formView.appendChild(formIntro);
  function field(label, node) {
    var l = el('label', null, label);
    l.appendChild(node);
    formView.appendChild(l);
    return node;
  }
  var fName = field(T.yourName, el('input'));
  fName.maxLength = 120;
  fName.autocomplete = 'name';
  var fEmail = field(T.yourEmail, el('input'));
  fEmail.type = 'email';
  fEmail.maxLength = 254;
  fEmail.required = true;
  fEmail.autocomplete = 'email';
  var fMessage = field(T.yourMessage, el('textarea'));
  fMessage.rows = 4;
  fMessage.maxLength = 2000;
  fMessage.required = true;
  var hp = el('input', 'hp');
  hp.tabIndex = -1;
  hp.autocomplete = 'off';
  hp.setAttribute('aria-hidden', 'true');
  formView.appendChild(hp);
  var formErr = el('p', 'err');
  formErr.hidden = true;
  formView.appendChild(formErr);
  var formSend = el('button', 'primary', T.sendMessage);
  formSend.type = 'submit';
  formView.appendChild(formSend);
  var formBack = el('button', 'link', T.back);
  formBack.type = 'button';
  formView.appendChild(formBack);
  panel.appendChild(formView);

  // Orb and teaser
  var orb = el('button', 'orb');
  orb.type = 'button';
  orb.setAttribute('aria-label', T.open);
  orb.setAttribute('aria-expanded', 'false');
  orb.appendChild(svg('M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z'));

  var teaser = el('div', 'teaser');
  teaser.hidden = true;
  teaser.appendChild(el('b', null, name));
  teaser.appendChild(el('span', null, T.welcome));
  var teaserClose = el('button', null, '×');
  teaserClose.type = 'button';
  teaserClose.setAttribute('aria-label', T.close);
  teaser.appendChild(teaserClose);

  root.appendChild(panel);
  root.appendChild(teaser);
  root.appendChild(orb);

  // ------------------------------------------------------------ rendering
  function bubble(role, text) {
    var n = el('div', 'msg ' + (role === 'user' ? 'me' : 'bot'), text);
    list.appendChild(n);
    return n;
  }
  function note(text) {
    list.appendChild(el('div', 'note', text));
  }
  function render() {
    list.textContent = '';
    bubble('assistant', T.welcome);
    state.messages.forEach(function (m) {
      if (m.role === 'note') note(m.content);
      else bubble(m.role, m.content);
    });
    list.scrollTop = list.scrollHeight;
  }
  var typing = el('div', 'typing');
  typing.setAttribute('aria-label', T.typing);
  typing.appendChild(el('i'));
  typing.appendChild(el('i'));
  typing.appendChild(el('i'));

  function showForm(intro) {
    formIntro.textContent = intro || T.contactIntro;
    chatView.hidden = true;
    formView.hidden = false;
    formErr.hidden = true;
    (fName.value ? fEmail.value ? fMessage : fEmail : fName).focus();
  }
  function showChat() {
    formView.hidden = true;
    chatView.hidden = false;
    input.focus();
  }

  // ------------------------------------------------------------ network
  function post(body) {
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'omit',
      keepalive: false
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { status: res.status, data: data || {} };
      });
    });
  }

  var busy = false;
  function ask(text, again) {
    if (busy) return;
    busy = true;
    send.disabled = true;
    var restarted = false;
    if (!again) {
      state.messages.push({ role: 'user', content: text });
      save();
      bubble('user', text);
    }
    list.appendChild(typing);
    list.scrollTop = list.scrollHeight;
    var history = state.messages
      .filter(function (m) { return m.role === 'user' || m.role === 'assistant'; })
      .slice(-10);
    post({
      op: 'ask',
      site: cfg.site,
      visitor: state.visitor,
      conversation: state.conversation,
      locale: lang,
      path: location.pathname.slice(0, 120),
      messages: history
    })
      .then(function (r) {
        var d = r.data;
        if (d.restart && !again) {
          // The saved conversation is gone: start a new one with this question.
          state.conversation = null;
          restarted = true;
        } else if (r.status === 429) {
          state.messages.push({ role: 'note', content: T.limited });
        } else if (r.status === 200 && typeof d.reply === 'string' && d.reply) {
          if (d.conversation) state.conversation = d.conversation;
          state.messages.push({ role: 'assistant', content: d.reply });
          if (d.actions && d.actions.indexOf('contact') !== -1) state.offerContact = true;
        } else if (d.resting) {
          state.resting = true;
          state.messages.push({ role: 'assistant', content: T.resting });
          fMessage.value = fMessage.value || text;
          state.offerContact = true;
        } else {
          state.messages.push({ role: 'note', content: T.error });
        }
      })
      .catch(function () {
        state.messages.push({ role: 'note', content: T.error });
      })
      .then(function () {
        busy = false;
        send.disabled = false;
        typing.remove();
        save();
        if (restarted) return ask(text, true);
        render();
        if (state.resting) setTimeout(function () { showForm(T.resting); }, 400);
      });
  }

  compose.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, 1000);
    if (!text) return;
    input.value = '';
    input.style.height = '';
    ask(text);
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      compose.requestSubmit ? compose.requestSubmit() : compose.dispatchEvent(new Event('submit', { cancelable: true }));
    }
  });
  input.addEventListener('input', function () {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 110) + 'px';
  });

  formView.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = fEmail.value.trim();
    var message = fMessage.value.trim();
    if (!/^[^\s@<>()"]+@[^\s@<>()"]+\.[a-z]{2,}$/i.test(email) || !message) {
      formErr.textContent = T.invalid;
      formErr.hidden = false;
      return;
    }
    formSend.disabled = true;
    post({
      op: 'contact',
      site: cfg.site,
      visitor: state.visitor,
      conversation: state.conversation,
      locale: lang,
      name: fName.value.trim().slice(0, 120),
      email: email.slice(0, 254),
      message: message.slice(0, 2000),
      _hp: hp.value
    })
      .then(function (r) {
        if (r.status === 200) {
          fMessage.value = '';
          state.messages.push({ role: 'note', content: T.sent });
          save();
          render();
          showChat();
        } else {
          formErr.textContent = r.status === 429 ? T.limited : r.status === 400 ? T.invalid : T.error;
          formErr.hidden = false;
        }
      })
      .catch(function () {
        formErr.textContent = T.error;
        formErr.hidden = false;
      })
      .then(function () {
        formSend.disabled = false;
      });
  });

  // ------------------------------------------------------------ open / close
  var lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    teaser.hidden = true;
    panel.hidden = false;
    panel.classList.add('open');
    orb.setAttribute('aria-expanded', 'true');
    render();
    if (state.resting) showForm(T.resting);
    else showChat();
  }
  function close() {
    panel.hidden = true;
    panel.classList.remove('open');
    orb.setAttribute('aria-expanded', 'false');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    else orb.focus();
  }
  orb.addEventListener('click', function () {
    if (panel.hidden) open();
    else close();
  });
  closeBtn.addEventListener('click', close);
  contactChip.addEventListener('click', function () { showForm(); });
  formBack.addEventListener('click', showChat);
  resetBtn.addEventListener('click', function () {
    state = { visitor: state.visitor, conversation: null, messages: [], resting: false };
    save();
    render();
    showChat();
  });
  panel.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
  teaser.addEventListener('click', function (e) {
    if (e.target === teaserClose) return;
    open();
  });
  teaserClose.addEventListener('click', function (e) {
    e.stopPropagation();
    teaser.hidden = true;
    try { sessionStorage.setItem(KEY + '_teaser', '1'); } catch (err) { /* ignore */ }
  });

  function mount() {
    document.body.appendChild(host);
    var seen = false;
    try { seen = sessionStorage.getItem(KEY + '_teaser') === '1'; } catch (e) { /* ignore */ }
    if (!seen && !state.messages.length) {
      setTimeout(function () {
        if (panel.hidden) teaser.hidden = false;
        try { sessionStorage.setItem(KEY + '_teaser', '1'); } catch (e) { /* ignore */ }
      }, 4000);
    }
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
