/* Campaigns → Templates — redesign prototype.
   Loaded after app.js and reuses its helpers ($, esc, I, go, route, toast).
   Routes:
     #/campaigns                 Campaigns tab (placeholder — next round)
     #/templates                 Templates list
     #/templates/new             Create template
     #/templates/:id             Template page
     #/templates/:id/edit        Edit (unlocked templates only)
     #/templates/:id/lang        Add a language
     #/templates/:id/dup         Duplicate → create form, prefilled
*/
(function () {
  // ---------- Data ----------
  const ACCOUNTS = [
    { id: 'test', name: 'test', phone: '+1 555 643 8438', verified: 'Tars Test' },
    { id: 'india', name: 'Tars India', phone: '+91 87921 49773', verified: 'Tars Support' },
  ];
  const CATEGORIES = [
    { id: 'Marketing', desc: 'Offers, announcements, win-backs.' },
    { id: 'Utility', desc: 'Order updates, reminders, alerts. Can’t promote anything.' },
    { id: 'Authentication', desc: 'One-time passcodes only.' },
  ];
  const LANGS = ['English', 'American English', 'Spanish', 'Hindi', 'Portuguese (BR)', 'Arabic', 'French'];
  const STATUS = {
    approved: { label: 'Approved', cls: 'ok' },
    pending: { label: 'In review', cls: 'action' },
    rejected: { label: 'Rejected', cls: 'cant' },
    paused: { label: 'Paused', cls: 'cant' },
  };
  const L = (o) => Object.assign({ status: 'approved', header: null, footer: '', buttons: [], samples: [] }, o);
  const templates = [
    { id: 'order_shipped', account: 'test', name: 'order_shipped', category: 'Utility', updated: 1, langs: [L({ lang: 'English', header: { type: 'text', text: 'Your order is on its way' }, body: 'Hi {{1}}, your order {{2}} has shipped and will reach you by {{3}}. Track it anytime or reply to this message if you need help.', samples: ['Aarti', '#48213', '12 Dec'], footer: 'Jasper’s Market · Reply STOP to unsubscribe', buttons: [{ type: 'url', text: 'Track order', url: 'https://jaspers.example.com/track' }, { type: 'phone', text: 'Call support', phone: '+1 555 643 8438' }] })], live: ['Order updates', 'Delivery reminders', 'Holiday orders'], past: [] },
    { id: 'anime', account: 'test', name: 'anime', category: 'Marketing', updated: 60, langs: [L({ lang: 'English', header: { type: 'image' }, body: 'hi my name is {{1}} and bie', samples: ['harsh'], footer: 'STOP', buttons: [{ type: 'quick', text: 'one' }, { type: 'quick', text: 'two' }] }), L({ lang: 'Spanish', status: 'pending', header: { type: 'image' }, body: 'hola, me llamo {{1}} y adiós', samples: ['Aarti'], footer: 'STOP', buttons: [{ type: 'quick', text: 'uno' }, { type: 'quick', text: 'dos' }] })], live: ['campaign_2', 'Copy of campaign_2'], past: ['dfhset'] },
    { id: 'order_update_v2', account: 'test', name: 'order_update_v2', category: 'Utility', updated: 0, langs: [L({ lang: 'English', status: 'pending', body: 'Hi {{1}}, your order {{2}} is on its way. Track it anytime.', samples: ['Aarti', '#48213'], buttons: [{ type: 'url', text: 'Track order', url: 'https://shop.example.com/track' }] })], live: [], past: [] },
    { id: 'summer_sale', account: 'test', name: 'summer_sale', category: 'Utility', updated: 2, reason: 'Meta found promotional content in a Utility template. Change the category to Marketing, or remove the offer.', langs: [L({ lang: 'English', status: 'rejected', body: 'Hi {{1}}, our summer sale is live — 30% off everything this week!', samples: ['Aarti'] })], live: [], past: [] },
    { id: 'welcome_offer', account: 'test', name: 'welcome_offer', category: 'Marketing', updated: 14, reason: 'Meta paused this template because many customers blocked or reported it. Edit the message, or wait for the pause to lift.', langs: [L({ lang: 'English', status: 'paused', header: { type: 'text', text: 'Welcome to Jasper’s' }, body: 'Hi {{1}}, here’s 10% off your first order with code {{2}}.', samples: ['Aarti', 'HELLO10'], footer: 'Reply STOP to unsubscribe' })], live: [], past: ['Welcome series'] },
    { id: 'hello_world', account: 'test', name: 'hello_world', category: 'Utility', updated: 120, langs: [L({ lang: 'American English', body: 'Welcome and congratulations!! This message demonstrates your ability to send a WhatsApp message notification.', footer: 'WhatsApp Business Platform sample message' })], live: [], past: ['E2E send 1', 'E2E send 2'] },
    { id: 'jaspers_market_order_confirmation_v1', account: 'test', name: 'jaspers_market_order_confirmation_v1', category: 'Utility', updated: 45, langs: [L({ lang: 'American English', body: 'Thank you, {{1}}! Your order number is {{2}}. We’ll let you know when it ships.', samples: ['Aarti', '#48213'], buttons: [{ type: 'url', text: 'View order', url: 'https://jaspers.example.com/orders' }] })], live: ['Order updates'], past: [] },
    { id: 'jaspers_market_image_cta_v1', account: 'test', name: 'jaspers_market_image_cta_v1', category: 'Marketing', updated: 45, langs: [L({ lang: 'American English', header: { type: 'image' }, body: 'Fresh this week at Jasper’s: {{1}}. Come say hi!', samples: ['strawberries'], buttons: [{ type: 'url', text: 'Shop now', url: 'https://jaspers.example.com' }] })], live: [], past: ['hs_test_aud'] },
    { id: 'jaspers_market_plain_text_v1', account: 'test', name: 'jaspers_market_plain_text_v1', category: 'Marketing', updated: 45, langs: [L({ lang: 'American English', body: 'Hi {{1}}, thanks for shopping at Jasper’s Market. See you again soon!', samples: ['Aarti'] })], live: [], past: [] },
    { id: 'gid_2', account: 'test', name: 'gid_2', category: 'Marketing', updated: 30, langs: [L({ lang: 'English', body: 'Hello {{1}}, your appointment is confirmed for tomorrow.', samples: ['Aarti'] })], live: [], past: ['sdgsr'] },
    { id: 'hs_test_360d', account: 'test', name: 'hs_test_360d', category: 'Utility', updated: 21, langs: [L({ lang: 'English', body: 'Your verification is complete, {{1}}. Thanks!', samples: ['Harsh'] })], live: ['hs_test_usecase'], past: [] },
    { id: 'delivery_otp', account: 'india', name: 'delivery_otp', category: 'Authentication', updated: 7, langs: [L({ lang: 'English', body: '{{1}} is your delivery code. Don’t share it with anyone.', samples: ['482913'], buttons: [{ type: 'copy', text: 'Copy code' }] })], live: ['Delivery OTP'], past: [] },
  ];

  // ---------- State ----------
  const S = { account: 'test', status: '', query: '', cat: '', sort: 'updated', lang: 0, form: null, preview: true };
  const T = (id) => templates.find((t) => t.id === id);
  const statusOf = (t) => t.langs[0].status;
  const ago = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 30 ? `${d}d ago` : d < 365 ? `${Math.round(d / 30)}mo ago` : `${Math.round(d / 365)}y ago`);
  const acc = () => ACCOUNTS.find((a) => a.id === S.account);
  const vars = (body) => [...new Set((body.match(/\{\{(\d+)\}\}/g) || []).map((m) => +m.slice(2, -2)))].sort((a, b) => a - b);
  const icon = {
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    image: '<svg viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/></svg>',
    video: '<svg viewBox="0 0 24 24"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>',
    reply: '<svg viewBox="0 0 24 24"><path d="m9 14-5-5 5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
    upload: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/></svg>',
    braces: '<svg viewBox="0 0 24 24"><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  };

  // WhatsApp app icon (assets/wa-logo.png, cut from the supplied logo)
  const WA_LOGO = `<img src="assets/wa-logo.png" alt="" width="22" height="22">`;

  // ---------- Shared bits ----------
  const pill = (st) => `<span class="pill ${STATUS[st].cls}">${STATUS[st].label}</span>`;
  const accBtn = () => { const a = acc(); return `<button class="drop acc-btn" data-tact="acc-menu" aria-haspopup="true" aria-label="WhatsApp account: ${esc(a.name)}, ${a.phone}"><span class="acc-ic" aria-hidden="true">${WA_LOGO}</span><b>${esc(a.name)}</b><span class="acc-p">${a.phone}</span>${I.chev}</button>`; };
  const tabsHead = (active, empty) => `
    <div class="page-head">
      <div><h1>Campaigns</h1><p>Create and manage messaging campaigns.</p></div>
      ${active === 'templates' ? `<div class="head-actions">
        <span class="small muted">Synced from Meta <span id="tplSynced">2 min ago</span> · <button class="link-btn" data-tact="sync">Sync now</button></span>
        ${empty ? '' : `<button class="btn btn-primary" data-tact="new">${I.plus}Create template</button>`}
      </div>` : active === 'campaigns' ? `<div class="head-actions"><button class="btn btn-primary" data-cact="new">${I.plus}Create campaign</button></div>` : ''}
    </div>
    <div class="ptabs" role="tablist">
      <a class="ptab ${active === 'campaigns' ? 'on' : ''}" role="tab" href="#/campaigns">Campaigns</a>
      <a class="ptab ${active === 'templates' ? 'on' : ''}" role="tab" href="#/templates">Templates</a>
    </div>`;

  // Message rendering for content card + phone preview
  const fillBody = (body, samples, mark) => esc(body).replace(/\{\{(\d+)\}\}/g, (m, n) => {
    const v = samples[+n - 1];
    return mark === 'chip'
      ? `<span class="vchip">{{${n}}}${v ? `<span>${esc(v)}</span>` : ''}</span>`
      : v ? `<mark class="sv">${esc(v)}</mark>` : `<mark class="sv sv-empty">{{${n}}}</mark>`;
  }).replace(/\n/g, '<br>');
  const headerPreview = (h) => {
    if (!h) return '';
    if (h.type === 'text') return `<div class="wa-htext">${esc(h.text || 'Header text')}</div>`;
    if (h.type === 'image') return `<div class="wa-media">${icon.image}</div>`;
    if (h.type === 'video') return `<div class="wa-media">${icon.video}</div>`;
    if (h.type === 'document') return `<div class="wa-doc">${icon.doc}Document</div>`;
    return '';
  };
  const btnIcon = (b) => (b.type === 'url' ? icon.ext : b.type === 'phone' ? icon.phone : b.type === 'copy' ? icon.copy : icon.reply);
  function phone(lang, account) {
    const a = ACCOUNTS.find((x) => x.id === account) || acc();
    const empty = !lang.body.trim() && !lang.header;
    return `<div class="phone" aria-label="Preview">
      <div class="wa-top"><span class="wa-av"><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg></span><div><b>${esc(a.name)}</b><span>${a.phone}</span></div></div>
      <div class="wa-chat">
        ${empty ? '<div class="wa-bubble wa-empty"><div class="wa-body">Your message appears here as you write it.</div><div class="wa-time">10:26</div></div>' : `
        <div class="wa-bubble">
          ${headerPreview(lang.header)}
          <div class="wa-body">${lang.body.trim() ? fillBody(lang.body, lang.samples) : '<span class="muted">Message</span>'}</div>
          ${lang.footer ? `<div class="wa-foot">${esc(lang.footer)}</div>` : ''}
          <div class="wa-time">10:26</div>
          ${lang.buttons.length ? `<div class="wa-btns">${lang.buttons.map((b) => `<div class="wa-btn">${btnIcon(b)}${esc(b.text || 'Button')}</div>`).join('')}</div>` : ''}
        </div>`}
      </div>
      <div class="wa-input">
        <svg class="wa-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 1.8 3.5 1.8 3.5-1.8 3.5-1.8"/><path d="M9 9.5h.01M15 9.5h.01"/></svg>
        <span class="wa-ph">Message</span>
        <svg class="wa-ic" viewBox="0 0 24 24"><path d="m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/></svg>
        <svg class="wa-ic" viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>
        <span class="wa-mic"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></span>
      </div>
    </div>`;
  }

  // ---------- Campaigns tab (placeholder) ----------
  function campaignsTab() {
    return `${tabsHead('campaigns')}
      <section class="camp-placeholder">
        <div class="empty-icon"><svg viewBox="0 0 24 24"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg></div>
        <h2>Campaigns list</h2>
        <p>Designed in the next round. Templates are ready — open the Templates tab.</p>
        <a class="btn btn-secondary" href="#/templates" style="text-decoration:none">Go to Templates</a>
      </section>`;
  }

  // ---------- Templates list ----------
  function emptyView() {
    return `${tabsHead('templates', true)}
      <div class="toolbar"><div class="tools">${accBtn()}</div></div>
      <section class="empty">
        <div class="empty-icon"><svg viewBox="0 0 24 24"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/></svg></div>
        <h2>Create your first template</h2>
        <p>Campaigns send templates: messages Meta approves before you can use them.</p>
        <button class="btn btn-primary" data-tact="new" style="margin-top:6px">${I.plus}Create template</button>
        <div class="empty-steps">
          <div class="empty-step"><b>1 · Write</b>Message, variables and buttons, with a live preview.</div>
          <div class="empty-step"><b>2 · Meta reviews</b>Usually within minutes, at most a day.</div>
          <div class="empty-step"><b>3 · Send</b>Use it in a campaign once it's approved.</div>
        </div>
      </section>`;
  }

  function listView() {
    const q = S.query.trim().toLowerCase();
    const inAcc = templates.filter((t) => t.account === S.account);
    if (!inAcc.length) return emptyView();
    const match = (t) => (!q || (t.name + ' ' + t.langs[0].body).toLowerCase().includes(q)) && (!S.cat || t.category === S.cat);
    const visible = inAcc.filter(match);
    const needs = (t) => ['rejected', 'paused'].includes(statusOf(t));
    const attention = inAcc.filter(needs).length;
    const rows = visible.filter((t) => !S.status || (S.status === 'attention' ? needs(t) : statusOf(t) === S.status))
      .sort(S.sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : S.sort === 'used' ? (a, b) => b.live.length - a.live.length : (a, b) => a.updated - b.updated);
    const nFilters = (S.status ? 1 : 0) + (S.cat ? 1 : 0);
    const SORTS = { updated: 'Recently updated', name: 'Name A–Z', used: 'Most used' };
    const a = acc();
    return `${tabsHead('templates')}
      <div class="toolbar">
        <div class="tools">
          ${accBtn()}
          ${attention ? `<button class="attn-chip ${S.status === 'attention' ? 'on' : ''}" data-tact="${S.status === 'attention' ? 'show-all' : 'show-attn'}" aria-pressed="${S.status === 'attention'}" title="${S.status === 'attention' ? 'Show all templates' : 'Show templates that need attention'}">${I.warn}${attention} need${attention > 1 ? '' : 's'} attention${S.status === 'attention' ? I.x : ''}</button>` : ''}
        </div>
        <div class="tools">
          <label class="search">${I.search}<input id="tq" type="search" placeholder="Search templates" value="${esc(S.query)}" aria-label="Search templates"></label>
          ${S.query || nFilters ? '<button class="link-btn" data-tact="clear" style="padding:0 4px">Clear</button>' : ''}
          <button class="drop ${nFilters ? 'active' : ''}" data-tact="cat-menu" aria-haspopup="true">${I.filter}${nFilters ? `Filter · ${nFilters}` : 'Filter'}</button>
          <button class="drop ${S.sort !== 'updated' ? 'active' : ''}" data-tact="sort-menu" aria-haspopup="true">${I.sort}Sort by</button>
        </div>
      </div>
      <div class="table-wrap"><div class="ttable">
        <div class="trow thead"><span>Template</span><span>Status</span><span>Category</span><span>Used by</span><span></span></div>
        <div class="tscroll">
        ${rows.length ? rows.map(rowHTML).join('') : `<div class="tempty">${inAcc.length ? 'No templates match.' : `No templates on ${esc(a.name)} yet.`} ${inAcc.length ? '<button class="link-btn" data-tact="clear">Clear filters</button>' : '<button class="link-btn" data-tact="new">Create template</button>'}</div>`}
        </div>
        <div class="table-foot">
          <div class="tf-left"><span>Showing ${rows.length ? 1 : 0}–${rows.length} of ${rows.length}</span><span>Rows per page</span><select class="rpp" aria-label="Rows per page"><option>10</option><option>25</option><option selected>50</option></select></div>
          <div class="pager"><button class="pg" aria-label="Previous page" disabled>${I.chevL}</button><button class="pg on" aria-current="page">1</button><button class="pg" aria-label="Next page" disabled>${I.chevR2}</button></div>
        </div>
      </div></div>`;
  }
  function rowHTML(t) {
    const st = statusOf(t);
    const tip = t.reason ? `<span class="tip" role="tooltip"><b>${STATUS[st].label}</b><span>${esc(t.reason)}</span></span>` : st === 'pending' ? '<span class="tip" role="tooltip"><b>In review</b><span>Meta usually reviews within 24 hours. It can’t be sent until approved.</span></span>' : '';
    return `<div class="trow tbody tplrow ${S.flash === t.id ? 'flash' : ''}" data-topen="${t.id}" tabindex="0" role="link" aria-label="Open ${esc(t.name)}">
      <div class="tname"><span class="alias">${esc(t.name)}</span></div>
      <div>${tip ? `<span class="tip-wrap" tabindex="0">${pill(st)}${tip}</span>` : pill(st)}</div>
      <div class="tcell">${t.category}</div>
      <div class="tcell ${t.live.length ? '' : 'muted'}">${t.live.length ? `${t.live.length} live` : '—'}</div>
      <button class="icon-btn" aria-label="More actions for ${esc(t.name)}" aria-haspopup="menu" data-trowmenu="${t.id}">${I.more}</button>
    </div>`;
  }

  // ---------- Template page ----------
  function detailView(t) {
    if (!t) return '<p class="muted">Template not found.</p>';
    const li = Math.min(S.lang, t.langs.length - 1); const lang = t.langs[li];
    const st = lang.status; const locked = t.live.length > 0;
    const alert = (st === 'rejected' || st === 'paused') ? `
      <div class="alert2 alert-cant" role="status">
        <div class="alert2-top"><span class="alert-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></span>
          <div class="alert-body"><strong>${st === 'rejected' ? 'Meta rejected this template' : 'Meta paused this template'}</strong><span class="alert-desc">${esc(t.reason)}</span></div></div>
        <div class="alert2-actions"><button class="alert-btn" data-tact="edit">Edit &amp; resubmit</button><button class="alert-link" data-tact="dup">Duplicate instead</button></div>
      </div>` : st === 'pending' ? `
      <div class="tnote tnote-review" role="status">${icon.info}<span><b>In review with Meta.</b> Usually within 24 hours. It can’t be sent or edited until it’s approved.</span></div>` : '';
    const h = lang.header;
    const hdr = !h ? '<span class="muted">None</span>' : h.type === 'text' ? esc(h.text) : `${h.type[0].toUpperCase() + h.type.slice(1)} — you pick the file when a campaign sends it`;
    return `<div class="tpage-wrap">
      <div class="tpage-top">
        <div class="thead-row">
          <a class="icon-btn tback" href="#/templates" aria-label="Back to templates">${icon.back}</a>
          <div class="thead-text">
            <div class="title-line"><h1>${esc(t.name)}</h1>${pill(st)}<span class="cat-chip">${t.category}</span></div>
            <p>Synced from Meta ${ago(t.updated).toLowerCase()} · ${esc(acc().name)} (${acc().phone})</p>
          </div>
          <div class="thead-actions">
            <span class="tip-wrap ${locked ? '' : 'no-tip'}" tabindex="${locked ? 0 : -1}">
              <button class="btn btn-secondary btn-sm" data-tact="edit" ${locked || st === 'pending' ? 'disabled' : ''}>${locked ? icon.lock : icon.edit}Edit</button>
              ${locked ? `<span class="tip" role="tooltip"><b>Can’t edit</b><span>Used by ${t.live.length} live campaign${t.live.length > 1 ? 's' : ''}. Duplicate it to make changes.</span></span>` : ''}
            </span>
            <button class="btn btn-primary btn-sm" data-tact="use" ${st === 'approved' ? '' : 'disabled'}>${icon.send}Use in campaign</button>
            <button class="icon-btn" aria-label="More actions" aria-haspopup="menu" data-tact="page-menu">${I.more}</button>
          </div>
        </div>
        <div class="ltabs" role="tablist" aria-label="Languages">
          ${t.langs.map((l, i) => `<button class="ltab ${i === li ? 'on' : ''}" role="tab" aria-selected="${i === li}" data-tlang="${i}">${esc(l.lang)}<span class="ldot ${STATUS[l.status].cls}" title="${STATUS[l.status].label}"></span></button>`).join('')}
          <a class="ltab ladd" href="#/templates/${t.id}/lang" data-tret="templates/${t.id}">${I.plus}Add language</a>
        </div>
      </div>
      <div class="tpage">
      <div class="tpage-main">
        ${alert}
        <section class="tcard">
          <h3>Content</h3>
          <dl class="tkv">
            <dt>Header</dt><dd>${hdr}</dd>
            <dt>Body</dt><dd class="tbodytext">${fillBody(lang.body, lang.samples, 'chip')}</dd>
            <dt>Footer</dt><dd>${lang.footer ? esc(lang.footer) : '<span class="muted">None</span>'}</dd>
            <dt>Buttons</dt><dd>${lang.buttons.length ? `<div class="tbtns">${lang.buttons.map((b) => `<div class="tbtn"><span class="muted">${{ quick: 'Quick reply', url: 'Website', phone: 'Call', copy: 'Copy code' }[b.type]}</span><span>${esc(b.text)}</span>${b.url ? `<span class="muted tbtn-url">${esc(b.url)}</span>` : ''}</div>`).join('')}</div>` : '<span class="muted">None</span>'}</dd>
          </dl>
        </section>
        <section class="tcard">
          <h3>Usage</h3>
          ${locked ? `<div class="tlock tlock-v2">${icon.lock}<div class="tlock-text"><b>Locked — ${t.live.length} live campaign${t.live.length > 1 ? 's use' : ' uses'} this template</b><span>Editing or deleting it now would break messages mid-send. To change it, duplicate it and edit the copy, or end ${t.live.length > 1 ? 'those campaigns' : 'that campaign'} first.</span></div><button class="btn btn-secondary btn-sm" data-tact="dup">${icon.copy}Duplicate</button></div>` : ''}
          ${t.live.length ? `<div class="tlist-h">Live campaigns · ${t.live.length}</div><div class="tlist">${t.live.map((n) => `<div class="tlist-row"><span>${esc(n)}</span><span class="pill ok">Active</span></div>`).join('')}</div>` : ''}
          ${t.past.length ? `<div class="tlist-h">Used before · ${t.past.length}</div><div class="tlist">${t.past.map((n) => `<div class="tlist-row"><span>${esc(n)}</span><span class="pill sched">Completed</span></div>`).join('')}</div>` : ''}
          ${!t.live.length && !t.past.length ? '<p class="muted" style="margin:0">Not used in any campaign yet.</p>' : ''}
        </section>
      </div>
      <aside class="tpage-side">${phone(lang, t.account)}</aside>
      </div>
    </div>`;
  }

  // ---------- Create / edit / add language ----------
  const hdr = (f) => (f.header && f.header.type === 'text' && !(f.header.text || '').trim() ? null : f.header);
  function newForm(mode, src) {
    const base = src ? JSON.parse(JSON.stringify(src.langs[0])) : L({ lang: 'English', body: '' });
    return {
      mode, srcId: src ? src.id : null,
      name: mode === 'dup' ? `${src.name}_copy` : src ? src.name : '',
      category: src ? src.category : '',
      lang: mode === 'lang' ? LANGS.find((x) => !src.langs.some((l) => l.lang === x)) : base.lang,
      header: base.header ? { ...base.header, file: base.header.type !== 'text' ? (mode === 'new' ? '' : 'sample.' + (base.header.type === 'document' ? 'pdf' : base.header.type === 'video' ? 'mp4' : 'jpg')) : undefined } : null,
      body: base.body, samples: [...base.samples], varNames: [...(base.names || [])], footer: base.footer, buttons: base.buttons.map((b) => ({ ...b })),
      touched: false,
    };
  }
  function checks(f) {
    const v = vars(f.body);
    const nameOk = /^[a-z0-9_]+$/.test(f.name);
    const bodyTrim = f.body.trim();
    const edgeVar = /^\{\{\d+\}\}/.test(bodyTrim) || /\{\{\d+\}\}[.!?]?$/.test(bodyTrim);
    const seqOk = v.every((n, i) => n === i + 1);
    const samplesOk = v.every((n) => (f.samples[n - 1] || '').trim());
    const headerOk = !f.header || f.header.type === 'text' || !!f.header.file;
    const buttonsOk = f.buttons.every((b) => b.text.trim() && (b.type !== 'url' || /^https?:\/\/\S+$/.test(b.url || '')) && (b.type !== 'phone' || /^\+?\d[\d\s]{6,}$/.test(b.phone || '')));
    return {
      name: nameOk, category: !!f.category, body: !!bodyTrim && !edgeVar && seqOk, edgeVar, seqOk, samples: samplesOk, header: headerOk, buttons: buttonsOk,
      ok: nameOk && !!f.category && !!bodyTrim && !edgeVar && seqOk && samplesOk && headerOk && buttonsOk,
    };
  }
  function todoList(f, c) {
    const v = vars(f.body);
    return [['Name', c.name], ['Category', c.category], ['Body', c.body], ...(v.length ? [['Samples', c.samples]] : []), ...(f.header && f.header.type !== 'text' ? [['Header file', c.header]] : []), ...(f.buttons.length ? [['Buttons', c.buttons]] : [])];
  }
  const checksHTML = (todo) => todo.map(([l, ok]) => `<span class="tcheck ${ok ? 'ok' : ''}">${ok ? I.check : '<i></i>'}${l}</span>`).join('');

  // ---------- Body editor: plain text + variable chips (each chip carries its name + example value) ----------
  const edgeErr = (f, c) => !!(c.edgeVar && f.body.trim());
  const btnErr = (b) => (!b.text.trim() ? 'Add the button text.' : b.type === 'url' && !/^https?:\/\/\S+$/.test(b.url || '') ? 'Add a link starting with https://' : b.type === 'phone' && !/^\+?\d[\d\s]{6,}$/.test(b.phone || '') ? 'Add a phone number with country code.' : '');
  const varHint = (f, c) => (edgeErr(f, c) ? 'The body can’t start or end with a variable.' : 'Variables are filled per customer by the campaign. Click one to edit.');
  const chipInner = (n) => `{{${n}}}`;
  const chipHTML = (n, name, sample, bad) => `<span class="vtok ${bad ? 'missing' : ''}" contenteditable="false" tabindex="0" role="button" data-vname="${esc(name || '')}" data-vsample="${esc(sample || '')}" aria-label="Variable ${n}: ${sample ? 'sample ' + esc(sample) : 'no sample yet'}. Press Enter to edit.">${chipInner(n)}</span>`;
  const bodyHTML = (f) => esc(f.body).replace(/\{\{(\d+)\}\}/g, (m, n) => chipHTML(+n, (f.varNames || [])[n - 1], f.samples[n - 1], f.touched && !(f.samples[n - 1] || '').trim())).replace(/\n/g, '<br>');
  function readBody(ed) {
    let out = ''; const names = []; const samples = [];
    const walk = (node) => node.childNodes.forEach((c) => {
      if (c.nodeType === 3) out += c.nodeValue.replace(/ /g, ' ');
      else if (c.classList && c.classList.contains('vtok')) { names.push(c.dataset.vname || ''); samples.push(c.dataset.vsample || ''); out += `{{${samples.length}}}`; }
      else if (c.nodeName === 'BR') out += '\n';
      else { if (/^(DIV|P)$/.test(c.nodeName) && out && !out.endsWith('\n')) out += '\n'; walk(c); }
    });
    walk(ed); return { body: out.replace(/\n$/, ''), names, samples };
  }
  // editor → form state; renumbers chips in order of appearance
  function syncBody(ed) {
    const f = S.form; if (!f || !ed) return;
    // the auto-space after a chip goes away if you type punctuation right after it ("Aarti ," → "Aarti,")
    ed.querySelectorAll('.vtok').forEach((ch) => {
      const nx = ch.nextSibling; if (!nx || nx.nodeType !== 3 || !/^[\u00a0 ][,.!?;:)]/.test(nx.nodeValue)) return;
      const sel = getSelection(); const at = sel.rangeCount && sel.anchorNode === nx ? sel.anchorOffset : -1;
      nx.nodeValue = nx.nodeValue.slice(1);
      if (at > 0) { const r = document.createRange(); r.setStart(nx, at - 1); r.collapse(true); sel.removeAllRanges(); sel.addRange(r); }
    });
    const r = readBody(ed); f.body = r.body; f.samples = r.samples; f.varNames = r.names;
    ed.querySelectorAll('.vtok').forEach((ch, i) => { ch.innerHTML = chipInner(i + 1); ch.classList.toggle('missing', !!f.touched && !(ch.dataset.vsample || '').trim()); ch.setAttribute('aria-label', `Variable ${i + 1}: ${ch.dataset.vsample ? 'sample ' + ch.dataset.vsample : 'no sample yet'}. Press Enter to edit.`); });
    const cnt = ed.closest('.field').querySelector('.tcount'); if (cnt) { cnt.textContent = `${f.body.length}/1024`; cnt.classList.toggle('over', f.body.length > 1024); }
    requestAnimationFrame(placeAddVar);
    const c = checks(f); const hint = $('.tbody-meta > span:first-child'); if (hint) { hint.className = edgeErr(f, c) ? 'err' : 'hint'; hint.textContent = varHint(f, c); }
  }

  // ---------- "Add variable" follows the cursor ----------
  // caret position as a rect (collapsed ranges often report nothing, so fall back to the char / chip before it)
  function caretRect(r) {
    const R = (x, atLeft) => ({ left: atLeft ? x.left : x.right, right: atLeft ? x.left : x.right, top: x.top, bottom: x.bottom, height: x.height });
    const q = r.getClientRects(); if (q.length && q[0].height) return q[0];
    const ed = document.getElementById('tf-body'); const n = r.startContainer; const o = r.startOffset;
    if (n.nodeType === 3) {
      // a visible character just before the caret (skip collapsed trailing spaces)
      for (let i = o; i > 0 && i > o - 4; i--) { const t = document.createRange(); t.setStart(n, i - 1); t.setEnd(n, i); const x = [...t.getClientRects()].pop(); if (x && x.height) return R(x); }
      // …or just after it
      if (o < n.length) { const t = document.createRange(); t.setStart(n, o); t.setEnd(n, o + 1); const x = t.getClientRects()[0]; if (x && x.height) return R(x, true); }
    }
    const prev = n.nodeType === 3 ? (o === 0 ? n.previousSibling : null) : n.childNodes[o - 1];
    if (prev && prev.nodeType === 1 && prev.nodeName !== 'BR') return R(prev.getBoundingClientRect());
    if (prev && prev.nodeType === 3 && prev.length) { const t = document.createRange(); t.setStart(prev, prev.length - 1); t.setEnd(prev, prev.length); const x = [...t.getClientRects()].pop(); if (x && x.height) return R(x); }
    // start of a new line (after Enter) or an empty spot: line below the previous <br>, at the left padding
    const cs = getComputedStyle(ed); const box = ed.getBoundingClientRect(); const lh = parseFloat(cs.lineHeight) || 24;
    const left = box.left + parseFloat(cs.paddingLeft);
    let br = prev && prev.nodeName === 'BR' ? prev : null;
    if (!br && n.nodeType === 3 && !n.nodeValue.slice(0, o).trim() && n.previousSibling && n.previousSibling.nodeName === 'BR') br = n.previousSibling;
    if (br) { const brs = [...ed.querySelectorAll('br')]; const idx = brs.indexOf(br) + 1; const top = box.top + parseFloat(cs.paddingTop) + idx * lh; return { left, right: left, top, bottom: top + lh, height: lh }; }
    const top = box.top + parseFloat(cs.paddingTop); return { left, right: left, top, bottom: top + lh, height: lh };
  }
  function placeAddVar() {
    const ed = document.getElementById('tf-body'); const btn = document.querySelector('.tbody-addvar'); if (!ed || !btn) return;
    const hide = () => { btn.classList.remove('show'); btn.tabIndex = -1; };
    const sel = getSelection();
    const live = document.activeElement === ed || document.activeElement === btn;
    if (S._chip && !document.querySelector('.tvar-pop')) { S._chip.classList.remove('on'); S._chip = null; }
    if (!live || !S.form || !S.form.body.trim() || S._chip) return hide();
    if (document.activeElement === btn) return; // keep it where it is while focused
    if (!sel.rangeCount || !ed.contains(sel.anchorNode) || !sel.isCollapsed) return hide();
    const r = sel.getRangeAt(0); const c = caretRect(r); if (!c) return hide();
    const wrap = ed.closest('.tbody-wrap').getBoundingClientRect(); const bw = btn.offsetWidth; const bh = btn.offsetHeight;
    const tail = document.createRange(); tail.setStart(r.endContainer, r.endOffset); tail.setEnd(ed, ed.childNodes.length);
    const atEnd = !tail.toString().replace(/[\s ]/g, '');
    let left = c.right - wrap.left + 6; let top = c.top - wrap.top + (c.height - bh) / 2;
    if (!atEnd || left + bw > wrap.width - 8) { left = c.left - wrap.left - 4; top = c.bottom - wrap.top + 4; }
    btn.style.left = Math.max(8, Math.min(left, wrap.width - bw - 8)) + 'px'; btn.style.top = Math.max(4, top) + 'px';
    btn.classList.add('show'); btn.tabIndex = 0;
  }
  document.addEventListener('scroll', (e) => { if (e.target.id === 'tf-body') placeAddVar(); }, true);
  document.addEventListener('focusout', (e) => { if (e.target.id === 'tf-body' || (e.target.classList && e.target.classList.contains('tbody-addvar'))) setTimeout(placeAddVar, 0); });
  document.addEventListener('focusin', (e) => { if (e.target.id === 'tf-body') setTimeout(placeAddVar, 0); });
  // remember where the caret was in the body, so Add variable inserts there
  document.addEventListener('selectionchange', () => {
    const ed = document.getElementById('tf-body'); const sel = getSelection();
    if (ed && sel.rangeCount && ed.contains(sel.anchorNode)) S._range = sel.getRangeAt(0).cloneRange();
    placeAddVar();
  });
  function insertChip() {
    const ed = $('#tf-body'); if (!ed) return;
    let r = S._range && ed.contains(S._range.startContainer) ? S._range : null;
    if (!r) { r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); }
    r.deleteContents();
    const tmp = document.createElement('span'); tmp.innerHTML = chipHTML(1, '', '', false); const chip = tmp.firstChild;
    r.insertNode(chip);
    const prev = chip.previousSibling; if (prev && prev.nodeType === 3 && /\S$/.test(prev.nodeValue)) chip.before(document.createTextNode(' '));
    const next = chip.nextSibling; if (!next || next.nodeType !== 3 || !next.nodeValue || /^[^\s\u00a0.,!?;:)]/.test(next.nodeValue)) chip.after(document.createTextNode(' '));
    syncBody(ed); refreshForm(false); openVarPop(chip, true);
  }
  function caretAfter(chip) {
    const ed = $('#tf-body'); if (!ed || !chip.isConnected) return; ed.focus();
    const r = document.createRange(); const nx = chip.nextSibling;
    if (nx && nx.nodeType === 3 && /^[\s\u00a0]/.test(nx.nodeValue)) r.setStart(nx, 1); else r.setStartAfter(chip);
    r.collapse(true); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
  }
  function openVarPop(chip, isNew) {
    closePicker(); document.querySelectorAll('.vtok.on').forEach((x) => x.classList.remove('on'));
    const n = [...document.querySelectorAll('#tf-body .vtok')].indexOf(chip) + 1;
    const el = document.createElement('div'); el.className = 'picker tvar-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', `Variable {{${n}}}`);
    el.innerHTML = `
      <label class="field"><span class="flabel">Sample for <span class="vchip">{{${n}}}</span><span class="req" aria-hidden="true">*</span></span><input class="input" id="tvp-sample" value="${esc(chip.dataset.vsample)}" placeholder="e.g. Aarti" maxlength="200"><span class="hint">Meta reviews the template with this. Customers never see it.</span></label>
      <div class="tvp-foot"><button type="button" class="link-btn tvp-rm" data-tvp="remove">Remove</button><button type="button" class="btn btn-primary btn-sm" data-tvp="done" disabled>Save</button></div>`;
    document.body.appendChild(el); chip.classList.add('on'); S._chip = chip; S._chipInit = chip.dataset.vsample || ''; placeAddVar();
    const r = chip.getBoundingClientRect(); const w = el.offsetWidth;
    el.style.left = Math.max(12, Math.min(r.left, innerWidth - w - 12)) + 'px';
    el.style.top = (r.bottom + 6 + el.offsetHeight <= innerHeight - 8 ? r.bottom + 6 : Math.max(8, r.top - 6 - el.offsetHeight)) + 'px';
    S._popAt = Date.now(); el.querySelector('#tvp-sample').focus({ preventScroll: true });
  }
  function closeVarPop(focusBack) {
    const chip = S._chip; S._chip = null; closePicker();
    if (chip) { chip.classList.remove('on'); if (focusBack) caretAfter(chip); }
  }
  document.addEventListener('input', (e) => {
    const t = e.target; const chip = S._chip; if (!chip || !t.closest || !t.closest('.tvar-pop')) return;
    if (t.id === 'tvp-sample') { chip.dataset.vsample = t.value; const sv = document.querySelector('[data-tvp="done"]'); if (sv) sv.disabled = t.value.trim() === (S._chipInit || '').trim() || !t.value.trim(); }
    syncBody($('#tf-body')); refreshForm(false); chip.classList.add('on');
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tvp]');
    if (b) { const chip = S._chip; if (b.dataset.tvp === 'remove' && chip) { const ed = $('#tf-body'); const nx = chip.nextSibling; if (nx && nx.nodeType === 3 && /^[\u00a0 ]$/.test(nx.nodeValue)) nx.remove(); const mark = document.createTextNode(''); chip.replaceWith(mark); S._chip = null; closePicker(); syncBody(ed); refreshForm(false); ed.focus(); const r = document.createRange(); r.setStartAfter(mark); r.collapse(true); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } else closeVarPop(true); return; }
    const chip = e.target.closest('#tf-body .vtok'); if (chip) { e.preventDefault(); openVarPop(chip, false); }
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t.closest && t.closest('.tvar-pop') && e.key === 'Enter') { e.preventDefault(); closeVarPop(true); return; }
    if (t.classList && t.classList.contains('vtok') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openVarPop(t, false); return; }
    if (t.id === 'tf-body' && e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); }
  });
  document.addEventListener('mousedown', (e) => { if (e.target.closest('.tbody-addvar')) e.preventDefault(); });
  document.addEventListener('paste', (e) => {
    if (!(e.target.closest && e.target.closest('#tf-body'))) return;
    e.preventDefault();
    const txt = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/\r\n?/g, '\n');
    const html = esc(txt).replace(/\{\{\s*\d+\s*\}\}/g, () => chipHTML(1, '', '', false)).replace(/\n/g, '<br>');
    document.execCommand('insertHTML', false, html);
    const ed = $('#tf-body'); if (ed) { syncBody(ed); refreshForm(false); }
  });
  // ---------- Dropdown field (custom: always opens right below the field, same width) ----------
  const dd = (id, value, opts, { placeholder = 'Choose…', disabled = false, invalid = false, label = '' } = {}) => {
    const cur = opts.find((o) => o[0] === value);
    return `<button type="button" class="select dd ${invalid ? 'invalid' : ''} ${cur ? '' : 'ph'}" data-tdd="${id}" data-value="${esc(value || '')}" aria-haspopup="listbox" aria-expanded="false" ${label ? `aria-label="${esc(label)}"` : ''} ${disabled ? 'disabled' : ''}>${esc(cur ? cur[1] : placeholder)}</button>`;
  };
  const DD_OPTS = {
    cat: () => CATEGORIES.map((k) => [k.id, k.id, k.desc]),
    lang: () => { const f = S.form; const src = f.srcId ? T(f.srcId) : null; return LANGS.filter((x) => f.mode !== 'lang' || !src.langs.some((l) => l.lang === x)).map((x) => [x, x]); },
    htype: () => [['none', 'None'], ['text', 'Text'], ['image', 'Image'], ['video', 'Video'], ['document', 'Document']],
    btntype: () => [['quick', 'Quick reply'], ['url', 'Website'], ['phone', 'Call']],
  };
  function setDD(id, v) {
    const f = S.form; if (!f) return;
    const [k, i] = id.split(':');
    if (k === 'cat') f.category = v;
    else if (k === 'lang') f.lang = v;
    else if (k === 'htype') f.header = v === 'none' ? null : { type: v, text: '', file: '' };
    else if (k === 'btntype') f.buttons[+i].type = v;
    if (f._confirmClose) f._confirmClose = false;
    refreshForm(true);
    const b = document.querySelector(`[data-tdd="${id}"]`); if (b) b.focus();
  }
  function openDD(btn) {
    const id = btn.dataset.tdd; const open = document.querySelector('.tdd-menu');
    const same = open && open.dataset.for === id; closePicker();
    document.querySelectorAll('[data-tdd][aria-expanded="true"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (same) return;
    const opts = DD_OPTS[id.split(':')[0]](); const val = btn.dataset.value;
    const el = document.createElement('div'); el.className = 'picker tdd-menu'; el.setAttribute('role', 'listbox'); el.dataset.for = id;
    el.innerHTML = opts.map(([v, l, sub]) => `<button type="button" class="picker-opt ${v === val ? 'on' : ''}" role="option" aria-selected="${v === val}" data-tddopt="${esc(v)}"><span class="grow">${esc(l)}${sub ? `<span class="small">${esc(sub)}</span>` : ''}</span>${v === val ? I.check : ''}</button>`).join('');
    document.body.appendChild(el);
    const r = btn.getBoundingClientRect();
    el.style.width = r.width + 'px'; el.style.left = r.left + 'px';
    const below = r.bottom + 4 + el.offsetHeight <= innerHeight - 8;
    el.style.top = (below ? r.bottom + 4 : r.top - 4 - el.offsetHeight) + 'px';
    btn.setAttribute('aria-expanded', 'true');
    (el.querySelector('.on') || el.querySelector('.picker-opt')).focus();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tdd]'); if (b) { if (!b.disabled) openDD(b); return; }
    const o = e.target.closest('[data-tddopt]'); if (o) { const m = o.closest('.tdd-menu'); const id = m.dataset.for; closePicker(); setDD(id, o.dataset.tddopt); }
  });
  document.addEventListener('keydown', (e) => {
    const m = document.querySelector('.tdd-menu');
    if (!m) { const b = e.target.closest && e.target.closest('[data-tdd]'); if (b && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); openDD(b); } return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); const os = [...m.querySelectorAll('.picker-opt')]; const i = os.indexOf(document.activeElement);
      os[(i + (e.key === 'ArrowDown' ? 1 : -1) + os.length) % os.length].focus();
    } else if (e.key === 'Tab') closePicker();
  });
  // the menu is fixed-positioned — close it if the form scrolls underneath
  document.addEventListener('scroll', (e) => { if (document.querySelector('.tdd-menu, .tvar-pop') && !(e.target.closest && e.target.closest('.tdd-menu, .tvar-pop')) && !(S._chip && Date.now() - (S._popAt || 0) < 400)) { if (S._chip) closeVarPop(false); else closePicker(); } }, true);

  function formView() {
    const f = S.form; const c = checks(f); const src = f.srcId ? T(f.srcId) : null;
    const title = { new: 'Create template', dup: 'Duplicate template', edit: `Edit ${src ? src.name : ''}`, lang: `Add a language to ${src ? src.name : ''}` }[f.mode];
    const lockMeta = f.mode === 'lang' || f.mode === 'edit';
    const v = vars(f.body);
    const show = (k) => f.touched && !c[k];
    const ht = f.header ? f.header.type : 'none';
    const fileNote = { image: 'JPG or PNG, up to 5 MB', video: 'MP4, up to 16 MB', document: 'PDF, up to 100 MB' }[ht];
    const todo = todoList(f, c);
    const still = f._shown ? ' still' : '';
    const sub = `For the WhatsApp account ${esc(acc().name)} (${acc().phone})`;
    const preview = () => phone({ header: hdr(f), body: f.body, samples: f.samples, footer: f.footer, buttons: f.buttons }, S.account);
    const cards = `
        <div class="tnote">${icon.info}<span>Meta reviews every new template. It stays <b>In review</b> until approved and can’t be sent or edited meanwhile.</span></div>

        <section class="tcard">
          <h3>Template details</h3><p class="tcard-sub">How Meta files and reviews it.</p>
          <label class="field"><span class="flabel">Template name<span class="req" aria-hidden="true">*</span></span>
            <input class="input ${show('name') ? 'invalid' : ''}" id="tf-name" value="${esc(f.name)}" placeholder="order_confirmation" ${lockMeta ? 'disabled' : ''} maxlength="512">
            <span class="${show('name') ? 'err' : 'hint'}">${lockMeta ? 'Same name as the existing template — only the language changes.'.replace('only the language changes', f.mode === 'edit' ? 'can’t be changed after approval' : 'only the language changes') : show('name') ? (f.name ? 'Use lowercase letters, numbers and underscores.' : 'Add a template name.') : 'Spaces and capitals are converted as you type.'}</span>
          </label>
          <label class="field"><span class="flabel">Category<span class="req" aria-hidden="true">*</span></span>
            ${dd('cat', f.category, DD_OPTS.cat(), { placeholder: 'Choose a category', disabled: lockMeta, invalid: show('category'), label: 'Category' })}
            ${lockMeta ? `<span class="hint">Same as the ${f.mode === 'lang' ? 'other languages' : 'approved template'}.</span>` : show('category') ? '<span class="err">Pick a category.</span>' : (f.category ? `<span class="hint">${CATEGORIES.find((k) => k.id === f.category).desc}</span>` : '')}
          </label>
          <label class="field"><span class="flabel">Language<span class="req" aria-hidden="true">*</span></span>
            ${dd('lang', f.lang, DD_OPTS.lang(), { disabled: f.mode === 'edit', label: 'Language' })}
          </label>
        </section>

        <section class="tcard">
          <h3>Content</h3><p class="tcard-sub">What the customer sees.</p>
          <label class="field"><span class="flabel">Header <span class="opt">(optional)</span></span>
            ${dd('htype', ht, DD_OPTS.htype(), { label: 'Header type' })}
          </label>
          ${ht === 'text' ? `<label class="field"><span class="flabel">Header text <span class="opt">(optional)</span></span><input class="input ${show('header') ? 'invalid' : ''}" id="tf-htext" maxlength="60" value="${esc(f.header.text || '')}" placeholder="e.g. Your order is confirmed"></label>` : ''}
          ${fileNote ? `<div class="field"><span class="flabel">Sample ${ht === 'document' ? 'document' : ht}<span class="req" aria-hidden="true">*</span></span>
            ${f.header.file
              ? `<div class="tfile">${icon[ht === 'document' ? 'doc' : ht]}<span>${esc(f.header.file)}</span><button class="link-btn" data-tact="file-clear">Remove</button></div>`
              : `<button type="button" class="tdrop ${show('header') ? 'invalid' : ''}" data-tact="file-pick">${icon.upload}<b>Drag a file here or click to browse</b><span>${fileNote}</span></button>`}
            <span class="${show('header') ? 'err' : 'hint'}">${show('header') ? 'Add a sample file for Meta’s review.' : 'Only for Meta’s review. You pick the real file each time a campaign sends.'}</span>
          </div>` : ''}
          <div class="field"><span class="flabel" id="tf-body-l">Body<span class="req" aria-hidden="true">*</span></span>
            <div class="tbody-wrap">
            <div class="input tbody-ed ${show('body') ? 'invalid' : ''}" id="tf-body" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="tf-body-l" data-placeholder="Hi, your order is confirmed.">${bodyHTML(f)}</div>
              <button type="button" class="tbody-addvar" data-tact="add-var" tabindex="-1" aria-label="Add variable">${icon.braces}Add variable</button>
            </div>
            <div class="tbody-meta"><span class="${edgeErr(f, c) ? 'err' : 'hint'}">${varHint(f, c)}</span><span class="tcount">${f.body.length}/1024</span></div>
          </div>
          ${show('body') && !f.body.trim() ? '<span class="err" id="err-body">Write the message.</span>' : ''}
          ${show('samples') && !c.samples ? '<span class="err" id="err-samples">Add a sample for every variable — click the red one.</span>' : ''}
          <label class="field"><span class="flabel">Footer <span class="opt">(optional)</span></span>
            <input class="input" id="tf-foot" maxlength="60" value="${esc(f.footer)}" placeholder="Reply STOP to unsubscribe"><span class="tcount">${f.footer.length}/60</span>
          </label>
        </section>

        <section class="tcard">
          <div class="tcard-head"><div><h3>Buttons <span class="opt">(optional)</span></h3><p class="tcard-sub">Up to three, shown under the message.</p></div>
            ${f.buttons.length < 3 ? `<button type="button" class="btn btn-secondary btn-sm" data-tact="add-btn">${I.plus}Add button</button>` : ''}</div>
          ${f.buttons.length ? f.buttons.map((b, i) => `<div class="tbtn-edit">
            <div class="tbtn-edit-h"><b>Button ${i + 1}</b><button type="button" class="icon-btn" aria-label="Remove button ${i + 1}" data-tbtndel="${i}">${icon.trash}</button></div>
            <div class="tbtn-grid">
              ${dd('btntype:' + i, b.type, DD_OPTS.btntype(), { label: `Button ${i + 1} type` })}
              <input class="input ${show('buttons') && !b.text.trim() ? 'invalid' : ''}" data-tbtntext="${i}" maxlength="25" value="${esc(b.text)}" placeholder="Button text" aria-label="Button ${i + 1} text">
            </div>
            ${b.type === 'url' ? `<input class="input ${show('buttons') && !/^https?:\/\/\S+$/.test(b.url || '') ? 'invalid' : ''}" data-tbtnurl="${i}" value="${esc(b.url || '')}" placeholder="https://example.com/orders" aria-label="Button ${i + 1} link">` : ''}
            ${b.type === 'phone' ? `<input class="input ${show('buttons') && !/^\+?\d[\d\s]{6,}$/.test(b.phone || '') ? 'invalid' : ''}" data-tbtnphone="${i}" value="${esc(b.phone || '')}" placeholder="+1 555 643 8438" aria-label="Button ${i + 1} phone number">` : ''}
            ${show('buttons') && btnErr(b) ? `<span class="err" data-tbtnerr="${i}">${btnErr(b)}</span>` : ''}
          </div>`).join('') : '<p class="muted" style="margin:0">No buttons.</p>'}
        </section>

`;
    const foot = (cls) => `<footer class="tform-foot ${cls} ${f._confirmClose ? 'confirm' : ''}">
        ${f._confirmClose
          ? `<span class="tdiscard">${I.warn}${cls === 'tsheet-foot' ? 'Discard your changes?' : `Discard this ${f.mode === 'lang' ? 'language' : 'template'}? Your changes will be lost.`}</span>
             <button class="btn btn-ghost" data-tact="keep-editing">Keep editing</button>
             <button class="btn btn-danger-solid" data-tact="discard-sheet">Discard</button>`
          : `<span class="tfoot-gap"></span>
             <button class="btn btn-ghost" data-tact="sheet-close">Cancel</button>
             <button class="btn btn-primary" data-tact="submit" ${c.ok ? '' : 'aria-disabled="true"'}>${f.mode === 'edit' ? 'Resubmit for approval' : 'Submit for approval'}</button>`}
      </footer>`;

    // First template on an account → full-page editor (room to learn the form, preview always on)
    if (f._layout === 'page') return `<div class="tfull">
      <nav class="tcrumb"><button class="link-btn" data-tact="sheet-close">Templates</button>${I.chevR2}<span>${esc(title)}</span></nav>
      <div class="page-head"><div><h1>${esc(title)}</h1><p>${sub}</p></div></div>
      <div class="tfull-body"><div class="tsheet-main">${cards}</div><aside class="tpage-side tfull-side">${preview()}</aside></div>
      ${foot('tfull-foot')}
    </div>`;

    // Every template after that → slim side sheet, preview on demand
    return `<div class="scrim tsheet-scrim${still}" data-tact="sheet-close"></div>
    ${S.preview ? `<aside class="tpage-side tfloat${still}" aria-label="Preview">${preview()}</aside>` : ''}
    <aside class="tsheet${still}" role="dialog" aria-modal="true" aria-labelledby="tsTitle">
      <header class="tsheet-head">
        <div><h2 id="tsTitle">${esc(title)}</h2><p>${esc(acc().name)} · ${acc().phone}</p></div>
        <div class="tsheet-acts">
          <button class="btn btn-secondary btn-sm tprev-btn ${S.preview ? 'on' : ''}" data-tact="toggle-preview" aria-pressed="${!!S.preview}">${icon.eye}${S.preview ? 'Hide preview' : 'Preview'}</button>
          <button class="icon-btn" data-tact="sheet-close" aria-label="Close">${I.x}</button>
        </div>
      </header>
      <div class="tsheet-body"><div class="tsheet-main">${cards}</div></div>
      ${foot('tsheet-foot')}
    </aside>`;
  }

  // ---------- Page entry (called from app.js renderPage) ----------
  const backOf = (f) => S.returnTo || (f && f.srcId && f.mode !== 'new' && f.mode !== 'dup' ? `templates/${f.srcId}` : f && f.mode === 'dup' ? `templates/${f.srcId}` : 'templates');
  const snapshot = (f) => JSON.stringify([f.name, f.category, f.lang, f.header, f.body, f.samples, f.varNames, f.footer, f.buttons]);
  window.TPL = {
    kit: { ACCOUNTS, CATEGORIES, get templates() { return templates; }, T, acc, S, statusOf, accBtn, tabsHead, phone, fillBody, menu, get mi() { return mi; }, icon, ago },
    page(r) {
      document.querySelector('.app').classList.add('in-campaigns');
      const page = $('#page'); const ov = $('#overlay');
      const sheetOpen = !!ov.querySelector('.tsheet');
      if (r.name === 'campaigns') { if (window.CMP) { if (sheetOpen && !ov.querySelector('.csheet')) ov.innerHTML = ''; CMP.page(r); return; } page.innerHTML = campaignsTab(); if (sheetOpen) ov.innerHTML = ''; return; }
      const id = r.a;
      const isForm = id === 'new' || ['edit', 'lang', 'dup'].includes(r.b);
      if (!isForm) {
        S.form = null; if (sheetOpen) ov.innerHTML = '';
        page.innerHTML = id === 'empty' ? emptyView() : id ? detailView(T(id)) : listView();  // templates/empty = prototype-only empty state
        if (!id && S.flash) {
          const sc = page.querySelector('.tscroll'); if (sc && S.listScroll != null) sc.scrollTop = S.listScroll;
          const row = page.querySelector(`[data-topen="${S.flash}"]`);
          if (row) { if (sc && (row.offsetTop < sc.scrollTop || row.offsetTop > sc.scrollTop + sc.clientHeight - 60)) row.scrollIntoView({ block: 'center' }); row.focus({ preventScroll: true }); }
          setTimeout(() => { S.flash = null; }, 0);
        }
        return;
      }
      const key = id === 'new' ? 'new' + (r.b ? '/' + r.b : '') : id + '/' + r.b;
      if (!S.form || S.form._route !== key) {
        S.form = id === 'new' ? newForm('new') : newForm(r.b, T(id)); S.form._route = key; S.form._init = snapshot(S.form);
        // first template on this account → full page; otherwise the slim sheet
        S.form._layout = 'sheet'; // every create/edit opens in the side sheet (the empty state too)
      }
      if (S.form._layout === 'page') { if (sheetOpen) ov.innerHTML = ''; page.innerHTML = formView(); S.form._shown = true; return; }
      // the page the sheet opened from stays underneath, dimmed
      const back = backOf(S.form); const bid = back.split('/')[1];
      page.innerHTML = bid === 'empty' ? emptyView() : bid ? detailView(T(bid)) : listView();
      const body = ov.querySelector('.tsheet-body'); const y = body ? body.scrollTop : 0;
      ov.innerHTML = formView(); S.form._shown = true;
      const nb = ov.querySelector('.tsheet-body'); if (nb) nb.scrollTop = y;
    },
  };
  function closeSheet(force) {
    const f = S.form; if (!f) return;
    if (!force && snapshot(f) !== f._init) { f._confirmClose = true; refreshForm(true); return; }
    const back = backOf(f);
    const sh = $('.tsheet'); const sc = $('.tsheet-scrim');
    const done = () => { S.form = null; S.returnTo = null; $('#overlay').innerHTML = ''; go(back); };
    if (sh) { sh.classList.remove('still'); sc?.classList.remove('still'); sh.classList.add('closing'); sc?.classList.add('closing'); setTimeout(done, 140); } else done();
  }
  // sidebar: collapse to the icon rail and back
  document.addEventListener('click', (e) => {
    if (e.target.closest('.mn-collapse')) document.querySelector('.app').classList.add('nav-collapsed');
    else if (e.target.closest('.rail-bottom button[aria-label="Toggle panel"]') && document.querySelector('.app').classList.contains('in-campaigns')) document.querySelector('.app').classList.remove('nav-collapsed');
  });

  // app.js renders before this file loads — render again if we opened on a templates URL
  if (['templates', 'campaigns'].includes(route().name)) render();

  // leave campaign section → show settings shell again
  window.addEventListener('hashchange', () => {
    const n = route().name;
    if (!['templates', 'campaigns'].includes(n)) document.querySelector('.app').classList.remove('in-campaigns');
    if (n === 'templates' && route().a !== S.lastId) { S.lang = 0; S.lastId = route().a; }
  });

  // ---------- Form updates without losing the cursor ----------
  function refreshForm(full) {
    if (full) { TPL.page(route()); return; }
    const f = S.form;
    const side = $('.tpage-side'); if (side) side.innerHTML = phone({ header: hdr(f), body: f.body, samples: f.samples, footer: f.footer, buttons: f.buttons }, S.account);
    const c = checks(f); const sub = $('[data-tact="submit"]');
    if (sub) { if (c.ok) sub.removeAttribute('aria-disabled'); else sub.setAttribute('aria-disabled', 'true'); }
    const ch = $('.tchecks'); if (ch) ch.innerHTML = checksHTML(todoList(f, c));
    liveErrors();
  }

  // after a failed submit, errors clear (or update) as each field gets fixed
  function liveErrors() {
    const f = S.form; if (!f || !f.touched) return; const c = checks(f);
    const nm = $('#tf-name'); if (nm && !nm.disabled) { nm.classList.toggle('invalid', !c.name); const sp = nm.nextElementSibling; if (sp) { sp.className = c.name ? 'hint' : 'err'; sp.textContent = c.name ? 'Spaces and capitals are converted as you type.' : (f.name ? 'Use lowercase letters, numbers and underscores.' : 'Add a template name.'); } }
    const ed = $('#tf-body'); if (ed) ed.classList.toggle('invalid', !f.body.trim());
    if (f.body.trim()) $('#err-body')?.remove();
    if (c.samples) $('#err-samples')?.remove();
    f.buttons.forEach((b, i) => {
      const e = btnErr(b);
      const t = document.querySelector(`[data-tbtntext="${i}"]`); if (t) t.classList.toggle('invalid', !b.text.trim());
      const u = document.querySelector(`[data-tbtnurl="${i}"]`); if (u) u.classList.toggle('invalid', !/^https?:\/\/\S+$/.test(b.url || ''));
      const ph = document.querySelector(`[data-tbtnphone="${i}"]`); if (ph) ph.classList.toggle('invalid', !/^\+?\d[\d\s]{6,}$/.test(b.phone || ''));
      const m = document.querySelector(`[data-tbtnerr="${i}"]`); if (m) { if (e) m.textContent = e; else m.remove(); }
    });
  }
  const prevVars = () => S._v || '';
  document.addEventListener('input', (e) => {
    const f = S.form; const t = e.target;
    if (t.id === 'tq') { S.query = t.value; const pos = t.selectionStart; TPL.page(route()); const q = $('#tq'); q.focus(); q.setSelectionRange(pos, pos); return; }
    if (!f) return;
    if (f._confirmClose) { f._confirmClose = false; refreshForm(true); }
    if (t.id === 'tf-name') {
      const pos = t.selectionStart; const clean = t.value.toLowerCase().replace(/\s/g, '_').replace(/[^a-z0-9_]/g, '');
      const shift = t.value.length - clean.length; f.name = clean; t.value = clean; t.setSelectionRange(pos - shift, pos - shift);
    } else if (t.id === 'tf-body') { syncBody(t);
    }
    else if (t.id === 'tf-foot') { f.footer = t.value; const cnt = t.parentElement.querySelector('.tcount'); if (cnt) cnt.textContent = `${f.footer.length}/60`; }
    else if (t.id === 'tf-htext') { f.header.text = t.value; }
    else if (t.dataset.tbtntext) { f.buttons[+t.dataset.tbtntext].text = t.value; }
    else if (t.dataset.tbtnurl) { f.buttons[+t.dataset.tbtnurl].url = t.value; }
    else if (t.dataset.tbtnphone) { f.buttons[+t.dataset.tbtnphone].phone = t.value; }
    refreshForm(false);
  });
  document.addEventListener('change', (e) => {
    const f = S.form; const t = e.target; if (!f) return;
    if (t.id === 'tf-lang') f.lang = t.value;
    else if (t.id === 'tf-cat') { f.category = t.value; refreshForm(true); }
    else if (t.id === 'tf-htype') { f.header = t.value === 'none' ? null : { type: t.value, text: '', file: '' }; refreshForm(true); }
    else if (t.dataset.tbtntype) { const b = f.buttons[+t.dataset.tbtntype]; b.type = t.value; refreshForm(true); }
  });

  // ---------- Menus & dialogs ----------
  function menu(anchor, html, cls = '') {
    const was = document.querySelector('.picker.tmenu'); closePicker(); if (was && was.dataset.for === anchor.dataset.tact + anchor.dataset.trowmenu) return;
    const el = document.createElement('div'); el.className = 'picker row-menu tmenu ' + cls; el.setAttribute('role', 'menu');
    el.dataset.for = anchor.dataset.tact + anchor.dataset.trowmenu; el.innerHTML = html; document.body.appendChild(el);
    const r = anchor.getBoundingClientRect();
    el.style.top = (r.bottom + 6 + el.offsetHeight > innerHeight ? r.top - el.offsetHeight - 6 : r.bottom + 6) + 'px';
    el.style.left = Math.max(12, Math.min(cls.includes('left') ? r.left : r.right - el.offsetWidth, innerWidth - el.offsetWidth - 12)) + 'px';
  }
  const mi = (attrs, label, ic, cls = '', disabled = false, sub = '') => `<button class="picker-opt ${cls}" role="menuitem" ${attrs} ${disabled ? 'disabled aria-disabled="true"' : ''}><span class="rm-ic">${ic}</span><span class="grow">${label}${sub ? `<span class="small">${sub}</span>` : ''}</span></button>`;
  const rowMenu = (t) => `
    ${mi(`data-tuse="${t.id}"`, 'Use in campaign', icon.send, '', statusOf(t) !== 'approved', statusOf(t) !== 'approved' ? 'Only approved templates' : '')}
    ${mi(`data-tdup="${t.id}"`, 'Duplicate', icon.copy)}
    <div class="picker-sep"></div>
    ${mi(`data-tdel="${t.id}"`, 'Delete', icon.trash, 'danger-opt', t.live.length > 0, t.live.length ? `Used by ${t.live.length} live campaign${t.live.length > 1 ? 's' : ''}` : '')}`;
  function dialog(html) {
    const ov = $('#overlay');
    ov.innerHTML = `<div class="scrim scrim-top"></div><div class="modal-wrap modal-top" data-tact="dlg-bg"><div class="modal modal-sm mv-modal" role="alertdialog" aria-modal="true">${html}</div></div>`;
  }
  function refillFilter() {
    const trig = document.querySelector('[data-tact="cat-menu"]'); if (!trig) return;
    closePicker(); trig.click();
  }

  // ---------- list ⇄ template page ----------
  function openTemplate(id) {
    const sc = document.querySelector('.tscroll'); S.listScroll = sc ? sc.scrollTop : null; S.flash = id; S.lang = 0;
    go('templates/' + id);
  }
  // keyboard on the list: ↑/↓ between rows, Enter/Space opens
  document.addEventListener('keydown', (e) => {
    const row = e.target.closest && e.target.closest('.trow.tbody'); if (!row || e.target !== row) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTemplate(row.dataset.topen); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); const sib = e.key === 'ArrowDown' ? row.nextElementSibling : row.previousElementSibling;
      if (sib && sib.classList.contains('tbody')) { sib.focus(); sib.scrollIntoView({ block: 'nearest' }); }
    }
  });
  const closeDialog = () => { $('#overlay').innerHTML = ''; };

  // ---------- Clicks ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tret],[data-tact],[data-topen],[data-trowmenu],[data-tlang],[data-tcat],[data-tbtndel],[data-tuse],[data-tdup],[data-tdel],[data-tacc],[data-tcatopt],[data-tstatusopt],[data-tsortopt]');
    if (!t) return;
    const d = t.dataset; const r = route();
    if (d.tret) { S.returnTo = d.tret; }
    if (d.trowmenu) { e.stopPropagation(); menu(t, rowMenu(T(d.trowmenu))); return; }
    if (d.tuse) { closePicker(); if (window.CMP) CMP.useTemplate(d.tuse); else toast(`Opens the campaign builder with ${d.tuse} (next round)`); return; }
    if (d.tdup) { closePicker(); S.returnTo = r.a ? `templates/${r.a}` : 'templates'; go(`templates/${d.tdup}/dup`); return; }
    if (d.tdel) {
      closePicker(); const tp = T(d.tdel); if (tp.live.length) return;
      dialog(`<div class="cm-head"><div><h2>Delete ${esc(tp.name)}?</h2><p>${esc(acc().name)} · ${tp.langs.length} language${tp.langs.length > 1 ? 's' : ''}</p></div><button class="icon-btn" aria-label="Close" data-tact="dlg-close">${I.x}</button></div>
        <div class="cm-body"><p class="rs-text">It’s deleted from Meta too, in every language. Campaigns that used it keep their history. Meta doesn’t let you reuse the name <b>${esc(tp.name)}</b> for 30 days.</p></div>
        <div class="cm-foot"><button class="btn btn-ghost" data-tact="dlg-close">Cancel</button><button class="btn btn-danger-solid" data-tact="do-del" data-id="${tp.id}">Delete template</button></div>`);
      return;
    }
    if (d.topen && !e.target.closest('button, .tip-wrap')) { openTemplate(d.topen); return; }
    if (d.tlang !== undefined) { S.lang = +d.tlang; TPL.page(r); return; }
    if (d.tcat) { if (S.form) { S.form.category = d.tcat; refreshForm(true); } return; }
    if (d.tbtndel !== undefined) { S.form.buttons.splice(+d.tbtndel, 1); refreshForm(true); return; }
    if (d.tacc) { S.account = d.tacc; S.status = ''; closePicker(); TPL.page(r); toast(`Showing ${r.name === 'campaigns' ? 'campaigns' : 'templates'} for ${acc().name}`); return; }
    if (d.tcatopt !== undefined) { S.cat = d.tcatopt; TPL.page(r); refillFilter(); return; }
    if (d.tstatusopt !== undefined) { S.status = d.tstatusopt; TPL.page(r); refillFilter(); return; }
    if (d.tsortopt) { S.sort = d.tsortopt; closePicker(); TPL.page(r); return; }
    switch (d.tact) {
      case 'new': {
        S.form = null; S.returnTo = r.a ? `templates/${r.a}` : 'templates';
        go('templates/new'); break;
      }
      case 'toggle-preview': S.preview = !S.preview; refreshForm(true); break;
      case 'sheet-close': if (e.target === t || t.tagName === 'BUTTON') closeSheet(false); break;
      case 'keep-editing': S.form._confirmClose = false; refreshForm(true); break;
      case 'discard-sheet': closeSheet(true); break;
      case 'sync': { const s = $('#tplSynced'); if (s) s.textContent = 'just now'; toast('Templates synced from Meta'); break; }
      case 'clear': S.query = ''; S.cat = ''; S.status = ''; TPL.page(r); break;
      case 'acc-menu': e.stopPropagation(); menu(t, `<div class="picker-label">WHATSAPP ACCOUNT</div>${ACCOUNTS.map((a) => `<button class="picker-opt" data-tacc="${a.id}">${S.account === a.id ? I.check.replace('<svg', '<svg width="14" height="14" style="color:var(--primary);stroke-width:2.4"') : '<span style="width:14px"></span>'}<span class="grow">${esc(a.name)}<span class="small">${a.phone} · ${templates.filter((x) => x.account === a.id).length} templates</span></span></button>`).join('')}`, 'left acc-menu'); break;
      case 'cat-menu': {
        e.stopPropagation();
        const inAcc = templates.filter((x) => x.account === S.account);
        const n = (st) => inAcc.filter((x) => statusOf(x) === st).length;
        menu(t, `<div class="picker-label">STATUS</div>${[['', 'Any'], ['approved', 'Approved'], ['pending', 'In review'], ['rejected', 'Rejected'], ['paused', 'Paused']].map(([v, l]) => `<button class="picker-opt" data-tstatusopt="${v}"><span class="radio ${S.status === v ? 'on' : ''}"></span><span class="grow">${l}</span>${v ? `<span class="small">${n(v)}</span>` : ''}</button>`).join('')}
          <div class="picker-sep"></div>
          <div class="picker-label">CATEGORY</div>${[['', 'Any'], ...CATEGORIES.map((c) => [c.id, c.id])].map(([v, l]) => `<button class="picker-opt" data-tcatopt="${v}"><span class="radio ${S.cat === v ? 'on' : ''}"></span><span class="grow">${l}</span>${v ? `<span class="small">${inAcc.filter((x) => x.category === v).length}</span>` : ''}</button>`).join('')}`);
        break;
      }
      case 'show-attn': S.status = 'attention'; TPL.page(r); break;
      case 'show-all': S.status = ''; TPL.page(r); break;
      case 'sort-menu': e.stopPropagation(); menu(t, `<div class="picker-label">SORT BY</div>${[['updated', 'Recently updated'], ['name', 'Name A–Z'], ['used', 'Most used']].map(([v, l]) => `<button class="picker-opt" data-tsortopt="${v}"><span class="radio ${S.sort === v ? 'on' : ''}"></span><span class="grow">${l}</span></button>`).join('')}`); break;
      case 'page-menu': { e.stopPropagation(); const tp = T(r.a); menu(t, `${mi('data-tact="dup"', 'Duplicate', icon.copy)}${mi('data-tact="sync-one"', 'Sync from Meta', I.refresh)}<div class="picker-sep"></div>${mi(`data-tdel="${tp.id}"`, 'Delete', icon.trash, 'danger-opt', tp.live.length > 0, tp.live.length ? `Used by ${tp.live.length} live campaign${tp.live.length > 1 ? 's' : ''}` : '')}`); break; }
      case 'sync-one': closePicker(); toast('Synced from Meta'); break;
      case 'edit': { const tp = T(r.a); if (tp.live.length) return; S.returnTo = `templates/${tp.id}`; go(`templates/${tp.id}/edit`); break; }
      case 'dup': closePicker(); S.returnTo = `templates/${r.a}`; go(`templates/${r.a}/dup`); break;
      case 'use': if (window.CMP) CMP.useTemplate(r.a); else toast(`Opens the campaign builder with ${r.a} (next round)`); break;
      case 'add-var': insertChip(); break;
      case 'add-btn': S.form.buttons.push({ type: 'quick', text: '' }); refreshForm(true); break;
      case 'file-pick': S.form.header.file = { image: 'sample-banner.jpg', video: 'sample-clip.mp4', document: 'sample-invoice.pdf' }[S.form.header.type]; refreshForm(true); break;
      case 'file-clear': S.form.header.file = ''; refreshForm(true); break;
      case 'submit': {
        const f = S.form; const c = checks(f);
        if (!c.ok) {
          f.touched = true; refreshForm(true);
          const root = document.querySelector('.tsheet, .tfull') || document;
          const bad = root.querySelector('.invalid, .vtok.missing, .err');
          if (bad) {
            bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const target = bad.matches('input, button, [contenteditable], .vtok') ? bad : bad.closest('.field')?.querySelector('input, button, [contenteditable]');
            target?.focus({ preventScroll: true });
          }
          return;
        }
        const lang = L({ lang: f.lang, status: 'pending', header: hdr(f) ? { type: f.header.type, text: f.header.text } : null, body: f.body, samples: f.samples, names: f.varNames, footer: f.footer, buttons: f.buttons });
        let id;
        if (f.mode === 'lang') { const tp = T(f.srcId); tp.langs.push(lang); S.lang = tp.langs.length - 1; id = tp.id; }
        else if (f.mode === 'edit') { const tp = T(f.srcId); tp.langs[0] = lang; tp.updated = 0; tp.reason = ''; S.lang = 0; id = tp.id; }
        else { id = f.name; let k = 2; while (T(id)) id = f.name + '_' + k++; templates.unshift({ id, account: S.account, name: id, category: f.category, updated: 0, langs: [lang], live: [], past: [] }); S.lang = 0; }
        S.form = null; S.returnTo = null; S.lastId = id; $('#overlay').innerHTML = ''; go('templates/' + id); toast('Submitted to Meta for review');
        break;
      }
      case 'dlg-close': closeDialog(); break;
      case 'dlg-bg': if (e.target === t) closeDialog(); break;
      case 'do-del': { const i = templates.findIndex((x) => x.id === t.dataset.id); const gone = templates.splice(i, 1)[0]; closeDialog(); if (route().name === 'templates' && !route().a) TPL.page(route()); else go('templates'); toast(`${gone.name} deleted`, { label: 'Undo', run: () => { templates.splice(i, 0, gone); TPL.page(route()); toast(`${gone.name} restored`); } }); break; }
    }
  });
  document.addEventListener('keydown', (e) => {
    const n = route().name; if (!['templates', 'campaigns'].includes(n)) return;
    if (e.key === 'Escape' && route().name !== 'campaigns') {
      if (S._chip) closeVarPop(true);
      else if (document.querySelector('.picker')) closePicker();
      else if ($('.tsheet') && !$('.modal')) { if (S.form && S.form._confirmClose) { S.form._confirmClose = false; refreshForm(true); } else closeSheet(false); }
      else if ($('#overlay').innerHTML) closeDialog();
      else { const r = route(); if (r.name === 'templates' && r.a && r.a !== 'empty' && !r.b && !(e.target.closest && e.target.closest('input, textarea, [contenteditable]'))) go('templates'); }
    }
  });
})();
