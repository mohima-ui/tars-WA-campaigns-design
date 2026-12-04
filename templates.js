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
  const S = { account: 'test', filter: 'all', query: '', cat: '', sort: 'updated', lang: 0, form: null };
  const T = (id) => templates.find((t) => t.id === id);
  const statusOf = (t) => t.langs[0].status;
  const ago = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 30 ? `${d}d ago` : d < 365 ? `${Math.round(d / 30)}mo ago` : `${Math.round(d / 365)}y ago`);
  const acc = () => ACCOUNTS.find((a) => a.id === S.account);
  const vars = (body) => [...new Set((body.match(/\{\{(\d+)\}\}/g) || []).map((m) => +m.slice(2, -2)))].sort((a, b) => a - b);
  const icon = {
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

  // ---------- Shared bits ----------
  const pill = (st) => `<span class="pill ${STATUS[st].cls}">${STATUS[st].label}</span>`;
  const accBtn = () => { const a = acc(); return `<button class="drop acc-btn" data-tact="acc-menu" aria-haspopup="true"><span class="acc-k">WhatsApp account</span><b>${esc(a.name)}</b><span class="acc-p">${a.phone}</span>${I.chev}</button>`; };
  const tabsHead = (active) => `
    <div class="page-head">
      <div><h1>Campaigns</h1><p>Create and manage messaging campaigns.</p></div>
      ${active === 'templates' ? `<div class="head-actions">
        <span class="small muted">Synced from Meta <span id="tplSynced">2 min ago</span> · <button class="link-btn" data-tact="sync">Sync now</button></span>
        <button class="btn btn-primary" data-tact="new">${I.plus}Create template</button>
      </div>` : ''}
    </div>
    <div class="ptabs" role="tablist">
      <a class="ptab ${active === 'campaigns' ? 'on' : ''}" role="tab" href="#/campaigns">Campaigns</a>
      <a class="ptab ${active === 'templates' ? 'on' : ''}" role="tab" href="#/templates">Templates</a>
      ${active === 'templates' ? `<div class="ptabs-right">${accBtn()}</div>` : ''}
    </div>`;

  // Message rendering for content card + phone preview
  const fillBody = (body, samples, mark) => esc(body).replace(/\{\{(\d+)\}\}/g, (m, n) => {
    const v = samples[+n - 1];
    return mark === 'chip'
      ? `<span class="vchip">{{${n}}}${v ? `<span>${esc(v)}</span>` : ''}</span>`
      : v ? `<mark class="sv">${esc(v)}</mark>` : `<mark class="sv empty">{{${n}}}</mark>`;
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
      <div class="wa-top"><span class="wa-av"></span><div><b>${esc(a.verified)}</b><span>${a.phone}</span></div></div>
      <div class="wa-chat">
        ${empty ? '<div class="wa-hint">Your message appears here as you write it.</div>' : `
        <div class="wa-bubble">
          ${headerPreview(lang.header)}
          <div class="wa-body">${lang.body.trim() ? fillBody(lang.body, lang.samples) : '<span class="muted">Message</span>'}</div>
          ${lang.footer ? `<div class="wa-foot">${esc(lang.footer)}</div>` : ''}
          <div class="wa-time">10:26</div>
          ${lang.buttons.length ? `<div class="wa-btns">${lang.buttons.map((b) => `<div class="wa-btn">${btnIcon(b)}${esc(b.text || 'Button')}</div>`).join('')}</div>` : ''}
        </div>`}
      </div>
      <div class="wa-input"><span>Message</span></div>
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
  function listView() {
    const q = S.query.trim().toLowerCase();
    const inAcc = templates.filter((t) => t.account === S.account);
    const match = (t) => (!q || (t.name + ' ' + t.langs[0].body).toLowerCase().includes(q)) && (!S.cat || t.category === S.cat);
    const visible = inAcc.filter(match);
    const groupOf = (t) => (['rejected', 'paused'].includes(statusOf(t)) ? 'attention' : statusOf(t));
    const count = (g) => visible.filter((t) => g === 'all' || groupOf(t) === g).length;
    const rows = visible.filter((t) => S.filter === 'all' || groupOf(t) === S.filter)
      .sort(S.sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : S.sort === 'used' ? (a, b) => b.live.length - a.live.length : (a, b) => a.updated - b.updated);
    const tabs = [['all', 'All', 'var(--primary)'], ['approved', 'Approved', 'var(--green-dot)'], ['pending', 'In review', 'var(--amber-dot)'], ['attention', 'Needs attention', 'var(--red-dot)']];
    const SORTS = { updated: 'Recently updated', name: 'Name A–Z', used: 'Most used' };
    const a = acc();
    return `${tabsHead('templates')}
      <div class="toolbar">
        <div class="tools">
          <div class="tabs" role="tablist" aria-label="Filter by status">
            ${tabs.map(([k, l, d]) => `<button class="tab ${S.filter === k ? 'on' : ''}" role="tab" aria-selected="${S.filter === k}" data-tfilter="${k}"><span class="dot" style="background:${d}"></span>${l}<span class="count">${count(k)}</span></button>`).join('')}
          </div>
        </div>
        <div class="tools">
          <label class="search">${I.search}<input id="tq" type="search" placeholder="Search templates" value="${esc(S.query)}" aria-label="Search templates"></label>
          <button class="drop ${S.cat ? 'active' : ''}" data-tact="cat-menu" aria-haspopup="true">${I.filter}${S.cat ? `Category · ${S.cat}` : 'Filter'}</button>
          <button class="drop ${S.sort !== 'updated' ? 'active' : ''}" data-tact="sort-menu" aria-haspopup="true">${I.sort}Sort by: ${SORTS[S.sort]}</button>
        </div>
      </div>
      <div class="table-wrap"><div class="ttable">
        <div class="trow thead"><span>Template</span><span>Status</span><span>Category</span><span>Languages</span><span>Used by</span><span>Updated</span><span></span></div>
        ${rows.length ? rows.map(rowHTML).join('') : `<div class="tempty">${inAcc.length ? 'No templates match.' : `No templates on ${esc(a.name)} yet.`} ${inAcc.length ? '<button class="link-btn" data-tact="clear">Clear filters</button>' : '<button class="link-btn" data-tact="new">Create template</button>'}</div>`}
        <div class="table-foot"><div class="tf-left"><span>Showing ${rows.length ? 1 : 0}–${rows.length} of ${rows.length}</span></div></div>
      </div></div>`;
  }
  function rowHTML(t) {
    const st = statusOf(t);
    const tip = t.reason ? `<span class="tip" role="tooltip"><b>${STATUS[st].label}</b><span>${esc(t.reason)}</span></span>` : st === 'pending' ? '<span class="tip" role="tooltip"><b>In review</b><span>Meta usually reviews within 24 hours. It can’t be sent until approved.</span></span>' : '';
    return `<div class="trow tbody" data-topen="${t.id}">
      <div class="tname"><span class="alias">${esc(t.name)}</span><span class="tprev">${esc(t.langs[0].body)}</span></div>
      <div>${tip ? `<span class="tip-wrap" tabindex="0">${pill(st)}${tip}</span>` : pill(st)}</div>
      <div class="tcell">${t.category}</div>
      <div class="tcell">${t.langs.map((l) => esc(l.lang)).join(', ')}</div>
      <div class="tcell ${t.live.length ? '' : 'muted'}">${t.live.length ? `${t.live.length} live` : '—'}</div>
      <div class="tcell muted">${ago(t.updated)}</div>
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
      <div class="tnote">${icon.info}<span><b>In review with Meta.</b> Usually within 24 hours. It can’t be sent or edited until it’s approved.</span></div>` : '';
    const h = lang.header;
    const hdr = !h ? '<span class="muted">None</span>' : h.type === 'text' ? esc(h.text) : `${h.type[0].toUpperCase() + h.type.slice(1)} — you pick the file when a campaign sends it`;
    return `<div class="tpage">
      <div class="tpage-main">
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
            <button class="btn btn-secondary btn-sm" data-tact="dup">${icon.copy}Duplicate</button>
            <button class="btn btn-primary btn-sm" data-tact="use" ${st === 'approved' ? '' : 'disabled'}>${icon.send}Use in campaign</button>
            <button class="icon-btn" aria-label="More actions" aria-haspopup="menu" data-tact="page-menu">${I.more}</button>
          </div>
        </div>
        <div class="ltabs" role="tablist" aria-label="Languages">
          ${t.langs.map((l, i) => `<button class="ltab ${i === li ? 'on' : ''}" role="tab" aria-selected="${i === li}" data-tlang="${i}">${esc(l.lang)}<span class="ldot ${STATUS[l.status].cls}" title="${STATUS[l.status].label}"></span></button>`).join('')}
          <a class="ltab ladd" href="#/templates/${t.id}/lang">${I.plus}Add language</a>
        </div>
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
          ${locked ? `<div class="tlock">${icon.lock}<span>Locked while live campaigns use it — a change mid-send would break their messages.</span><button class="link-btn" data-tact="dup">Duplicate to edit</button></div>` : ''}
          ${t.live.length ? `<div class="tlist-h">Live campaigns · ${t.live.length}</div><div class="tlist">${t.live.map((n) => `<div class="tlist-row"><span>${esc(n)}</span><span class="pill ok">Active</span></div>`).join('')}</div>` : ''}
          ${t.past.length ? `<div class="tlist-h">Used before · ${t.past.length}</div><div class="tlist">${t.past.map((n) => `<div class="tlist-row"><span>${esc(n)}</span><span class="pill sched">Completed</span></div>`).join('')}</div>` : ''}
          ${!t.live.length && !t.past.length ? '<p class="muted" style="margin:0">Not used in any campaign yet.</p>' : ''}
        </section>
      </div>
      <aside class="tpage-side">${phone(lang, t.account)}</aside>
    </div>`;
  }

  // ---------- Create / edit / add language ----------
  function newForm(mode, src) {
    const base = src ? JSON.parse(JSON.stringify(src.langs[0])) : L({ lang: 'English', body: '' });
    return {
      mode, srcId: src ? src.id : null,
      name: mode === 'dup' ? `${src.name}_copy` : src ? src.name : '',
      category: src ? src.category : '',
      lang: mode === 'lang' ? LANGS.find((x) => !src.langs.some((l) => l.lang === x)) : base.lang,
      header: base.header ? { ...base.header, file: base.header.type !== 'text' ? (mode === 'new' ? '' : 'sample.' + (base.header.type === 'document' ? 'pdf' : base.header.type === 'video' ? 'mp4' : 'jpg')) : undefined } : null,
      body: base.body, samples: [...base.samples], footer: base.footer, buttons: base.buttons.map((b) => ({ ...b })),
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
    const headerOk = !f.header || (f.header.type === 'text' ? !!(f.header.text || '').trim() : !!f.header.file);
    const buttonsOk = f.buttons.every((b) => b.text.trim() && (b.type !== 'url' || /^https?:\/\/\S+$/.test(b.url || '')) && (b.type !== 'phone' || /^\+?\d[\d\s]{6,}$/.test(b.phone || '')));
    return {
      name: nameOk, category: !!f.category, body: !!bodyTrim && !edgeVar && seqOk, edgeVar, seqOk, samples: samplesOk, header: headerOk, buttons: buttonsOk,
      ok: nameOk && !!f.category && !!bodyTrim && !edgeVar && seqOk && samplesOk && headerOk && buttonsOk,
    };
  }
  function todoList(f, c) {
    const v = vars(f.body);
    return [['Name', c.name], ['Category', c.category], ['Body', c.body], ...(v.length ? [['Samples', c.samples]] : []), ...(f.header && f.header.type !== 'text' ? [['Header file', c.header]] : []), ...(f.header && f.header.type === 'text' ? [['Header text', c.header]] : []), ...(f.buttons.length ? [['Buttons', c.buttons]] : [])];
  }
  const checksHTML = (todo) => todo.map(([l, ok]) => `<span class="tcheck ${ok ? 'ok' : ''}">${ok ? I.check : '<i></i>'}${l}</span>`).join('');
  function formView() {
    const f = S.form; const c = checks(f); const src = f.srcId ? T(f.srcId) : null;
    const title = { new: 'Create template', dup: 'Duplicate template', edit: `Edit ${src ? src.name : ''}`, lang: `Add a language to ${src ? src.name : ''}` }[f.mode];
    const lockMeta = f.mode === 'lang' || f.mode === 'edit';
    const v = vars(f.body);
    const show = (k) => f.touched && !c[k];
    const ht = f.header ? f.header.type : 'none';
    const fileNote = { image: 'JPG or PNG, up to 5 MB', video: 'MP4, up to 16 MB', document: 'PDF, up to 100 MB' }[ht];
    const todo = todoList(f, c);
    return `<div class="tpage">
      <div class="tpage-main">
        <div class="thead-row">
          <a class="icon-btn tback" href="${src ? `#/templates/${src.id}` : '#/templates'}" aria-label="Back">${icon.back}</a>
          <div class="thead-text"><div class="title-line"><h1>${esc(title)}</h1></div><p>For the WhatsApp account ${esc(acc().name)} (${acc().phone})</p></div>
        </div>
        <div class="tnote">${icon.info}<span>Meta reviews every new template. It stays <b>In review</b> until approved and can’t be sent or edited meanwhile.</span></div>

        <section class="tcard">
          <h3>Template details</h3><p class="tcard-sub">How Meta files and reviews it.</p>
          <label class="field">Template name
            <input class="input ${show('name') ? 'invalid' : ''}" id="tf-name" value="${esc(f.name)}" placeholder="order_confirmation" ${lockMeta ? 'disabled' : ''} maxlength="512">
            <span class="${show('name') ? 'err' : 'hint'}">${lockMeta ? 'Same name as the existing template — only the language changes.'.replace('only the language changes', f.mode === 'edit' ? 'can’t be changed after approval' : 'only the language changes') : show('name') ? (f.name ? 'Use lowercase letters, numbers and underscores.' : 'Add a template name.') : 'Spaces and capitals are converted as you type.'}</span>
          </label>
          <div class="field">Category
            <div class="catgrid ${lockMeta ? 'locked' : ''}" role="radiogroup" aria-label="Category">
              ${CATEGORIES.map((k) => `<button type="button" class="catcard ${f.category === k.id ? 'on' : ''}" role="radio" aria-checked="${f.category === k.id}" data-tcat="${k.id}" ${lockMeta ? 'disabled' : ''}><b>${k.id}</b><span>${k.desc}</span></button>`).join('')}
            </div>
            ${lockMeta ? `<span class="hint">Same as the ${f.mode === 'lang' ? 'other languages' : 'approved template'}.</span>` : show('category') ? '<span class="err">Pick a category.</span>' : '<span class="hint">Meta prices and reviews each category differently, and can move a template to another category.</span>'}
          </div>
          <label class="field">Language
            <select class="select" id="tf-lang" ${f.mode === 'edit' ? 'disabled' : ''}>${LANGS.filter((x) => f.mode !== 'lang' || !src.langs.some((l) => l.lang === x)).map((x) => `<option ${x === f.lang ? 'selected' : ''}>${x}</option>`).join('')}</select>
          </label>
        </section>

        <section class="tcard">
          <h3>Content</h3><p class="tcard-sub">What the customer sees.</p>
          <label class="field"><span class="flabel">Header <span class="opt">optional</span></span>
            <select class="select" id="tf-htype">${[['none', 'None'], ['text', 'Text'], ['image', 'Image'], ['video', 'Video'], ['document', 'Document']].map(([k, l]) => `<option value="${k}" ${ht === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </label>
          ${ht === 'text' ? `<label class="field">Header text<input class="input ${show('header') ? 'invalid' : ''}" id="tf-htext" maxlength="60" value="${esc(f.header.text || '')}" placeholder="e.g. Your order is confirmed"></label>` : ''}
          ${fileNote ? `<div class="field">Sample ${ht === 'document' ? 'document' : ht}
            ${f.header.file
              ? `<div class="tfile">${icon[ht === 'document' ? 'doc' : ht]}<span>${esc(f.header.file)}</span><button class="link-btn" data-tact="file-clear">Remove</button></div>`
              : `<button type="button" class="tdrop ${show('header') ? 'invalid' : ''}" data-tact="file-pick">${icon.upload}<b>Drag a file here or click to browse</b><span>${fileNote}</span></button>`}
            <span class="hint">Only for Meta’s review. You pick the real file each time a campaign sends.</span>
          </div>` : ''}
          <label class="field">Body
            <textarea class="input tarea ${show('body') ? 'invalid' : ''}" id="tf-body" rows="4" maxlength="1024" placeholder="Hi {{1}}, your order {{2}} is confirmed.">${esc(f.body)}</textarea>
            <span class="tcount">${f.body.length}/1024</span>
          </label>
          <div class="tvar-row"><button type="button" class="btn btn-secondary btn-sm" data-tact="add-var">${icon.braces}Add variable</button>
            <span class="${c.edgeVar && f.body.trim() ? 'err' : 'hint'}">${c.edgeVar && f.body.trim() ? 'A variable can’t be the first or last thing in the message — add words around it.' : !c.seqOk ? 'Number variables in order: {{1}}, {{2}}, {{3}}…' : 'Variables are filled per customer by the campaign. Not first or last in the message.'}</span></div>
          ${show('body') && !f.body.trim() ? '<span class="err">Write the message.</span>' : ''}
          ${v.length ? `<div class="tsamples"><div class="tsamples-h"><b>Sample values</b><span>Meta reviews the template with these. Customers never see them.</span></div>
            ${v.map((n) => `<label class="tsample"><span class="vchip">{{${n}}}</span><input class="input ${show('samples') && !(f.samples[n - 1] || '').trim() ? 'invalid' : ''}" data-tsample="${n}" value="${esc(f.samples[n - 1] || '')}" placeholder="e.g. ${n === 1 ? 'Aarti' : n === 2 ? '#48213' : 'value'}" aria-label="Sample for {{${n}}}"></label>`).join('')}
          </div>` : ''}
          <label class="field"><span class="flabel">Footer <span class="opt">optional</span></span>
            <input class="input" id="tf-foot" maxlength="60" value="${esc(f.footer)}" placeholder="Reply STOP to unsubscribe"><span class="tcount">${f.footer.length}/60</span>
          </label>
        </section>

        <section class="tcard">
          <div class="tcard-head"><div><h3>Buttons <span class="opt">optional</span></h3><p class="tcard-sub">Up to three, shown under the message.</p></div>
            ${f.buttons.length < 3 ? `<button type="button" class="btn btn-secondary btn-sm" data-tact="add-btn">${I.plus}Add button</button>` : ''}</div>
          ${f.buttons.length ? f.buttons.map((b, i) => `<div class="tbtn-edit">
            <div class="tbtn-edit-h"><b>Button ${i + 1}</b><button type="button" class="icon-btn" aria-label="Remove button ${i + 1}" data-tbtndel="${i}">${icon.trash}</button></div>
            <div class="tbtn-grid">
              <select class="select" data-tbtntype="${i}" aria-label="Button ${i + 1} type">${[['quick', 'Quick reply'], ['url', 'Website'], ['phone', 'Call']].map(([k, l]) => `<option value="${k}" ${b.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
              <input class="input ${show('buttons') && !b.text.trim() ? 'invalid' : ''}" data-tbtntext="${i}" maxlength="25" value="${esc(b.text)}" placeholder="Button text" aria-label="Button ${i + 1} text">
            </div>
            ${b.type === 'url' ? `<input class="input ${show('buttons') && !/^https?:\/\/\S+$/.test(b.url || '') ? 'invalid' : ''}" data-tbtnurl="${i}" value="${esc(b.url || '')}" placeholder="https://example.com/orders" aria-label="Button ${i + 1} link">` : ''}
            ${b.type === 'phone' ? `<input class="input ${show('buttons') && !/^\+?\d[\d\s]{6,}$/.test(b.phone || '') ? 'invalid' : ''}" data-tbtnphone="${i}" value="${esc(b.phone || '')}" placeholder="+1 555 643 8438" aria-label="Button ${i + 1} phone number">` : ''}
          </div>`).join('') : '<p class="muted" style="margin:0">No buttons.</p>'}
        </section>

        <div class="tform-foot">
          <div class="tchecks">${checksHTML(todo)}</div>
          <a class="btn btn-ghost" href="${src ? `#/templates/${src.id}` : '#/templates'}" style="text-decoration:none">Cancel</a>
          <button class="btn btn-primary" data-tact="submit" ${c.ok ? '' : 'aria-disabled="true"'}>${f.mode === 'edit' ? 'Resubmit for approval' : 'Submit for approval'}</button>
        </div>
      </div>
      <aside class="tpage-side">${phone({ header: f.header, body: f.body, samples: f.samples, footer: f.footer, buttons: f.buttons }, S.account)}</aside>
    </div>`;
  }

  // ---------- Page entry (called from app.js renderPage) ----------
  window.TPL = {
    page(r) {
      document.querySelector('.app').classList.add('in-campaigns');
      const page = $('#page');
      if (r.name === 'campaigns') { page.innerHTML = campaignsTab(); return; }
      const id = r.a;
      if (!id) { page.innerHTML = listView(); return; }
      if (id === 'new') { if (!S.form || S.form.mode !== 'new' || S.form._route !== 'new') { S.form = newForm('new'); S.form._route = 'new'; } page.innerHTML = formView(); return; }
      const t = T(id);
      if (r.b === 'edit' || r.b === 'lang' || r.b === 'dup') {
        const key = id + '/' + r.b;
        if (!S.form || S.form._route !== key) { S.form = newForm(r.b, t); S.form._route = key; }
        page.innerHTML = formView(); return;
      }
      S.form = null;
      page.innerHTML = detailView(t);
    },
  };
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
    if (full) { const y = window.scrollY; TPL.page(route()); window.scrollTo(0, y); return; }
    const f = S.form;
    const side = $('.tpage-side'); if (side) side.innerHTML = phone({ header: f.header, body: f.body, samples: f.samples, footer: f.footer, buttons: f.buttons }, S.account);
    const c = checks(f); const sub = $('[data-tact="submit"]');
    if (sub) { if (c.ok) sub.removeAttribute('aria-disabled'); else sub.setAttribute('aria-disabled', 'true'); }
    const ch = $('.tchecks'); if (ch) ch.innerHTML = checksHTML(todoList(f, c));
  }
  const prevVars = () => S._v || '';
  document.addEventListener('input', (e) => {
    const f = S.form; const t = e.target;
    if (t.id === 'tq') { S.query = t.value; const pos = t.selectionStart; TPL.page(route()); const q = $('#tq'); q.focus(); q.setSelectionRange(pos, pos); return; }
    if (!f) return;
    if (t.id === 'tf-name') {
      const pos = t.selectionStart; const clean = t.value.toLowerCase().replace(/\s/g, '_').replace(/[^a-z0-9_]/g, '');
      const shift = t.value.length - clean.length; f.name = clean; t.value = clean; t.setSelectionRange(pos - shift, pos - shift);
    } else if (t.id === 'tf-body') {
      const before = vars(f.body).join(','); f.body = t.value; const after = vars(f.body).join(',');
      const cnt = t.parentElement.querySelector('.tcount'); if (cnt) cnt.textContent = `${f.body.length}/1024`;
      if (before !== after) { const pos = t.selectionStart; refreshForm(true); const b = $('#tf-body'); b.focus(); b.setSelectionRange(pos, pos); return; }
      const hint = $('.tvar-row span'); const c = checks(f);
      if (hint) { hint.className = c.edgeVar && f.body.trim() ? 'err' : 'hint'; hint.textContent = c.edgeVar && f.body.trim() ? 'A variable can’t be the first or last thing in the message — add words around it.' : !c.seqOk ? 'Number variables in order: {{1}}, {{2}}, {{3}}…' : 'Variables are filled per customer by the campaign. Not first or last in the message.'; }
    } else if (t.dataset.tsample) { f.samples[+t.dataset.tsample - 1] = t.value; }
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
  const closeDialog = () => { $('#overlay').innerHTML = ''; };

  // ---------- Clicks ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tact],[data-tfilter],[data-topen],[data-trowmenu],[data-tlang],[data-tcat],[data-tbtndel],[data-tuse],[data-tdup],[data-tdel],[data-tacc],[data-tcatopt],[data-tsortopt]');
    if (!t) return;
    const d = t.dataset; const r = route();
    if (d.trowmenu) { e.stopPropagation(); menu(t, rowMenu(T(d.trowmenu))); return; }
    if (d.tuse) { closePicker(); toast(`Opens the campaign builder with ${d.tuse} (next round)`); return; }
    if (d.tdup) { closePicker(); go(`templates/${d.tdup}/dup`); return; }
    if (d.tdel) {
      closePicker(); const tp = T(d.tdel); if (tp.live.length) return;
      dialog(`<div class="cm-head"><div><h2>Delete ${esc(tp.name)}?</h2><p>${esc(acc().name)} · ${tp.langs.length} language${tp.langs.length > 1 ? 's' : ''}</p></div><button class="icon-btn" aria-label="Close" data-tact="dlg-close">${I.x}</button></div>
        <div class="cm-body"><p class="rs-text">It’s deleted from Meta too, in every language. Campaigns that used it keep their history. Meta doesn’t let you reuse the name <b>${esc(tp.name)}</b> for 30 days.</p></div>
        <div class="cm-foot"><button class="btn btn-ghost" data-tact="dlg-close">Cancel</button><button class="btn btn-danger-solid" data-tact="do-del" data-id="${tp.id}">Delete template</button></div>`);
      return;
    }
    if (d.topen && !e.target.closest('button, .tip-wrap')) { go('templates/' + d.topen); return; }
    if (d.tfilter) { S.filter = d.tfilter; TPL.page(r); return; }
    if (d.tlang !== undefined) { S.lang = +d.tlang; TPL.page(r); return; }
    if (d.tcat) { if (S.form) { S.form.category = d.tcat; refreshForm(true); } return; }
    if (d.tbtndel !== undefined) { S.form.buttons.splice(+d.tbtndel, 1); refreshForm(true); return; }
    if (d.tacc) { S.account = d.tacc; S.filter = 'all'; closePicker(); TPL.page(r); toast(`Showing templates for ${acc().name}`); return; }
    if (d.tcatopt !== undefined) { S.cat = d.tcatopt; closePicker(); TPL.page(r); return; }
    if (d.tsortopt) { S.sort = d.tsortopt; closePicker(); TPL.page(r); return; }
    switch (d.tact) {
      case 'new': S.form = null; go('templates/new'); break;
      case 'sync': { const s = $('#tplSynced'); if (s) s.textContent = 'just now'; toast('Templates synced from Meta'); break; }
      case 'clear': S.query = ''; S.cat = ''; S.filter = 'all'; TPL.page(r); break;
      case 'acc-menu': e.stopPropagation(); menu(t, `<div class="picker-label">WHATSAPP ACCOUNT</div>${ACCOUNTS.map((a) => `<button class="picker-opt" data-tacc="${a.id}">${S.account === a.id ? I.check.replace('<svg', '<svg width="14" height="14" style="color:var(--primary);stroke-width:2.4"') : '<span style="width:14px"></span>'}<span class="grow">${esc(a.name)}<span class="small">${a.phone} · ${templates.filter((x) => x.account === a.id).length} templates</span></span></button>`).join('')}`, 'left acc-menu'); break;
      case 'cat-menu': e.stopPropagation(); menu(t, `<div class="picker-label">CATEGORY</div>${[['', 'Any'], ...CATEGORIES.map((c) => [c.id, c.id])].map(([v, l]) => `<button class="picker-opt" data-tcatopt="${v}"><span class="radio ${S.cat === v ? 'on' : ''}"></span><span class="grow">${l}</span></button>`).join('')}`); break;
      case 'sort-menu': e.stopPropagation(); menu(t, `<div class="picker-label">SORT BY</div>${[['updated', 'Recently updated'], ['name', 'Name A–Z'], ['used', 'Most used']].map(([v, l]) => `<button class="picker-opt" data-tsortopt="${v}"><span class="radio ${S.sort === v ? 'on' : ''}"></span><span class="grow">${l}</span></button>`).join('')}`); break;
      case 'page-menu': { e.stopPropagation(); const tp = T(r.a); menu(t, `${mi('data-tact="sync-one"', 'Sync from Meta', I.refresh)}<div class="picker-sep"></div>${mi(`data-tdel="${tp.id}"`, 'Delete', icon.trash, 'danger-opt', tp.live.length > 0, tp.live.length ? `Used by ${tp.live.length} live campaign${tp.live.length > 1 ? 's' : ''}` : '')}`); break; }
      case 'sync-one': closePicker(); toast('Synced from Meta'); break;
      case 'edit': { const tp = T(r.a); if (tp.live.length) return; go(`templates/${tp.id}/edit`); break; }
      case 'dup': go(`templates/${r.a}/dup`); break;
      case 'use': toast(`Opens the campaign builder with ${r.a} (next round)`); break;
      case 'add-var': {
        const f = S.form; const ta = $('#tf-body'); const n = (vars(f.body).slice(-1)[0] || 0) + 1;
        const pos = ta ? ta.selectionStart : f.body.length; const ins = `{{${n}}}`;
        f.body = f.body.slice(0, pos) + ins + f.body.slice(pos); refreshForm(true);
        const b = $('#tf-body'); b.focus(); b.setSelectionRange(pos + ins.length, pos + ins.length); break;
      }
      case 'add-btn': S.form.buttons.push({ type: 'quick', text: '' }); refreshForm(true); break;
      case 'file-pick': S.form.header.file = { image: 'sample-banner.jpg', video: 'sample-clip.mp4', document: 'sample-invoice.pdf' }[S.form.header.type]; refreshForm(true); break;
      case 'file-clear': S.form.header.file = ''; refreshForm(true); break;
      case 'submit': {
        const f = S.form; const c = checks(f);
        if (!c.ok) { f.touched = true; refreshForm(true); const bad = document.querySelector('.invalid, .err'); bad?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        const lang = L({ lang: f.lang, status: 'pending', header: f.header ? { type: f.header.type, text: f.header.text } : null, body: f.body, samples: f.samples, footer: f.footer, buttons: f.buttons });
        let id;
        if (f.mode === 'lang') { const tp = T(f.srcId); tp.langs.push(lang); S.lang = tp.langs.length - 1; id = tp.id; }
        else if (f.mode === 'edit') { const tp = T(f.srcId); tp.langs[0] = lang; tp.updated = 0; tp.reason = ''; S.lang = 0; id = tp.id; }
        else { id = f.name; let k = 2; while (T(id)) id = f.name + '_' + k++; templates.unshift({ id, account: S.account, name: id, category: f.category, updated: 0, langs: [lang], live: [], past: [] }); S.lang = 0; }
        S.form = null; S.lastId = id; go('templates/' + id); toast('Submitted to Meta for review');
        break;
      }
      case 'dlg-close': closeDialog(); break;
      case 'dlg-bg': if (e.target === t) closeDialog(); break;
      case 'do-del': { const i = templates.findIndex((x) => x.id === t.dataset.id); const gone = templates.splice(i, 1)[0]; closeDialog(); if (route().name === 'templates' && !route().a) TPL.page(route()); else go('templates'); toast(`${gone.name} deleted`, { label: 'Undo', run: () => { templates.splice(i, 0, gone); TPL.page(route()); toast(`${gone.name} restored`); } }); break; }
    }
  });
  document.addEventListener('keydown', (e) => {
    const n = route().name; if (!['templates', 'campaigns'].includes(n)) return;
    if (e.key === 'Escape') {
      if (document.querySelector('.picker')) closePicker();
      else if ($('#overlay').innerHTML) closeDialog();
    }
  });
})();
