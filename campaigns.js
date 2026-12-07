/* Campaigns — redesign prototype.
   Loaded after templates.js; reuses its kit (TPL.kit) and app.js helpers ($, esc, I, go, route, toast, closePicker).
   Routes:
     #/campaigns              Campaigns list
     #/campaigns/new          Create campaign (side sheet over the list)
     #/campaigns/:id          Campaign page (segment campaign: Overview · Analytics — API campaign: Overview · Usecases · Test · Analytics)
     #/campaigns/:id/edit     Edit a draft / scheduled campaign (side sheet over its page)
*/
(function () {
  const K = TPL.kit;
  const { icon } = K;
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  // ---------- Data ----------
  const SEGMENTS = [
    { id: 'spring', name: 'Spring buyers', count: 1240 },
    { id: 'cart', name: 'Abandoned carts (7 days)', count: 318 },
    { id: 'vip', name: 'VIP customers', count: 86 },
    { id: 'all', name: 'All opted-in contacts', count: 5420 },
  ];
  const VSRC = [['contact', 'Contact field'], ['static', 'Static text'], ['custom', 'Custom data']];
  const FIELDS = ['Name', 'Phone number', 'Email', 'Company', 'Country', 'City'];
  const REPLIES = ['Agent default', 'Order support flow', 'Sales hand-off'];
  const PRICE = { Marketing: 0.0107, Utility: 0.0085, Authentication: 0.0068 };
  const STATUS = {
    // Staging's statuses; Running (audience sending) and Active (webhook on) both show as Active. [label, pill tone, filter key]
    draft: ['Draft', 'draft', 'draft'], scheduled: ['Scheduled', 'sched', 'scheduled'], sending: ['Active', 'info', 'active'],
    active: ['Active', 'info', 'active'], paused: ['Paused', 'action', 'paused'], completed: ['Completed', 'ok', 'completed'],
    failed: ['Failed', 'cant', 'failed'], cancelled: ['Cancelled', 'neutral', 'cancelled'],
  };
  const FAIL_INFO = {
    notwa: { label: 'Not on WhatsApp', why: 'The number doesn’t have a WhatsApp account.', retry: false },
    optout: { label: 'Opted out', why: 'They asked not to get marketing messages.', retry: false },
    limit: { label: 'Sending limit reached', why: 'The number hit its daily limit. Safe to send again.', retry: true },
    expired: { label: 'Couldn’t deliver in time', why: 'Phone was off or offline for 30 days. Safe to send again.', retry: true },
  };
  const C = { form: null, tab: {}, range: {}, metric: {}, query: '', status: '', type: '', sort: 'newest', preview: true, flash: null, listScroll: null, keyShown: null };
  const campaigns = [
    { id: 'holiday_orders', name: 'Holiday orders', type: 'segment', account: 'test', template: 'order_shipped', vars: ['First name', 'Last order ID', 'Delivery date'], segment: 'spring', reply: REPLIES[1], status: 'completed', created: 1, when: '12 Dec, 10:00',
      stats: { recipients: 1240, delivered: 1196, read: 902, replied: 143, failed: 44 }, failures: { notwa: 31, optout: 9, limit: 4 } },
    { id: 'winback_dec', name: 'December win-back', type: 'segment', account: 'test', template: 'jaspers_market_plain_text_v1', vars: ['First name'], segment: 'cart', reply: REPLIES[2], status: 'scheduled', created: 2, when: 'Mon 15 Dec, 9:00' },
    { id: 'diwali_offer', name: 'Diwali offer', type: 'segment', account: 'test', template: 'jaspers_market_image_cta_v1', vars: ['Coupon code'], segment: 'all', reply: REPLIES[0], status: 'completed', created: 0, when: 'Today, 11:30',
      stats: { recipients: 5420, delivered: 5213, read: 3902, replied: 412, failed: 207 }, failures: { notwa: 118, limit: 61, expired: 28 } },
    { id: 'order_updates', name: 'Order updates', type: 'api', account: 'test', template: 'order_shipped', status: 'active', created: 21, reply: REPLIES[1],
      api: { today: 312, week: 2140, last: '4 min ago', spark: [210, 260, 300, 280, 340, 438, 312], keys: [{ name: 'Shopify production', prefix: 'tars_sk_8fK2', used: '4 min ago' }, { name: 'Warehouse sync', prefix: 'tars_sk_Wh41', used: '2h ago' }, { name: 'Staging tests', prefix: 'tars_sk_Tst9', used: '5d ago' }] },
      stats: { recipients: 2140, delivered: 2097, read: 1733, replied: 257, failed: 26 }, failures: { notwa: 19, expired: 7 } },
    { id: 'support_router', name: 'Billing reminders', type: 'api', account: 'test', status: 'active', created: 30, reply: REPLIES[0],
      usecases: [{ name: 'payment_due', template: 'gid_2', on: true, used: true }, { name: 'bill_limit', template: 'hs_test_360d', on: true, used: true }, { name: 'card_expiring', template: 'jaspers_market_order_confirmation_v1', on: false, used: false }],
      api: { today: 48, week: 391, last: '22 min ago', spark: [40, 61, 55, 70, 58, 59, 48], keys: [{ name: 'Billing service', prefix: 'tars_sk_Q71m', used: '22 min ago' }] },
      stats: { recipients: 391, delivered: 380, read: 301, replied: 22, failed: 11 }, failures: { notwa: 6, limit: 5 } },
    { id: 'checkout_alerts', name: 'Checkout alerts', type: 'api', account: 'test', template: 'jaspers_market_order_confirmation_v1', status: 'paused', created: 45, reply: REPLIES[0],
      api: { today: 0, week: 0, last: '6d ago', spark: [0, 0, 0, 0, 0, 0, 0], keys: [] }, stats: { recipients: 880, delivered: 861, read: 650, replied: 31, failed: 19 }, failures: { notwa: 10, limit: 6, expired: 3 } },
    { id: 'spring_launch', name: 'Spring launch', type: 'segment', account: 'test', template: 'jaspers_market_image_cta_v1', vars: ['Coupon code'], segment: 'vip', reply: REPLIES[0], status: 'draft', created: 13 },
    { id: 'e2e_send_3', name: 'E2E send 3', type: 'segment', account: 'test', template: 'hs_test_360d', vars: ['First name'], segment: 'vip', reply: REPLIES[0], status: 'completed', created: 14, when: '20 Nov, 20:33',
      stats: { recipients: 2, delivered: 1, read: 1, replied: 0, failed: 1 }, failures: { limit: 1 } },
    { id: 'otp_delivery', name: 'Delivery OTP', type: 'api', account: 'india', template: 'delivery_otp', status: 'active', created: 7, reply: REPLIES[0],
      api: { today: 902, week: 6020, last: '1 min ago', spark: [800, 860, 870, 910, 840, 840, 902], keys: [{ name: 'Courier app', prefix: 'tars_sk_Zp03', used: '1 min ago' }] }, stats: { recipients: 6020, delivered: 5990, read: 5100, replied: 4, failed: 30 }, failures: { notwa: 16, limit: 9, expired: 5 } },
    { id: 'black_friday', name: 'Black Friday early access', type: 'segment', account: 'test', template: 'jaspers_market_image_cta_v1', vars: ['Coupon code'], segment: 'all', reply: REPLIES[0], status: 'completed', created: 16, when: '21 Nov, 9:00', stats: { recipients: 5420, delivered: 5149, read: 3848, replied: 433, failed: 163 }, failures: { notwa: 90, limit: 49, expired: 24 } },
    { id: 'cart_nudge_nov', name: 'November cart reminder', type: 'segment', account: 'test', template: 'jaspers_market_plain_text_v1', vars: ['First name'], segment: 'cart', reply: REPLIES[0], status: 'completed', created: 24, when: '13 Nov, 18:00', stats: { recipients: 318, delivered: 308, read: 260, replied: 44, failed: 6 }, failures: { notwa: 3, limit: 2, expired: 1 } },
    { id: 'vip_preview', name: 'VIP new-arrivals preview', type: 'segment', account: 'test', template: 'jaspers_market_image_cta_v1', vars: ['Coupon code'], segment: 'vip', reply: REPLIES[0], status: 'completed', created: 9, when: '28 Nov, 12:00', stats: { recipients: 86, delivered: 85, read: 77, replied: 26, failed: 0 }, failures: { limit: 0 } },
    { id: 'feedback_survey', name: 'Post-purchase feedback', type: 'segment', account: 'test', template: 'gid_2', vars: ['First name'], segment: 'spring', reply: REPLIES[0], status: 'completed', created: 35, when: '2 Nov, 16:30', stats: { recipients: 1240, delivered: 1190, read: 793, replied: 136, failed: 25 }, failures: { notwa: 14, limit: 8, expired: 3 } },
    { id: 'new_year_teaser', name: 'New Year sale teaser', type: 'segment', account: 'test', template: 'jaspers_market_image_cta_v1', vars: ['Coupon code'], segment: 'all', reply: REPLIES[0], status: 'scheduled', created: 6, when: 'Wed 31 Dec, 10:00' },
    { id: 'xmas_gift_guide', name: 'Christmas gift guide', type: 'segment', account: 'test', template: 'jaspers_market_image_cta_v1', vars: ['Coupon code'], segment: 'spring', reply: REPLIES[0], status: 'completed', created: 4, when: '1 Dec, 11:00', stats: { recipients: 1240, delivered: 1210, read: 860, replied: 97, failed: 30 }, failures: { notwa: 16, limit: 9, expired: 5 } },
    { id: 'loyalty_points', name: 'Loyalty points expiring', type: 'segment', account: 'test', template: 'jaspers_market_plain_text_v1', vars: ['First name'], segment: 'vip', reply: REPLIES[0], status: 'draft', created: 31 },
    { id: 'restock_alert', name: 'Back in stock: winter boots', type: 'segment', account: 'test', template: 'gid_2', vars: ['First name'], segment: 'cart', reply: REPLIES[0], status: 'completed', created: 3, when: '3 Dec, 17:00', stats: { recipients: 318, delivered: 312, read: 270, replied: 41, failed: 6 }, failures: { notwa: 3, limit: 2, expired: 1 } },
    { id: 'flash_restock', name: 'Flash restock alert', type: 'segment', account: 'test', template: 'welcome_offer', vars: ['Name', 'Coupon code'], segment: 'spring', reply: REPLIES[0], status: 'failed', created: 8, when: '29 Nov, 10:00', failReason: 'Meta paused the template mid-send', stats: { recipients: 1240, delivered: 96, read: 41, replied: 3, failed: 1144 }, failures: { limit: 1144 } },
    { id: 'weekend_flash', name: 'Weekend flash sale', type: 'segment', account: 'test', template: 'jaspers_market_image_cta_v1', vars: ['Coupon code'], segment: 'all', reply: REPLIES[0], status: 'cancelled', created: 19, when: '16 Nov, 8:00', stats: { recipients: 1830, delivered: 1772, read: 1105, replied: 64, failed: 58 }, failures: { notwa: 41, limit: 17 } },
    { id: 'oct_newsletter', name: 'October newsletter', type: 'segment', account: 'test', template: 'jaspers_market_plain_text_v1', vars: ['First name'], segment: 'all', reply: REPLIES[0], status: 'completed', created: 52, when: '15 Oct, 10:00', stats: { recipients: 5420, delivered: 5094, read: 3143, replied: 216, failed: 108 }, failures: { notwa: 59, limit: 32, expired: 17 } },
    { id: 'referral_push', name: 'Refer a friend', type: 'segment', account: 'test', template: 'jaspers_market_image_cta_v1', vars: ['Coupon code'], segment: 'spring', reply: REPLIES[0], status: 'completed', created: 40, when: '28 Oct, 14:00', stats: { recipients: 1240, delivered: 1215, read: 930, replied: 111, failed: 12 }, failures: { notwa: 7, limit: 4, expired: 1 } },
    { id: 'appointment_rem', name: 'Store pickup reminder', type: 'segment', account: 'test', template: 'order_shipped', vars: ['First name'], segment: 'vip', reply: REPLIES[0], status: 'completed', created: 11, when: '26 Nov, 9:30', stats: { recipients: 86, delivered: 86, read: 81, replied: 34, failed: 0 }, failures: { limit: 0 } },
    { id: 'refund_updates', name: 'Refund status', type: 'api', account: 'test', template: 'order_update_v2', status: 'active', created: 28, reply: REPLIES[0],
      api: { today: 64, week: 480, last: '12 min ago', spark: [60, 72, 58, 80, 77, 69, 64], keys: [{ name: 'Production', prefix: 'tars_sk_refu', used: '12 min ago' }] }, stats: { recipients: 1420, delivered: 1391, read: 1192, replied: 99, failed: 18 }, failures: { notwa: 10, limit: 5, expired: 3 } },
    { id: 'delivery_eta', name: 'Delivery ETA updates', type: 'api', account: 'test', template: 'order_shipped', status: 'active', created: 60, reply: REPLIES[0],
      api: { today: 655, week: 4395, last: 'just now', spark: [520, 610, 580, 640, 700, 690, 655], keys: [{ name: 'Production', prefix: 'tars_sk_deli', used: 'just now' }] }, stats: { recipients: 4380, delivered: 4336, read: 3854, replied: 219, failed: 44 }, failures: { notwa: 24, limit: 13, expired: 7 } },
    { id: 'account_alerts', name: 'Account alerts', type: 'api', account: 'test', status: 'active', created: 33, reply: REPLIES[0],
      usecases: [{ name: 'password_changed', template: 'hs_test_360d', on: true, used: true }, { name: 'new_login', template: 'gid_2', on: true, used: true }],
      api: { today: 10, week: 79, last: '2h ago', spark: [12, 9, 15, 11, 8, 14, 10], keys: [{ name: 'Production', prefix: 'tars_sk_acco', used: '2h ago' }] }, stats: { recipients: 79, delivered: 76, read: 71, replied: 1, failed: 2 }, failures: { limit: 2 } },
    { id: 'subscription_renew', name: 'Subscription renewals', type: 'api', account: 'test', status: 'paused', created: 70, reply: REPLIES[0],
      usecases: [{ name: 'renew_7d', template: 'gid_2', on: true, used: true }, { name: 'renew_1d', template: 'jaspers_market_plain_text_v1', on: true, used: true }, { name: 'renew_failed', template: 'hs_test_360d', on: false, used: false }, { name: 'renewed', template: 'order_update_v2', on: true, used: true }],
      api: { today: 0, week: 0, last: '9d ago', spark: [0, 0, 0, 0, 0, 0, 0], keys: [] }, stats: { recipients: 640, delivered: 614, read: 512, replied: 38, failed: 31 }, failures: { notwa: 17, limit: 9, expired: 5 } },
    { id: 'old_shipping', name: 'Legacy shipping hook', type: 'api', account: 'test', template: 'order_shipped', status: 'cancelled', created: 95, reply: REPLIES[0],
      api: { today: 0, week: 0, last: '1 mo ago', spark: [0, 0, 0, 0, 0, 0, 0], keys: [] }, stats: { recipients: 3100, delivered: 3007, read: 2480, replied: 155, failed: 52 }, failures: { notwa: 29, limit: 16, expired: 7 } },
  ];
  // Campaigns made in this tab survive a refresh (prototype only).
  const STORE = 'wa-created-campaigns';
  const loadCreated = () => { try { return JSON.parse(sessionStorage.getItem(STORE)) || []; } catch (e) { return []; } };
  loadCreated().reverse().forEach((c) => { if (!campaigns.some((x) => x.id === c.id)) campaigns.unshift(c); });
  const persist = (c) => { try { const all = loadCreated().filter((x) => x.id !== c.id); all.unshift(c); sessionStorage.setItem(STORE, JSON.stringify(all)); } catch (e) { /* storage full or blocked */ } };
  const typeTag = (c) => (c.type === 'api' ? (c.usecases ? 'Usecase webhook' : 'Webhook') : 'Audience');
  const CM = (id) => campaigns.find((c) => c.id === id);
  const seg = (id) => SEGMENTS.find((s) => s.id === id);
  const tplOf = (c) => K.T(c.template);
  const accOf = (c) => K.ACCOUNTS.find((a) => a.id === c.account);
  const failedTotal = (c) => (c.stats ? c.stats.failed : 0);
  const retryable = (c) => Object.entries(c.failures || {}).filter(([k]) => FAIL_INFO[k].retry).reduce((n, [, v]) => n + v, 0);
  const pill = (st) => `<span class="pill ${STATUS[st][1]}">${STATUS[st][0]}</span>`;

  // ---------- small shared bits ----------
  const ICON = {
    users: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    code: '<svg viewBox="0 0 24 24"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/></svg>',
    key: '<svg viewBox="0 0 24 24"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M7 4h3v16H7zM14 4h3v16h-3z"/></svg>',
    resend: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    flask: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3"/><path d="M7 15h10"/></svg>',
  };
  const cdd = (id, value, opts, { placeholder = 'Choose…', disabled = false, invalid = false, label = '' } = {}) => {
    const cur = opts.find((o) => o[0] === value);
    return `<button type="button" class="select dd ${invalid ? 'invalid' : ''} ${cur ? '' : 'ph'}" data-cdd="${id}" data-value="${esc(value || '')}" aria-haspopup="listbox" aria-expanded="false" ${label ? `aria-label="${esc(label)}"` : ''} ${disabled ? 'disabled' : ''}>${esc(cur ? cur[1] : placeholder)}</button>`;
  };
  const kv = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;
  const tabs = (c, list, cur) => `<div class="ctabs" role="tablist">${list.map(([k, l, n]) => `<button class="ctab ${k === cur ? 'on' : ''}" role="tab" aria-selected="${k === cur}" data-ctab="${k}">${l}${n != null ? `<span class="ctab-n">${n}</span>` : ''}</button>`).join('')}</div>`;
  const back = `<a class="icon-btn tback" href="#/campaigns" aria-label="Back to campaigns">${icon.back}</a>`;
  const failOrder = (c) => Object.entries(c.failures || {}).sort((a, b) => (FAIL_INFO[a[0]].retry - FAIL_INFO[b[0]].retry) || b[1] - a[1]);
  const failReasons = (c) => failOrder(c).map(([k, n]) => `<div class="cfail-row"><div><b><i class="cs-dot ${FAIL_INFO[k].retry ? 'retry' : 'gone'}"></i>${FAIL_INFO[k].label}${FAIL_INFO[k].retry ? '<span class="cretry">Can re-send</span>' : ''}</b><span>${FAIL_INFO[k].why}</span></div><span class="cfail-n">${fmt(n)}<small>${pct(n, failedTotal(c))}%</small></span></div>`).join('');

  // ---------- List ----------
  function listView() {
    const q = C.query.trim().toLowerCase();
    const inAcc = campaigns.filter((c) => c.account === K.S.account);
    const needs = (c) => c.status === 'failed' || c.status === 'paused';
    const attention = inAcc.filter(needs).length;
    const rows = inAcc
      .filter((c) => !q || (c.name + ' ' + (c.template || '')).toLowerCase().includes(q))
      .filter((c) => !C.type || c.type === C.type)
      .filter((c) => !C.status || (C.status === 'attention' ? needs(c) : STATUS[c.status][2] === C.status))
      .sort(C.sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : C.sort === 'sent' ? (a, b) => ((b.stats || {}).recipients || 0) - ((a.stats || {}).recipients || 0) : (a, b) => a.created - b.created);
    const nF = (C.status && C.status !== 'attention' ? 1 : 0) + (C.type ? 1 : 0);
    return `${K.tabsHead('campaigns')}
      <div class="toolbar">
        <div class="tools">
          ${attention ? `<button class="attn-chip ${C.status === 'attention' ? 'on' : ''}" data-cact="${C.status === 'attention' ? 'show-all' : 'show-attn'}" aria-pressed="${C.status === 'attention'}">${I.warn}${attention} need attention${C.status === 'attention' ? I.x : ''}</button>` : ''}
        </div>
        <div class="tools">
          <label class="search">${I.search}<input id="cq" type="search" placeholder="Search campaigns" value="${esc(C.query)}" aria-label="Search campaigns"></label>
          ${C.query || nF ? '<button class="link-btn" data-cact="clear" style="padding:0 4px">Clear</button>' : ''}
          <button class="drop ${nF ? 'active' : ''}" data-cmenu="filter" aria-haspopup="true">${I.filter}${nF ? `Filter · ${nF}` : 'Filter'}</button>
          <button class="drop ${C.sort !== 'newest' ? 'active' : ''}" data-cmenu="sort" aria-haspopup="true">${I.sort}Sort by</button>
        </div>
      </div>
      <div class="table-wrap"><div class="ttable ctable">
        <div class="trow crow thead"><span>Campaign</span><span>Status</span><span class="num">Sent</span><span class="num">Delivered</span><span class="num">Read</span><span class="num">Replied</span><span class="num">Failed</span><span></span></div>
        <div class="tscroll">
          ${rows.length ? rows.map(rowHTML).join('') : `<div class="tempty">${inAcc.length ? 'No campaigns match. <button class="link-btn" data-cact="clear">Clear filters</button>' : `No campaigns on ${esc(K.acc().name)} yet. <button class="link-btn" data-cact="new">Create campaign</button>`}</div>`}
        </div>
        <div class="table-foot">
          <div class="tf-left"><span>Showing ${rows.length ? 1 : 0}–${rows.length} of ${rows.length}</span><span>Rows per page</span><select class="rpp" aria-label="Rows per page"><option>10</option><option>25</option><option selected>50</option></select></div>
          <div class="pager"><button class="pg" aria-label="Previous page" disabled>${I.chevL}</button><button class="pg on" aria-current="page">1</button><button class="pg" aria-label="Next page" disabled>${I.chevR2}</button></div>
        </div>
      </div></div>`;
  }
  function metric(c, k) {
    if (!c.stats) return '<span class="muted">—</span>';
    if (k === 'recipients') return fmt(c.stats.recipients);
    return `<span class="tip-wrap" tabindex="0" aria-label="${pct(c.stats[k], c.stats.recipients)}%, ${fmt(c.stats[k])} ${k}"><b class="${k === 'failed' && pct(c.stats[k], c.stats.recipients) >= 2 ? 'mfail' : ''}">${pct(c.stats[k], c.stats.recipients)}%</b><span class="tip tip-sm" role="tooltip">${fmt(c.stats[k])} ${k}</span></span>`;
  }
  function rowHTML(c) {
    const sub = c.status === 'scheduled' ? `Sends ${c.when}` : c.status === 'draft' ? 'Not sent yet' : c.status === 'sending' ? `${c.progress}% sent` : c.status === 'cancelled' ? `Stopped ${c.when || ''}`.trim() : c.status === 'failed' ? (c.failReason || 'Couldn’t send') : c.status === 'paused' ? (c.type === 'api' ? `Last call ${c.api.last}` : 'Paused by you') : c.type === 'api' ? `Last call ${c.api.last}` : `Sent ${c.when}`;
    return `<div class="trow crow tbody ${C.flash === c.id ? 'flash' : ''}" data-copen="${c.id}" tabindex="0" role="link" aria-label="Open ${esc(c.name)}">
      <div class="tname"><span class="ctitle"><span class="alias">${esc(c.name)}</span><span class="label-chip">${typeTag(c)}</span></span></div>
      <div class="cstat">${(() => { const txt = sub; return `<span class="tip-wrap" tabindex="0" aria-label="${STATUS[c.status][0]}: ${esc(txt)}">${pill(c.status)}<span class="tip tip-sm" role="tooltip">${esc(txt)}</span></span>`; })()}</div>
      <div class="num">${metric(c, 'recipients')}</div>
      <div class="num">${metric(c, 'delivered')}</div>
      <div class="num">${metric(c, 'read')}</div>
      <div class="num">${metric(c, 'replied')}</div>
      <div class="num">${metric(c, 'failed')}</div>
      <button class="icon-btn" aria-label="More actions for ${esc(c.name)}" aria-haspopup="menu" data-cmenu="row" data-cid="${c.id}">${I.more}</button>
    </div>`;
  }

  // ---------- Campaign page ----------
  function header(c, actions) {
    const a = accOf(c); const s = c.segment ? seg(c.segment) : null;
    const meta = c.type === 'api'
      ? `API campaign · from ${esc(a.name)} (${a.phone}) · created ${K.ago(c.created).toLowerCase()}`
      : `${c.status === 'scheduled' ? `Sends ${c.when}` : c.status === 'draft' ? 'Draft' : c.status === 'sending' ? `Started ${c.when}` : `Sent ${c.when}`} · ${esc(s.name)} (${fmt(s.count)}) · from ${esc(a.name)}`;
    const t = tplOf(c) || (c.usecases ? K.T(c.usecases[0].template) : null);
    const credits = c.stats && t ? c.stats.recipients * (PRICE[t.category] || 0) : 0;
    const usage = c.stats ? `${fmt(c.stats.recipients)} sent • ${fmt(c.stats.delivered)} delivered • ${fmt(c.stats.failed)} failed • ${credits < 1 ? credits.toFixed(4) : credits.toFixed(2)} credits used` : '';
    return `<div class="thead-row">
        ${back}
        <div class="thead-text"><div class="title-line"><h1>${esc(c.name)}</h1><span class="label-chip">${typeTag(c)}</span>${pill(c.status)}</div><p>${usage || meta}</p></div>
        <div class="thead-actions">${actions}<button class="icon-btn" aria-label="More actions" aria-haspopup="menu" data-cmenu="page" data-cid="${c.id}">${I.more}</button></div>
      </div>`;
  }
  const previewFor = (c, tplId) => { const t = K.T(tplId || c.template); return t ? K.phone(t.langs[0], c.account) : K.phone({ header: null, body: '', samples: [], footer: '', buttons: [] }, c.account); };

  function segmentPage(c) {
    const sent = ['completed', 'sending', 'failed', 'cancelled'].includes(c.status) || (c.status === 'paused' && !!c.stats);
    const tab = C.tab[c.id] || 'setup';
    const r = retryable(c);
    const pause = `<button class="btn btn-secondary btn-sm" data-cact="pause">${ICON.pause}Pause</button>`;
    const clone = `<button class="btn btn-secondary btn-sm" data-cact="dup">${icon.copy}Duplicate</button>`;
    const actions = c.status === 'paused' ? `${sent ? clone : ''}<button class="btn btn-primary btn-sm" data-cact="resume">${ICON.play}Resume</button>`
      : sent ? `${c.status === 'sending' ? pause : ''}${clone}${r && c.status === 'completed' ? `<button class="btn btn-primary btn-sm" data-cact="resend">${ICON.resend}Re-send to failed (${fmt(r)})</button>` : ''}`
      : c.status === 'scheduled' ? `${pause}<button class="btn btn-secondary btn-sm" data-cact="edit">${icon.edit}Edit</button><button class="btn btn-primary btn-sm" data-cact="send-now">${icon.send}Send now</button>`
      : c.status === 'draft' ? `<button class="btn btn-primary btn-sm" data-cact="edit">${icon.edit}Continue setup</button>` : '';
    return `<div class="tpage-wrap">
      <div class="tpage-top">${header(c, actions)}${sent ? tabs(c, [['setup', 'Overview'], ['results', 'Analytics']], tab) : ''}</div>
      <div class="tpage"><div class="tpage-main">${tab === 'results' && sent ? resultsTab(c) : setupTab(c)}</div>
      <aside class="tpage-side">${previewFor(c)}</aside></div>
    </div>`;
  }
  function statsCard(c, first) {
    const s = c.stats;
    const rate = (l, v, dot) => { const p = pct(v, s.recipients); return `<div class="cstat-cell"><span class="cs-l"><i class="cs-dot ${dot}"></i>${l}</span><b>${p}%</b><small>${fmt(v)} people</small></div>`; };
    return `<section class="tcard cstats">
      <div class="cstat-cell cs-first"><span class="cs-l">${first[0]}</span><b>${fmt(first[1])}</b><small>${first[2]}</small></div>
      ${rate('Delivered', s.delivered, 'd1')}
      ${rate('Read', s.read, 'd2')}
      ${rate('Replied', s.replied, 'd3')}
      <div class="cstat-cell ${s.failed ? 'bad' : ''}"><span class="cs-l"><i class="cs-dot fail"></i>Failed</span><b>${fmt(s.failed)}</b><small>${s.failed ? (pct(s.failed, s.recipients) < 1 ? '<1' : pct(s.failed, s.recipients)) + '% of sent' : 'None'}</small></div>
    </section>`;
  }
  function funnel(c) {
    const s = c.stats;
    const rows = [['Sent', s.recipients, 'd0'], ['Delivered', s.delivered, 'd1', 'not delivered'], ['Read', s.read, 'd2', 'didn’t open'], ['Replied', s.replied, 'd3', 'didn’t reply']];
    return `<section class="tcard"><div class="tcard-head"><div><h3>Delivery funnel</h3><p class="tcard-sub">Share of everyone it was sent to</p></div></div>
      <div class="cfunnel">${rows.map(([l, v, cls, lost], i) => {
        const p = pct(v, s.recipients); const prev = i ? rows[i - 1][1] : 0; const drop = i && prev ? 100 - pct(v, prev) : 0;
        return `${i && c.status !== 'sending' ? `<div class="cf-drop"><span>↓ ${drop}% ${lost}</span><small>${fmt(prev - v)}</small></div>` : ''}
        <div class="cf-row tip-wrap" tabindex="0"><span class="cf-l">${l}</span><div class="cf-track"><i class="${cls}" style="width:${Math.max(p, v ? 1.5 : 0)}%"></i></div><b>${p}%</b><small>${fmt(v)}</small><span class="tip tip-sm" role="tooltip">${fmt(v)} ${l.toLowerCase()} · ${p}% of sent</span></div>`;
      }).join('')}</div>
      ${s.recipients < 20 ? '<p class="chint">Small send — percentages say more about the sample than the campaign.</p>' : ''}
    </section>`;
  }
  function failCard(c) {
    const f = failedTotal(c); if (!f) return '';
    const r = retryable(c);
    return `<section class="tcard"><div class="tcard-head"><div><h3>${fmt(f)} didn’t get it</h3><p class="tcard-sub">${r ? `${fmt(r)} can be sent again. The rest can’t be reached on WhatsApp.` : 'None of these can be reached by sending again.'}</p></div>
      </div>
      <div class="cfail">${failReasons(c)}</div></section>`;
  }
  const PEOPLE = [['Aarti Sharma', '+91 98201 44120', 'read', '2h ago', '2h ago'], ['Rahul Mehta', '+91 99300 21877', 'replied', '2h ago', '1h ago'], ['Alice Chen', '+1 555 010 0011', 'failed', '', '', 'notwa'], ['Sara Khan', '+91 98455 30021', 'delivered', '3h ago', ''], ['John Lee', '+1 555 019 8811', 'read', '3h ago', '40m ago'], ['Priya Nair', '+91 90040 77812', 'failed', '', '', 'optout']];
  function recipients(c) {
    const st = { read: ['Read', 'ok'], replied: ['Replied', 'done'], delivered: ['Delivered', 'info'], failed: ['Failed', 'cant'] };
    const api = c.type === 'api'; const open = (C.recOpen || {})[c.id];
    const tp = tplOf(c) || (c.usecases ? K.T(c.usecases[0].template) : null); const price = PRICE[(tp || {}).category] || 0.0085;
    const ok = { read: c.stats.read, replied: c.stats.replied, delivered: c.stats.delivered, failed: c.stats.failed };
    const list = PEOPLE.filter((x) => ok[x[2]] > 0).slice(0, Math.min(6, c.stats.recipients));
    const rid = (i) => `${api ? 'req' : 'msg'}_${(c.id + 'X7JAQKTY3M55BJWE').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)}${i}${'K4P9'.slice(i % 4)}`;
    const rows = list.map(([n, p, s2, d, r, why], i) => {
      const on = open === i; const failed = s2 === 'failed';
      return `<div class="rt-row ${on ? 'open' : ''}" data-crec="${i}" tabindex="0" role="button" aria-expanded="${on}">
          <div class="rt-c"><b>${n}</b><small>${p}</small></div>
          <div><span class="pill ${st[s2][1]}">${st[s2][0]}</span></div>
          <div class="muted">${failed ? '—' : d}</div>
          <div class="muted">${r || '—'}</div>
          <span class="rt-chev">${I.chevR2}</span>
        </div>
        <div class="rt-detail ${on ? 'open' : ''}"><div class="rt-inner"><dl>
          <dt>${api ? 'Request ID' : 'Message ID'}</dt><dd><code>${rid(i)}</code><button class="icon-btn" data-cact="copy" data-copy="${rid(i)}" aria-label="Copy ID">${icon.copy}</button></dd>
          <dt>Credits</dt><dd>${failed ? '0 · failed messages aren’t charged' : price}</dd>
          ${failed ? `<dt>Failed</dt><dd class="cfail">${FAIL_INFO[why].label} — ${FAIL_INFO[why].why}</dd>` : ''}
        </dl></div></div>`;
    }).join('');
    return `<section class="tcard"><div class="tcard-head"><div><h3>Recipients</h3><p class="tcard-sub">${fmt(c.stats.recipients)} people · click a row for details</p></div>
        <div class="crec-tools"><button class="btn btn-secondary btn-sm" data-cact="export">${ICON.down}Export CSV</button><label class="search">${I.search}<input type="search" placeholder="Search name or number" aria-label="Search recipients"></label></div></div>
      ${list.length ? `<div class="rt"><div class="rt-row rt-head"><span>Contact</span><span>Status</span><span>${api ? 'Called' : 'Sent'}</span><span>Read</span><span></span></div>${rows}</div>` : '<p class="chint">People show up here as messages go out.</p>'}
      ${c.stats.recipients > 6 ? `<p class="chint">Showing 6 of ${fmt(c.stats.recipients)} · <button class="link-btn" data-cact="export">Export all</button></p>` : ''}
    </section>`;
  }
  // ---- Results charts ----
  function engagement(c) {
    // Running totals as % of everyone it was sent to. Prototype: curve shapes are sample data (burst + tail) scaled to this campaign's real totals.
    const s = c.stats; const sending = c.status === 'sending';
    const rg = C.range[c.id] || '24h'; const E = sending ? 6 : 672;
    const H = { '24h': 24, '7d': 168, '28d': 672 }[rg]; const B = { '24h': 1, '7d': 6, '28d': 24 }[rg];
    const sentTot = sending ? Math.round(s.recipients * c.progress / 100) : s.recipients;
    const S = [['sent', 'Sent', sentTot, [0.4, 3, 0.9]], ['delivered', 'Delivered', s.delivered, [1.5, 60, 0.85]], ['read', 'Read', s.read, [2.5, 90, 0.7]], ['replied', 'Replied', s.replied, [4, 120, 0.6]]];
    const fn = S.map(([k, l, tot, [k1, k2, w]]) => { const g = (h) => w * (1 - Math.exp(-h / k1)) + (1 - w) * (1 - Math.exp(-h / k2)); return [k, l, tot, (h) => Math.round((tot * g(Math.min(h, E))) / g(E))]; });
    const val = (k, h) => { const v = fn.find((f) => f[0] === k)[3](h); return k === 'sent' ? v : Math.min(v, val(k === 'delivered' ? 'sent' : k === 'read' ? 'delivered' : 'read', h)); };
    const end = Math.min(H, E);
    const W = 600, Ht = 190; const x = (h) => (h / H) * W; const y = (v) => Ht - (v / s.recipients) * Ht;
    const hs = [...new Set([...Array.from({ length: Math.floor(end / B) + 1 }, (_, i) => i * B), ...Array.from({ length: Math.min(end, 24) * 4 + 1 }, (_, i) => i / 4), end])].filter((h) => h <= end).sort((a, b) => a - b);
    const path = (k) => hs.map((h, i) => `${i ? 'L' : 'M'}${x(h).toFixed(1)},${y(val(k, h)).toFixed(1)}`).join(' ');
    const lines = fn.map(([k]) => `<path d="${path(k)}" class="lc4 lc4-${k}" vector-effect="non-scaling-stroke"/>`).join('');
    const area = `${path('sent')} L${x(end).toFixed(1)},${Ht} L0,${Ht} Z`;
    const tickHs = rg === '24h' ? [0, 6, 12, 18, 24] : rg === '7d' ? [0, 24, 48, 72, 96, 120, 144, 168] : [0, 168, 336, 504, 672];
    const tl = (h) => (!h ? 'Start' : H <= 24 ? `${h}h` : `Day ${h / 24}`);
    const ticks = tickHs.map((h) => `<span style="left:${(h / H) * 100}%">${tl(h)}</span>`).join('');
    const yt = [0, 0.25, 0.5, 0.75, 1].map((f) => `<span style="top:${(1 - f) * 100}%">${f * 100}%</span>`).join('');
    const by = (h) => (!h ? 'At start' : H <= 24 ? `By ${h}h` : h % 24 ? `By day ${Math.floor(h / 24) + 1}, ${h % 24}h` : `By day ${h / 24}`);
    const hp = Array.from({ length: Math.floor(end / B) + 1 }, (_, i) => i * B);
    const hits = hp.map((h) => `<div class="lc-hit tip-wrap" tabindex="0" style="left:${(x(h) / W) * 100}%;width:${(B / H) * 100}%"><i class="lc-guide"></i>${fn.map(([k]) => `<i class="lc-dot lc4d-${k}" style="top:${(y(val(k, h)) / Ht) * 100}%"></i>`).join('')}<span class="tip ch-tip" role="tooltip"><b>${by(h)}</b>${fn.map(([k, l]) => `<span class="lc4-tr"><i class="lc4-key lc4k-${k}"></i><span>${l}</span><b>${pct(val(k, h), s.recipients)}%</b><small>${fmt(val(k, h))}</small></span>`).join('')}</span></div>`).join('');
    const picker = `<div class="seg-pick small ch-range" role="radiogroup" aria-label="Time range">${['24h', '7d', '28d'].map((k) => `<button type="button" class="${rg === k ? 'on' : ''}" role="radio" aria-checked="${rg === k}" data-crange="${k}">${k}</button>`).join('')}</div>`;
    const sub = `Running total, % of recipients${sending ? ' · started 6h ago' : ''}`;
    return `<section class="tcard lc"><div class="tcard-head"><div><h3>Engagement over time</h3><p class="tcard-sub">${sub}</p></div>${picker}</div>
      <div class="lc-wrap"><div class="lc-y">${yt}</div><div class="lc-plot">
        <svg viewBox="0 0 ${W} ${Ht}" preserveAspectRatio="none" class="lc-svg" aria-hidden="true">
          <defs><linearGradient id="lcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C4FB8" stop-opacity=".10"/><stop offset="1" stop-color="#7C4FB8" stop-opacity="0"/></linearGradient></defs>
          ${[0.25, 0.5, 0.75, 1].map((f) => `<line x1="0" x2="${W}" y1="${(Ht * (1 - f)).toFixed(1)}" y2="${(Ht * (1 - f)).toFixed(1)}" class="lc-grid"/>`).join('')}
          <path d="${area}" fill="url(#lcg)" stroke="none"/>${lines}
          <line x1="0" x2="${W}" y1="${Ht}" y2="${Ht}" class="lc-base" vector-effect="non-scaling-stroke"/></svg>
        <div class="lc-hits">${hits}</div></div></div>
      <div class="lc-x">${ticks}</div>
    </section>`;
  }
  function failDonut(c) {
    const f = failedTotal(c); if (!f) return '';
    const r = retryable(c); const R = 42, C2 = 2 * Math.PI * R; const gap = 2;
    const tone = { notwa: 'f1', optout: 'f2', limit: 'f3', expired: 'f4' };
    let off = 0;
    const segs = failOrder(c).map(([k, n]) => { const len = (n / f) * C2; const seg = `<circle r="${R}" cx="50" cy="50" class="dn-seg ${tone[k]}" data-dk="${k}" data-dn="${fmt(n)}" data-dl="${esc(FAIL_INFO[k].label)}" stroke-dasharray="${Math.max(len - gap, 1).toFixed(2)} ${C2.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"></circle>`; off += len; return seg; }).join('');
    return `<section class="tcard"><div class="tcard-head"><div><h3>${fmt(f)} didn’t get it</h3><p class="tcard-sub">${r ? (c.type === 'api' ? `Your system can retry ${fmt(r)} of them` : `${fmt(r)} can be sent again`) : 'None can be reached by sending again'}</p></div></div>
      <div class="dn"><div class="dn-chart"><svg viewBox="0 0 100 100" aria-hidden="true"><circle r="${R}" cx="50" cy="50" class="dn-track"/><g transform="rotate(-90 50 50)">${segs}</g></svg><div class="dn-mid" data-b="${pct(f, c.stats.recipients) < 1 ? '&lt;1' : pct(f, c.stats.recipients)}%" data-s="of sent"><b>${pct(f, c.stats.recipients) < 1 ? '&lt;1' : pct(f, c.stats.recipients)}%</b><span>of sent</span></div></div>
        <div class="dn-legend">${failOrder(c).map(([k, n]) => `<div class="dn-row" tabindex="0" data-dk="${k}" data-dn="${fmt(n)}" data-dl="${esc(FAIL_INFO[k].label)}" title="${esc(FAIL_INFO[k].why)}"><i class="cs-dot ${tone[k]}"></i><div><b>${FAIL_INFO[k].label}</b>${FAIL_INFO[k].retry ? `<span class="cretry">${c.type === 'api' ? 'Can retry' : 'Can re-send'}</span>` : ''}</div><span class="dn-n">${fmt(n)}<small>${pct(n, f)}%</small></span></div>`).join('')}</div></div>
    </section>`;
  }
  function resultsTab(c) {
    const s = c.stats;
    return `${statsCard(c, ['Sent', s.recipients, `Cost ${(s.recipients * (PRICE[(tplOf(c) || {}).category] || 0.0085)).toFixed(2)} credits`])}${funnel(c)}<div class="cgrid2 ${failedTotal(c) ? '' : 'one'}">${engagement(c)}${failDonut(c)}</div>${recipients(c)}`;
  }
  function setupTab(c) {
    const t = tplOf(c); const a = accOf(c); const s = c.segment ? seg(c.segment) : null;
    return `<section class="tcard"><h3>Message</h3><dl class="tkv">
        ${kv('From', `${esc(a.name)} <span class="muted">${a.phone}</span>`)}
        ${kv('Template', t ? `<a class="clink" href="#/templates/${t.id}">${esc(t.name)}</a> <span class="muted">· ${t.category}</span>` : '<span class="muted">Not chosen</span>')}
        ${kv('Language', t ? esc(t.langs[0].lang) : '<span class="muted">—</span>')}
      </dl></section>
      ${c.type === 'segment' ? `<section class="tcard"><h3>Audience &amp; replies</h3><dl class="tkv">
        ${kv('Audience', esc(s.name))}
        ${kv('Entry gambit', esc(c.reply))}
      </dl></section>
      <section class="tcard"><h3>Delivery</h3><dl class="tkv">
        ${kv(c.status === 'scheduled' ? 'Sends' : c.status === 'draft' ? 'Sends' : 'Sent', c.when ? esc(c.when) : '<span class="muted">Not scheduled</span>')}
        ${kv('Created', K.ago(c.created))}
        ${kv(c.stats ? 'Cost' : 'Estimated cost', `${(s.count * (PRICE[(t || {}).category] || 0.0085)).toFixed(2)} credits <span class="muted">· ${(PRICE[(t || {}).category] || 0.0085)} per message</span>`)}
      </dl></section>` : ''}`;
  }

  // ---- API campaign ----
  function apiPage(c) {
    const tab = C.tab[c.id] || 'setup';
    const list = [['setup', 'Overview'], ...(c.usecases ? [['usecases', 'Usecases', c.usecases.length]] : []), ['test', 'Test'], ['overview', 'Analytics']];
    const actions = `${c.status === 'active' ? `<button class="btn btn-secondary btn-sm" data-cact="pause">${ICON.pause}Pause</button>` : ''}<button class="btn btn-secondary btn-sm" data-cact="dup">${icon.copy}Duplicate</button>${c.status === 'paused' ? `<button class="btn btn-primary btn-sm" data-cact="resume">${ICON.play}Resume</button>` : ''}`;
    const side = tab === 'test' ? previewFor(c, testTpl(c)) : previewFor(c, c.usecases ? c.usecases[0].template : null);
    const body = tab === 'setup' ? apiSetup(c) : tab === 'test' ? apiTest(c) : tab === 'usecases' ? apiUsecases(c) : apiOverview(c);
    return `<div class="tpage-wrap">
      <div class="tpage-top">${header(c, actions)}${tabs(c, list, tab)}</div>
      <div class="tpage"><div class="tpage-main">${body}</div><aside class="tpage-side" id="cside">${side}</aside></div>
    </div>`;
  }
  function apiOverview(c) {
    const a = c.api; const s = c.stats;
    const health = c.status === 'paused' ? ['warn', 'Paused — calls are refused', 'Your system gets a “campaign_paused” error until you resume.']
      : !a.keys.length ? ['warn', 'Not connected yet', 'Create an API key in Overview to start sending.']
      : pct(s.failed, s.recipients) >= 5 ? ['warn', `Working, but ${pct(s.failed, s.recipients)}% fail`, 'Check the reasons below.']
      : ['good', 'Working', `Last call ${a.last} · ${a.keys.length} active key${a.keys.length > 1 ? 's' : ''}`];
    return `<section class="tcard chealth ${health[0]}"><span class="cdot"></span><div><b>${health[1]}</b><span>${health[2]}</span></div>${health[0] === 'warn' && !a.keys.length ? '<button class="btn btn-primary btn-sm" data-ctab="setup">Create API key</button>' : ''}</section>
      ${resultsTab(c)}`;
  }
  const endpoint = (c, what = 'send') => `https://api.hellotars.com/v1/campaigns/${c.id}/${what}`;
  const apiTpl = (c) => tplOf(c) || K.T(c.usecases[0].template);
  const hasMedia = (t) => !!(t.langs[0].header && ['image', 'video', 'document'].includes(t.langs[0].header.type));
  function codeSample(c) {
    const t = tplOf(c) || K.T(c.usecases[0].template); const n = (t.langs[0].body.match(/\{\{\d+\}\}/g) || []).length;
    const params = Array.from({ length: n }, (_, i) => `"${i + 1}": "${esc(t.langs[0].samples[i] || 'value')}"`);
    const media = hasMedia(t) ? `,\n  "media": { "url": "https://example.com/${t.langs[0].header.type}.${{ image: 'jpg', video: 'mp4', document: 'pdf' }[t.langs[0].header.type]}" }` : '';
    const body = `{\n  ${c.usecases ? `"usecase": "${c.usecases[0].name}",\n  ` : ''}"to": "+919820144120"${n ? `,\n  "params": { ${params.join(', ')} }` : ''}${media},\n  "data": { "order_id": "A1042" }\n}`;
    const mode = C.code || 'curl';
    return mode === 'json' ? body : `curl -X POST ${endpoint(c)} \\\n  -H "Authorization: Bearer $TARS_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '${body.replace(/\n/g, '\n  ')}'`;
  }
  function importSpec(c, mode) {
    const t = apiTpl(c); const n = (t.langs[0].body.match(/\{\{\d+\}\}/g) || []).length;
    const params = Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i + 1), t.langs[0].samples[i] || 'value']));
    const body = { ...(c.usecases ? { usecase: c.usecases[0].name } : {}), to: '<recipient-e164>', ...(n ? { params } : {}), ...(hasMedia(t) ? { media: { url: '<media-url>' } } : {}), data: { order_id: 'A1042' } };
    const desc = `Uses WhatsApp template "${t.name}" (${t.langs[0].lang}, ${t.category.toUpperCase()}). Optional data object: hidden data for the reply conversation, read as {{trigger.data.<key>}}.`;
    const spec = mode === 'openapi' ? {
      openapi: '3.0.3', info: { title: `${c.name} — webhook send`, version: '1.0.0', description: desc },
      servers: [{ url: 'https://api.hellotars.com/v1' }],
      paths: { [`/campaigns/${c.id}/send`]: { post: { summary: `Send ${c.name}`, security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { example: body } } }, responses: { 200: { description: 'Accepted' } } } },
        [`/campaigns/${c.id}/validate`]: { post: { summary: 'Check a request — nothing sent or charged', security: [{ bearerAuth: [] }], requestBody: { content: { 'application/json': { example: body } } }, responses: { 200: { description: 'Valid' } } } } },
      components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer' } } },
    } : {
      info: { name: `${c.name} — webhook send`, schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json', description: desc },
      auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{apiKey}}', type: 'string' }] },
      item: [{ name: `Send ${c.name}`, request: { method: 'POST', header: [{ key: 'Content-Type', value: 'application/json' }], url: endpoint(c), body: { mode: 'raw', raw: JSON.stringify(body, null, 2) } } },
        { name: 'Validate (nothing sent)', request: { method: 'POST', header: [{ key: 'Content-Type', value: 'application/json' }], url: endpoint(c, 'validate'), body: { mode: 'raw', raw: JSON.stringify(body, null, 2) } } }],
    };
    return JSON.stringify(spec, null, 2);
  }
  function apiSetup(c) {
    const a = c.api; const t = tplOf(c) || K.T(c.usecases[0].template); const n = (t.langs[0].body.match(/\{\{\d+\}\}/g) || []).length;
    const locked = a.keys.length > 0;
    return `<section class="tcard csteps">
        <div class="cstep"><span class="cstep-n ${a.keys.length ? 'done' : ''}">${a.keys.length ? I.check : '1'}</span><div class="cstep-body">
          <div class="tcard-head"><div><h3>API key</h3><p class="tcard-sub">Your system uses a key to send messages for this campaign.</p></div><div class="ckey-acts"><button class="btn btn-secondary btn-sm" data-cact="manage-keys">${icon.ext}Manage keys</button><button class="btn btn-primary btn-sm" data-cact="new-key">${I.plus}Create key</button></div></div>
          ${a.keys.length ? (() => { const row = (k, i) => `<div class="ckey"><span class="ckey-ic">${ICON.key}</span><div><b>${esc(k.name)}</b><small class="mono">${k.prefix}…</small></div><span class="muted">Used ${k.used}</span><button class="link-btn danger-link" data-cact="revoke" data-i="${i}">Revoke</button></div>`;
            const more = a.keys.length - 1; const open = !!(C.keysOpen || {})[c.id];
            return `<div class="ckeys ${open ? 'open' : ''}" data-keys="${c.id}">${row(a.keys[0], 0)}${more ? `<div class="ckeys-more"><div>${a.keys.slice(1).map((k, j) => row(k, j + 1)).join('')}</div></div>
              <button type="button" class="ckeys-toggle" data-keystoggle aria-expanded="${open}"><span class="cprev-chev">${I.chevR2}</span><span class="kt-show">Show ${more} more key${more > 1 ? 's' : ''}</span><span class="kt-hide">Show less</span></button>` : ''}</div>`; })() : '<p class="chint" style="margin:0">No keys yet.</p>'}
        </div></div>
        <div class="cstep"><span class="cstep-n">2</span><div class="cstep-body">
          <h3>Send a request</h3><p class="tcard-sub">One POST per message. ${c.usecases ? 'Name the usecase to pick the message.' : ''}</p>
          <div class="cglance">
            <div class="cg-row"><span class="cg-l">Method</span><span class="cmethod">POST</span></div>
            <div class="cg-row"><span class="cg-l">URL</span><code>${endpoint(c)}</code><button class="icon-btn" data-cact="copy" data-copy="${endpoint(c)}" aria-label="Copy URL">${icon.copy}</button></div>
            <div class="cg-row cg-val"><span class="cg-l">Validate</span><span class="cg-vwrap"><code>${endpoint(c, 'validate')}</code><small>Same body — checks the request, nothing is sent or charged</small></span><button class="icon-btn" data-cact="copy" data-copy="${endpoint(c, 'validate')}" aria-label="Copy validate URL">${icon.copy}</button></div>
            <div class="cg-row"><span class="cg-l">Headers</span><code>Authorization: Bearer &lt;your API key&gt;<br>Content-Type: application/json</code><button class="icon-btn" data-cact="copy" data-copy="Authorization: Bearer <your API key>&#10;Content-Type: application/json" aria-label="Copy headers">${icon.copy}</button></div>
            <div class="cg-row"><span class="cg-l">Body</span><span class="cg-body"><code>to</code>${c.usecases ? '<code>usecase</code>' : ''}${n ? '<code>params</code>' : ''}${hasMedia(t) ? '<code>media</code>' : ''}<code class="opt">data</code><small>— see Body fields below</small></span></div>
          </div>
          <div class="ccode"><div class="ccode-head"><div class="seg-tabs"><button class="${(C.code || 'curl') === 'curl' ? 'on' : ''}" data-ccode="curl">cURL</button><button class="${C.code === 'json' ? 'on' : ''}" data-ccode="json">Body (JSON)</button></div><button class="icon-btn" data-cact="copy-code" aria-label="Copy code">${icon.copy}</button></div><pre>${codeSample(c)}</pre></div>
          <div class="cglance cfcard ${C.bfOpen ? 'open' : ''}"><button type="button" class="bf-head" data-bftoggle aria-expanded="${!!C.bfOpen}"><span class="cprev-chev">${I.chevR2}</span><span>Body fields</span><small>What each field means</small></button><div class="bf-body"><div class="bf-inner">
            <div class="bf-row"><span class="bf-k"><code>to</code><em class="req">Required</em></span><span class="bf-v">Customer’s WhatsApp number, with country code</span></div>
            ${c.usecases ? `<div class="bf-row"><span class="bf-k"><code>usecase</code><em class="req">Required</em></span><span class="bf-v">Which message to send: ${c.usecases.map((u) => `<code>${u.name}</code>`).join(', ')}</span></div>` : ''}
            ${n ? `<div class="bf-row"><span class="bf-k"><code>params</code><em class="req">Required</em></span><span class="bf-v">Values for ${Array.from({ length: n }, (_, i) => `<span class="vchip">{{${i + 1}}}</span>`).join(' ')} in the template, in order</span></div>` : ''}
            ${hasMedia(t) ? `<div class="bf-row"><span class="bf-k"><code>media.url</code><em class="req">Required</em></span><span class="bf-v">Public link to the ${t.langs[0].header.type} shown in the message header</span></div>` : ''}
            <div class="bf-row"><span class="bf-k"><code>data</code><em>Optional</em></span><span class="bf-v">Hidden data for the reply conversation — your bot reads it as <code>{{trigger.data.&lt;key&gt;}}</code>, e.g. which order the reply is about.<small>Up to 50 top-level keys (letters, digits, underscores; start with a letter or digit) · 5 levels of nesting · 8 KB · nested keys can’t start with <code>$</code></small></span></div>
          </div></div></div>
          <div class="cglance cimp">
            <div class="cimp-row"><span class="cimp-ic">${icon.copy}</span><div class="cimp-t"><b>Import into a tool</b><span>Get this request ready-made in Postman or any OpenAPI tool.</span></div>
              <div class="cimp-act"><button class="btn btn-secondary btn-sm" data-cact="dl" data-what="Postman collection">${ICON.down}Postman</button><button class="btn btn-secondary btn-sm" data-cact="dl" data-what="OpenAPI spec">${ICON.down}OpenAPI</button></div></div>
            <button class="cimp-prev" data-cact="spec-preview" aria-expanded="${!!C.specOpen}"><span class="cprev-chev ${C.specOpen ? 'up' : ''}">${I.chevR2}</span>${C.specOpen ? 'Hide file preview' : 'Preview the file'}</button>
            ${C.specOpen ? `<div class="ccode cimp-code"><div class="ccode-head"><div class="seg-tabs"><button class="${(C.specMode || 'postman') === 'postman' ? 'on' : ''}" data-cspec="postman">Postman</button><button class="${C.specMode === 'openapi' ? 'on' : ''}" data-cspec="openapi">OpenAPI</button></div><button class="icon-btn" data-cact="copy-spec" aria-label="Copy">${icon.copy}</button></div><pre class="cspec">${esc(importSpec(c, C.specMode || 'postman'))}</pre></div>` : ''}
          </div>
        </div></div>
        <div class="cstep"><span class="cstep-n">3</span><div class="cstep-body">
          <div class="tcard-head"><div><h3>Test before going live</h3><p class="tcard-sub">A dry run checks the request and shows the cost. Nothing is sent.</p></div><button class="btn btn-primary btn-sm" data-ctab="test">${ICON.flask}Run a test</button></div>
        </div></div>
      </section>
      <section class="tcard"><h3>Message</h3><dl class="tkv">
        ${kv('From', `${esc(accOf(c).name)} <span class="muted">${accOf(c).phone}</span>`)}
        ${c.usecases ? kv('Templates', `${c.usecases.length} — one per usecase`) : kv('Template', `<a class="clink" href="#/templates/${t.id}">${esc(t.name)}</a> <span class="muted">· ${t.category}</span>`)}
        ${kv('Entry gambit', esc(c.reply))}
      </dl>
      ${locked ? `<div class="tlock tlock-v2">${icon.lock}<div class="tlock-text"><b>Locked while a key is active</b><span>Template, variables and number can’t change — your system depends on them. Revoke the key or duplicate the campaign to change them.</span></div><button class="btn btn-secondary btn-sm" data-cact="dup">${icon.copy}Duplicate</button></div>` : ''}
      </section>`;
  }
  const testTpl = (c) => (c.usecases ? (c.usecases.find((u) => u.name === (C.testUse || c.usecases[0].name)) || c.usecases[0]).template : c.template);
  function apiTest(c) {
    const t = K.T(testTpl(c)); const n = (t.langs[0].body.match(/\{\{\d+\}\}/g) || []).length;
    const res = C.testResult;
    return `<section class="tcard"><h3>Validate <span class="muted" style="font-weight:400">(dry run)</span></h3><p class="tcard-sub">Checks the number, the template and the values, and shows the cost. Nothing is delivered.</p>
      <div class="cform">
        <label class="field"><span class="flabel">Recipient<span class="req">*</span></span><input class="input ${res && res.bad === 'to' ? 'invalid' : ''}" id="ct-to" value="${esc(C.testTo || '+91 98201 44120')}" placeholder="+91 98201 44120"><span class="${res && res.bad === 'to' ? 'err' : 'hint'}">${res && res.bad === 'to' ? 'Add a WhatsApp number with country code.' : 'With country code.'}</span></label>
        ${c.usecases ? `<div class="field"><span class="flabel">Usecase<span class="req">*</span></span>${cdd('testuse', C.testUse || c.usecases[0].name, c.usecases.map((u) => [u.name, u.name]), { label: 'Usecase' })}</div>` : ''}
        ${Array.from({ length: n }, (_, i) => `<label class="field"><span class="flabel">Value for <span class="vchip">{{${i + 1}}}</span><span class="req">*</span></span><input class="input" data-ctparam="${i}" value="${esc((C.testParams || {})[i] ?? t.langs[0].samples[i] ?? '')}"></label>`).join('')}
        <div><button class="btn btn-primary btn-sm" data-cact="run-test">${ICON.flask}Validate</button></div>
      </div>
      ${res && !res.bad ? `<div class="cresult ok">${I.check}<div><b>Would send</b><span>To ${esc(res.to)} · template ${esc(t.name)} · cost ${PRICE[t.category] || 0.0085} credits. Nothing was delivered.</span></div></div>` : ''}
    </section>`;
  }
  function apiUsecases(c) {
    return `<section class="tcard"><div class="tcard-head"><div><h3>Usecases</h3><p class="tcard-sub">Your system names a usecase in each request to pick the message.</p></div><button class="btn btn-primary btn-sm" data-cact="new-use">${I.plus}Add usecase</button></div>
      <div class="cuses"><div class="cuse cuse-head"><span>Usecase</span><span>Template</span><span>On</span><span></span></div>
        ${c.usecases.map((u, i) => { const t = K.T(u.template);
          return `<div class="cuse ${u.on ? '' : 'off'}">
          <div><b class="mono">${u.name}</b></div>
          <div>${t ? `<a class="clink" href="#/templates/${t.id}">${esc(t.name)}</a><small>${t.category} · ${t.langs[0].lang}</small>` : '<span class="muted">—</span>'}</div>
          <button class="switch ${u.on ? 'on' : ''}" role="switch" aria-checked="${u.on}" data-cact="use-toggle" data-i="${i}" aria-label="Turn ${u.name} ${u.on ? 'off' : 'on'}"><i></i></button>
          <button class="icon-btn" aria-label="More actions for ${u.name}" aria-haspopup="menu" data-cmenu="use" data-i="${i}">${I.more}</button></div>`; }).join('')}</div>
      <p class="chint">Off is temporary — requests get “usecase_off” until you turn it back on. Changes apply right away.</p>
    </section>`;
  }

  // ---------- Create / edit sheet ----------
  const approved = (acct) => K.templates.filter((t) => t.account === acct && K.statusOf(t) === 'approved');
  const nVars = (tid) => { const t = K.T(tid); return t ? (t.langs[0].body.match(/\{\{\d+\}\}/g) || []).length : 0; };
  function newForm(src, tpl) {
    if (src) return { mode: 'edit', id: src.id, type: src.type, name: src.name, account: src.account, template: src.template || (src.usecases ? src.usecases[0].template : ''), vars: [...(src.vars || [])], vsrc: (src.vars || []).map(() => 'contact'), vfb: [], lang: 0, media: '', segment: src.segment || '', tplMode: src.usecases ? 'usecase' : 'one', ucName: src.usecases ? src.usecases[0].name : '', reply: src.reply, when: src.status === 'scheduled' ? 'later' : 'now', date: '2026-12-15', time: '09:00' };
    const t = tpl ? K.T(tpl) : null;
    return { mode: 'new', type: 'segment', name: '', account: t ? t.account : '', template: tpl || '', vars: [], vsrc: [], vfb: [], lang: 0, media: '', segment: '', reply: REPLIES[0], when: 'now', date: '', time: '', tplMode: 'one', ucName: '' };
  }
  const snap = (f) => JSON.stringify([f.type, f.tplMode, f.ucName, f.name, f.account, f.template, f.vars, f.vsrc, f.vfb, f.lang, f.media, f.segment, f.reply, f.when, f.date, f.time]);
  function checks(f) {
    const n = nVars(f.template);
    const c = { type: !!f.type, name: !!f.name.trim(), account: !!f.account, template: !!f.template, vars: !mapsVars(f) || Array.from({ length: n }, (_, i) => (f.vars[i] || '').trim()).every(Boolean), segment: f.type !== 'segment' || !!f.segment, when: f.type !== 'segment' || f.when === 'now' || (f.date && f.time), uc: f.type !== 'api' || f.tplMode !== 'usecase' || !!(f.ucName || '').trim() };
    c.ok = Object.values(c).every(Boolean); return c;
  }
  const mapsVars = (f) => f.type === 'segment' || (f.type === 'api' && f.tplMode === 'usecase');
  const prevLang = (f, t) => { const l = t.langs[f.lang] || t.langs[0]; if (!mapsVars(f)) return l;
    return { ...l, samples: l.samples.map((smp, i) => { const v = (f.vars[i] || '').trim(); if (!v) return smp; return (f.vsrc[i] || 'contact') === 'static' ? v : `{${v}}`; }) }; };
  function sheet() {
    const f = C.form; const c = checks(f); const show = (k) => f.touched && !c[k];
    const a = K.ACCOUNTS.find((x) => x.id === f.account); const t = K.T(f.template); const n = nVars(f.template); const s = seg(f.segment);
    const still = f._shown ? ' still' : '';
    const opt = (k, title, desc, ic) => `<button type="button" class="catcard coption ${f.type === k ? 'on' : ''}" role="radio" aria-checked="${f.type === k}" data-ctype="${k}" ${f.mode === 'edit' ? 'disabled' : ''}><span class="copt-art">${ic}</span><span class="copt-t"><b>${title}</b><span>${desc}</span></span></button>`;
    const cost = s && t ? (s.count * (PRICE[t.category] || 0.0085)).toFixed(2) : null;
    const primary = f.type === 'api' ? (f.mode === 'edit' ? 'Save changes' : 'Create API campaign') : f.mode === 'edit' ? 'Review changes' : 'Send campaign';
    return `<div class="scrim tsheet-scrim${still}" data-cact="sheet-close"></div>
    ${C.preview ? `<aside class="tpage-side tfloat${still}" aria-label="Preview">${t ? K.phone(prevLang(f, t), f.account) : K.phone({ header: null, body: '', samples: [], footer: '', buttons: [] }, f.account)}</aside>` : ''}
    <aside class="tsheet csheet${still}" role="dialog" aria-modal="true" aria-labelledby="csTitle">
      <header class="tsheet-head"><div><h2 id="csTitle">${f.mode === 'edit' ? `Edit ${esc(f.name)}` : 'Create campaign'}</h2>${a ? `<p>${esc(a.name)} · ${a.phone}</p>` : ''}</div>
        <div class="tsheet-acts"><button class="btn btn-secondary btn-sm tprev-btn ${C.preview ? 'on' : ''}" data-cact="toggle-preview" aria-pressed="${C.preview}">${icon.eye}${C.preview ? 'Hide preview' : 'Preview'}</button><button class="icon-btn" data-cact="sheet-close" aria-label="Close">${I.x}</button></div></header>
      <div class="tsheet-body"><div class="tsheet-main">
        <section class="tcard"><h3>How it sends</h3>
          <div class="catgrid ccopts ${show('type') ? 'invalid' : ''}" role="radiogroup" aria-label="How it sends">
            ${opt('segment', 'Audience', 'Send to a segment, now or at a set time', '<span class="ab"><i></i><i></i></span><span class="acon"><svg viewBox="0 0 24 8"><path d="M0 4h21M18 1l3 3-3 3"/></svg></span><span class="art-seg"><i><svg viewBox="0 0 16 16"><circle cx="8" cy="6" r="2.6"/><path d="M3.2 13.4a4.8 4.8 0 0 1 9.6 0z"/></svg></i><i><svg viewBox="0 0 16 16"><circle cx="8" cy="6" r="2.6"/><path d="M3.2 13.4a4.8 4.8 0 0 1 9.6 0z"/></svg></i><i><svg viewBox="0 0 16 16"><circle cx="8" cy="6" r="2.6"/><path d="M3.2 13.4a4.8 4.8 0 0 1 9.6 0z"/></svg></i></span>')}
            ${opt('api', 'Webhook', 'Trigger one send per API call', '<span class="achip">POST /send</span><span class="acon"><svg viewBox="0 0 24 8"><path d="M0 4h21M18 1l3 3-3 3"/></svg></span><span class="ab"><i></i><i></i></span>')}
          </div>
          ${show('type') ? '<span class="err">Choose how it sends.</span>' : f.mode === 'edit' ? '<span class="hint">Can’t change after the campaign is created.</span>' : ''}
          <label class="field"><span class="flabel">Name<span class="req">*</span></span><input class="input ${show('name') ? 'invalid' : ''}" id="cf-name" value="${esc(f.name)}" placeholder="e.g. December order updates" maxlength="80"><span class="${show('name') ? 'err' : 'hint'}">${show('name') ? 'Add a name.' : 'Only your team sees this.'}</span></label>
          <div class="field"><span class="flabel">Channel<span class="req">*</span></span>${cdd('account', f.account, K.ACCOUNTS.map((x) => [x.id, `${x.name} · ${x.phone}`]), { placeholder: 'Select a channel', invalid: show('account'), label: 'Channel', disabled: f.mode === 'edit' })}
            ${show('account') ? '<span class="err">Choose a channel.</span>' : ''}<span class="hint">1 number is hidden — no agent is connected to it. <button type="button" class="link-btn">Connect an agent</button></span></div>
        </section>
        ${f.type === 'segment' ? `<section class="tcard"><h3>Audience</h3>
          <div class="field"><span class="flabel">Segment<span class="req">*</span></span>${cdd('segment', f.segment, SEGMENTS.map((x) => [x.id, x.name, `${fmt(x.count)} people`]), { placeholder: 'Choose a segment', invalid: show('segment'), label: 'Segment' })}
            <span class="${show('segment') ? 'err' : 'hint'}">${show('segment') ? 'Choose who gets it.' : s ? `${fmt(s.count)} people · only contacts who opted in to WhatsApp` : 'Only contacts who opted in to WhatsApp.'}</span></div>
          <div class="field"><span class="flabel">Entry gambit</span>${cdd('reply', f.reply, REPLIES.map((x) => [x, x]), { label: 'Entry gambit' })}<span class="hint">Where the AI agent picks up if someone replies.</span></div>
        </section>` : ''}
        ${f.type ? `<section class="tcard"><h3>Message</h3>
          ${f.type === 'api' ? `<div class="field"><span class="flabel">Which template?</span><div class="catgrid ccopts sm" role="radiogroup" aria-label="Which template">
            <button type="button" class="catcard coption ${f.tplMode === 'one' ? 'on' : ''}" role="radio" aria-checked="${f.tplMode === 'one'}" data-ctplmode="one" ${f.mode === 'edit' ? 'disabled' : ''}><span class="copt-art"><span class="ab"><i></i><i></i></span></span><span class="copt-t"><b>One template</b><span>Every request sends the same message</span></span></button>
            <button type="button" class="catcard coption ${f.tplMode === 'usecase' ? 'on' : ''}" role="radio" aria-checked="${f.tplMode === 'usecase'}" data-ctplmode="usecase" ${f.mode === 'edit' ? 'disabled' : ''}><span class="copt-art"><span class="art-stack"><span class="ab"><i></i><i></i></span><span class="ab"><i></i><i></i></span></span></span><span class="copt-t"><b>Chosen per request</b><span>Each request names the usecase to send</span></span></button>
          </div></div>
          ${f.tplMode === 'usecase' ? `<label class="field"><span class="flabel">First usecase<span class="req">*</span></span><input class="input ${show('uc') ? 'invalid' : ''}" id="cf-uc" value="${esc(f.ucName || '')}" placeholder="e.g. order_shipped" maxlength="40"><span class="${show('uc') ? 'err' : 'hint'}">${show('uc') ? 'Name the usecase.' : 'Your system sends this name in each request. Add more usecases after creating.'}</span></label>` : ''}` : ''}
          <div class="field"><span class="flabel">${f.type === 'api' && f.tplMode === 'usecase' ? 'Template for this usecase' : 'Template'}<span class="req">*</span></span>${cdd('template', f.template, approved(f.account).map((x) => [x.id, x.name, x.category]), { placeholder: f.account ? 'Choose an approved template' : 'Select a channel first', disabled: !f.account, invalid: show('template'), label: 'Template' })}
            <span class="${show('template') ? 'err' : 'hint'}">${show('template') ? 'Choose a template.' : t ? `${t.category} · ${PRICE[t.category]} credits per message` : 'Only approved templates on this number.'}</span></div>
          ${t && mapsVars(f) && t.langs.length > 1 ? `<div class="field"><span class="flabel">Language</span>${cdd('lang', String(f.lang), t.langs.map((l, i) => [String(i), l.lang, l.status === 'approved' ? '' : 'Not approved']), { label: 'Language' })}</div>` : ''}
          ${t && n ? (mapsVars(f) ? `<div class="field"><span class="flabel">Message variables<span class="req">*</span></span>
            <div class="vmap">${Array.from({ length: n }, (_, i) => { const src = f.vsrc[i] || 'contact'; const bad = show('vars') && !(f.vars[i] || '').trim();
              return `<div class="vmap-row"><span class="vchip">{{${i + 1}}}</span>
                <div class="vmap-ctl">${cdd('vsrc:' + i, src, VSRC, { label: `Source for {{${i + 1}}}` })}
                ${src !== 'contact' ? `<input class="input ${bad ? 'invalid' : ''}" id="cf-vval-${i}" value="${esc(f.vars[i] || '')}" placeholder="${src === 'custom' ? 'Key in the API payload params object' : `Value for {{${i + 1}}}`}" maxlength="60">`
                  : cdd('var:' + i, f.vars[i], FIELDS.map((x) => [x, x]), { placeholder: 'Choose a field', invalid: bad, label: `Value for {{${i + 1}}}` })}</div>
                ${src === 'static' ? '' : `<input class="input vmap-fb" id="cf-vfb-${i}" value="${esc(f.vfb[i] || '')}" placeholder="Fallback (optional) — used when it’s empty" maxlength="60">`}</div>`; }).join('')}</div>
            <span class="${show('vars') ? 'err' : 'hint'}">${show('vars') ? 'Give every variable a value.' : 'Contact field and custom data are filled per person. For custom data, type the key, e.g. <code>order_id</code>.'}</span></div>`
            : `<div class="cnote">${icon.info}<span>Your system sends a value for ${Array.from({ length: n }, (_, i) => `<span class="vchip">{{${i + 1}}}</span>`).join(' ')} in each request.</span></div>`) : ''}
          ${t && mapsVars(f) && ['image', 'video', 'document'].includes((t.langs[f.lang] || t.langs[0]).header?.type) ? (() => { const ht = (t.langs[f.lang] || t.langs[0]).header.type; const fmt2 = { image: ['.jpg, .jpeg, .png', '5MB', 'Image (JPG/PNG, max 5MB)'], video: ['.mp4', '16MB', 'Video (MP4, max 16MB)'], document: ['.pdf', '100MB', 'Document (PDF, max 100MB)'] }[ht];
            return `<div class="field"><span class="flabel">Header media</span>${f.media ? `<div class="tfile">${icon[ht === 'document' ? 'doc' : ht]}<span>${esc(f.media)}</span><button type="button" class="link-btn" data-cact="media-remove">Remove</button></div>`
              : `<button type="button" class="tdrop" data-cact="media-pick">${icon.upload}<b>Drag a file here or click to browse</b><span>Accepted: ${fmt2[0]} · Max ${fmt2[1]}</span></button>`}<span class="hint">${fmt2[2]}. Everyone gets this ${ht}.</span></div>`; })() : ''}
        </section>` : ''}
        ${f.type === 'segment' ? `        <section class="tcard"><h3>When</h3>
          <div class="catgrid ccopts sm" role="radiogroup" aria-label="When">
            <button type="button" class="catcard coption ${f.when === 'now' ? 'on' : ''}" role="radio" aria-checked="${f.when === 'now'}" data-cwhen="now"><span class="copt-art"><span class="ab wide"><i></i><i></i><span class="ameta">Now<svg class="atick" viewBox="0 0 16 10"><path d="M1 5l3 3 6-7M7 7l1 1 6-7"/></svg></span></span></span><span class="copt-t"><b>Send now</b><span>Goes out as soon as you confirm</span></span></button>
            <button type="button" class="catcard coption ${f.when === 'later' ? 'on' : ''}" role="radio" aria-checked="${f.when === 'later'}" data-cwhen="later"><span class="copt-art"><span class="acal"><b></b><span>15</span></span><span class="achip atime">9:00 AM</span></span><span class="copt-t"><b>Schedule</b><span>Pick a date and time to send</span></span></button>
          </div>
          ${f.when === 'later' ? `<div class="cwhen"><label class="field"><span class="flabel">Date<span class="req">*</span></span><input type="date" class="input ${show('when') && !f.date ? 'invalid' : ''}" id="cf-date" value="${f.date}"></label><label class="field"><span class="flabel">Time<span class="req">*</span></span><input type="time" class="input ${show('when') && !f.time ? 'invalid' : ''}" id="cf-time" value="${f.time}"></label></div><span class="hint">Your time zone (IST).</span>` : ''}
        </section>` : f.type === 'api' ? `<section class="tcard"><h3>Replies</h3>
          <div class="field"><span class="flabel">Entry gambit</span>${cdd('reply', f.reply, REPLIES.map((x) => [x, x]), { label: 'Entry gambit' })}<span class="hint">Where the AI agent picks up if someone replies.</span></div>
          <div class="cnote">${icon.info}<span>After you create it, the campaign page gives you an API key and a ready-to-copy request.</span></div>
        </section>` : ''}
      </div></div>
      <footer class="tform-foot tsheet-foot ${f._confirmClose ? 'confirm' : ''}">
        ${f._confirmClose ? `<span class="tdiscard">${I.warn}Discard your changes?</span><button class="btn btn-ghost" data-cact="keep-editing">Keep editing</button><button class="btn btn-danger-solid" data-cact="discard">Discard</button>`
          : `<span class="tfoot-gap">${f.type === 'segment' && cost ? `<span class="ccost">${fmt(s.count)} people · ~${cost} credits</span>` : ''}</span><button class="btn btn-ghost" data-cact="sheet-close">Cancel</button><button class="btn btn-primary" data-cact="submit" ${c.ok ? '' : 'aria-disabled="true"'}>${primary}</button>`}
      </footer>
    </aside>${C.review ? reviewModal() : ''}`;
  }
  function reviewModal() {
    const f = C.form; const t = K.T(f.template); const s = seg(f.segment); const a = K.ACCOUNTS.find((x) => x.id === f.account);
    const cost = (s.count * (PRICE[t.category] || 0.0085)).toFixed(2);
    const when = f.when === 'now' ? 'Right away' : `${new Date(f.date + 'T' + f.time).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${f.time}`;
    return `<div class="scrim scrim-top"></div><div class="modal-wrap modal-top" data-cact="review-bg"><div class="modal modal-sm mv-modal" role="alertdialog" aria-modal="true" aria-labelledby="crTitle">
      <div class="cm-head"><h2 id="crTitle">${f.when === 'now' ? `Send to ${fmt(s.count)} people?` : `Schedule for ${fmt(s.count)} people?`}</h2><button class="icon-btn" data-cact="review-close" aria-label="Close">${I.x}</button></div>
      <div class="cm-body"><dl class="tkv creview">
        ${kv('Segment', `${esc(s.name)} · ${fmt(s.count)}`)}${kv('Template', esc(t.name))}${kv('From', `${esc(a.name)} · ${a.phone}`)}${kv('When', when)}${kv('Estimated cost', `<b>~${cost} credits</b>`)}
      </dl>${f.when === 'now' ? '<p class="chint" style="margin:10px 0 0">Once it starts you can pause it, but messages already sent can’t be recalled.</p>' : ''}</div>
      <div class="cm-foot"><button class="btn btn-ghost" data-cact="review-close">Back</button><button class="btn btn-primary" data-cact="confirm-send">${f.when === 'now' ? `Send to ${fmt(s.count)}` : 'Schedule'}</button></div>
    </div></div>`;
  }
  function refreshSheet(full) {
    const ov = $('#overlay'); const f = C.form; if (!f) return;
    if (full) { const b = ov.querySelector('.tsheet-body'); const y = b ? b.scrollTop : 0; ov.innerHTML = sheet(); f._shown = true; const nb = ov.querySelector('.tsheet-body'); if (nb) nb.scrollTop = y; return; }
    const c = checks(f); const sub = ov.querySelector('[data-cact="submit"]'); if (sub) { if (c.ok) sub.removeAttribute('aria-disabled'); else sub.setAttribute('aria-disabled', 'true'); }
  }
  function closeSheet(force) {
    const f = C.form; if (!f) return;
    if (f._busy) return;
    if (!force && snap(f) !== f._init) { f._confirmClose = true; refreshSheet(true); return; }
    const backTo = C.returnTo || (f.mode === 'edit' ? 'campaigns/' + f.id : 'campaigns');
    const sh = $('.csheet'); const sc = $('.tsheet-scrim'); const fl = $('.tfloat');
    const done = () => { C.form = null; C.review = false; C.returnTo = null; $('#overlay').innerHTML = ''; go(backTo); };
    if (sh) { [sh, sc, fl].forEach((x) => x && x.classList.remove('still')); sh.classList.add('closing'); sc && sc.classList.add('closing'); if (fl) fl.style.display = 'none'; setTimeout(done, 140); } else done();
  }
  function submit() {
    const f = C.form; const c = checks(f);
    if (!c.ok) { f.touched = true; refreshSheet(true); const bad = $('.csheet').querySelector('.invalid, .err'); if (bad) { bad.scrollIntoView({ behavior: 'smooth', block: 'center' }); const tg = bad.matches('input, button') ? bad : bad.closest('.field, .tcard')?.querySelector('input, button'); tg?.focus({ preventScroll: true }); } return; }
    if (f.type === 'segment') { C.review = true; refreshSheet(true); setTimeout(() => $('[data-cact="confirm-send"]')?.focus(), 0); return; }
    if (f._busy) return;
    f._busy = true;
    const sheetEl = $('.csheet'); const btn = sheetEl.querySelector('[data-cact="submit"]');
    sheetEl.classList.add('busy');
    btn.setAttribute('aria-disabled', 'true'); btn.setAttribute('aria-busy', 'true');
    btn.innerHTML = `<span class="spinner"></span>${f.mode === 'edit' ? 'Saving…' : 'Creating campaign…'}`;
    setTimeout(() => { if (C.form === f) save(); }, 1100 + Math.random() * 500);
  }
  function save() {
    const f = C.form; let c;
    if (f.mode === 'edit') { c = CM(f.id); Object.assign(c, { name: f.name.trim(), template: c.usecases ? '' : f.template, vars: f.vars, segment: f.segment, reply: f.reply }); if (c.usecases) Object.assign(c.usecases[0], { name: f.ucName.trim() || c.usecases[0].name, template: f.template }); }
    else {
      const id = f.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') + '_' + (campaigns.length + 1);
      c = { id, name: f.name.trim(), type: f.type, account: f.account, template: f.template, vars: f.vars, vsrc: f.vsrc, vfb: f.vfb, media: f.media, segment: f.segment, reply: f.reply, created: 0 };
      if (f.type === 'api' && f.tplMode === 'usecase') Object.assign(c, { template: '', usecases: [{ name: f.ucName.trim(), template: f.template, vars: f.vars, vsrc: f.vsrc, vfb: f.vfb, media: f.media, on: true, used: false }] });
      if (f.type === 'api') Object.assign(c, { status: 'active', api: { today: 0, week: 0, last: 'never', spark: [0, 0, 0, 0, 0, 0, 0], keys: [] }, stats: { recipients: 0, delivered: 0, read: 0, replied: 0, failed: 0 } });
      campaigns.unshift(c);
    }
    if (f.type === 'segment') {
      const s = seg(f.segment);
      if (f.when === 'now') Object.assign(c, { status: 'sending', when: 'Today, ' + new Date().toTimeString().slice(0, 5), progress: 3, stats: { recipients: s.count, delivered: Math.round(s.count * 0.02), read: 0, replied: 0, failed: 0 } });
      else Object.assign(c, { status: 'scheduled', when: `${new Date(f.date + 'T' + f.time).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${f.time}` });
    }
    if (loadCreated().some((x) => x.id === c.id) || f.mode === 'new') persist(c);
    const msg = f.type === 'api' ? (f.mode === 'edit' ? 'Saved' : 'API campaign created — create a key to start sending') : c.status === 'sending' ? `Sending to ${fmt(seg(f.segment).count)} people` : `Scheduled for ${c.when}`;
    C.form = null; C.review = false; C.returnTo = null; $('#overlay').innerHTML = '';
    if (f.type === 'api' && f.mode === 'new') C.tab[c.id] = 'setup';
    go('campaigns/' + c.id); toast(msg);
  }

  // ---------- Dropdowns (same behaviour as the template form: opens right under the field) ----------
  function openDD(btn) {
    const id = btn.dataset.cdd; const open = document.querySelector('.tdd-menu'); const same = open && open.dataset.for === 'c:' + id;
    closePicker(); if (same) return;
    const f = C.form; const [k, vi] = id.split(':');
    const opts = k === 'vsrc' ? VSRC : k === 'lang' ? K.T(f.template).langs.map((l, i) => [String(i), l.lang, l.status === 'approved' ? '' : 'Not approved']) : k === 'account' ? K.ACCOUNTS.map((x) => [x.id, x.name, x.phone]) : k === 'template' ? approved(f.account).map((x) => [x.id, x.name, `${x.category} · ${x.langs[0].lang}`]) : k === 'segment' ? SEGMENTS.map((x) => [x.id, x.name, `${fmt(x.count)} people`]) : k === 'var' ? FIELDS.map((x) => [x, x]) : k === 'reply' ? REPLIES.map((x) => [x, x]) : k === 'testuse' ? CM(route().a).usecases.map((u) => [u.name, u.name, (K.T(u.template) || {}).name]) : [];
    const val = btn.dataset.value;
    const el = document.createElement('div'); el.className = 'picker tdd-menu'; el.setAttribute('role', 'listbox'); el.dataset.for = 'c:' + id;
    el.innerHTML = opts.length ? opts.map(([v, l, sub]) => `<button type="button" class="picker-opt ${v === val ? 'on' : ''}" role="option" aria-selected="${v === val}" data-cddopt="${esc(v)}"><span class="grow">${esc(l)}${sub ? `<span class="small">${esc(sub)}</span>` : ''}</span>${v === val ? I.check : ''}</button>`).join('') : '<div class="picker-label" style="padding:10px">No approved templates on this number.</div>';
    document.body.appendChild(el);
    const r = btn.getBoundingClientRect(); el.style.width = r.width + 'px'; el.style.left = r.left + 'px';
    el.style.top = (r.bottom + 4 + el.offsetHeight <= innerHeight - 8 ? r.bottom + 4 : r.top - 4 - el.offsetHeight) + 'px';
    btn.setAttribute('aria-expanded', 'true'); (el.querySelector('.on') || el.querySelector('.picker-opt'))?.focus();
  }
  function setDD(id, v) {
    const [k, i] = id.split(':'); const f = C.form;
    if (k === 'reply' && !f) { const c = CM(route().a); c.reply = v; toast('Saved — replies go to ' + v); return TPL.page(route()); }
    if (k === 'testuse') { C.testUse = v; C.testResult = null; C.testParams = null; return TPL.page(route()); }
    if (!f) return;
    if (k === 'account') { if (f.account !== v) { f.account = v; f.template = ''; f.vars = []; f.vsrc = []; f.vfb = []; f.lang = 0; f.media = ''; } }
    else if (k === 'template') { if (f.template !== v) { f.template = v; f.vars = []; f.vsrc = []; f.vfb = []; f.lang = 0; f.media = ''; } }
    else if (k === 'lang') f.lang = +v;
    else if (k === 'vsrc') { if ((f.vsrc[+i] || 'contact') !== v) { f.vsrc[+i] = v; f.vars[+i] = ''; f.vfb[+i] = ''; } if (v !== 'contact') setTimeout(() => $('#cf-vval-' + i)?.focus(), 0); }
    else if (k === 'var') f.vars[+i] = v;
    else f[k] = v;
    if (f._confirmClose) f._confirmClose = false;
    refreshSheet(true); document.querySelector(`[data-cdd="${id}"]`)?.focus();
  }
  function cmenu(anchor, html) {
    const key = anchor.dataset.cmenu + (anchor.dataset.cid || '') + (anchor.dataset.i || '');
    const was = document.querySelector('.picker.cmenu'); closePicker(); if (was && was.dataset.for === key) return;
    const el = document.createElement('div'); el.className = 'picker row-menu tmenu cmenu'; el.setAttribute('role', 'menu'); el.dataset.for = key; el.innerHTML = html; document.body.appendChild(el);
    const r = anchor.getBoundingClientRect();
    el.style.top = (r.bottom + 6 + el.offsetHeight > innerHeight ? r.top - el.offsetHeight - 6 : r.bottom + 6) + 'px';
    el.style.left = Math.max(12, Math.min(r.right - el.offsetWidth, innerWidth - el.offsetWidth - 12)) + 'px';
  }
  const radio = (on) => `<span class="radio ${on ? 'on' : ''}"></span>`;
  function dialog(html) { const ov = $('#overlay'); ov.innerHTML = `<div class="scrim scrim-top"></div><div class="modal-wrap modal-top" data-cact="dlg-bg"><div class="modal modal-sm mv-modal" role="alertdialog" aria-modal="true">${html}</div></div>`; setTimeout(() => ov.querySelector('input, .btn-primary, .btn-danger-solid')?.focus(), 0); }
  const closeDialog = () => { $('#overlay').innerHTML = ''; };

  // ---------- Page entry ----------
  window.CMP = {
    page(r) {
      const page = $('#page'); const ov = $('#overlay'); const id = r.a;
      const isForm = id === 'new' || r.b === 'edit';
      if (!isForm) {
        if (C.form) { C.form = null; C.review = false; }
        if (ov.querySelector('.csheet')) ov.innerHTML = '';
        const c = id ? CM(id) : null;
        page.innerHTML = !id ? listView() : !c ? '<div class="cempty"><b>This campaign isn’t here anymore</b><span>It may have been deleted, or it was a test made before a reset.</span><a class="btn btn-secondary btn-sm" href="#/campaigns">Back to campaigns</a></div>' : c.type === 'api' ? apiPage(c) : segmentPage(c);
        if (!id && C.flash) {
          const sc = page.querySelector('.tscroll'); if (sc && C.listScroll != null) sc.scrollTop = C.listScroll;
          const row = page.querySelector(`[data-copen="${C.flash}"]`); if (row) row.focus({ preventScroll: true });
          setTimeout(() => { C.flash = null; }, 0);
        }
        return;
      }
      const key = id === 'new' ? 'new' : id + '/edit';
      if (!C.form || C.form._route !== key) { C.form = id === 'new' ? newForm(null, C.useTpl) : newForm(CM(id)); C.useTpl = null; C.form._route = key; C.form._init = snap(C.form); C.review = false; }
      const back = C.returnTo || (id === 'new' ? 'campaigns' : 'campaigns/' + id);
      const [bn, ba] = back.split('/');
      if (bn === 'templates') page.innerHTML = ''; // underlay re-rendered below
      if (bn === 'campaigns') { const c = ba ? CM(ba) : null; page.innerHTML = c ? (c.type === 'api' ? apiPage(c) : segmentPage(c)) : listView(); }
      refreshSheet(true);
    },
    useTemplate(tid) { C.useTpl = tid; C.returnTo = route().name === 'templates' && route().a ? 'campaigns' : 'campaigns'; C.form = null; go('campaigns/new'); },
  };

  // ---------- Events ----------
  document.addEventListener('click', (e) => {
    if (route().name !== 'campaigns' && !e.target.closest('[data-cact="new"]')) return;
    const ddb = e.target.closest('[data-cdd]'); if (ddb) { if (!ddb.disabled) openDD(ddb); return; }
    const ddo = e.target.closest('[data-cddopt]'); if (ddo) { const id = ddo.closest('.tdd-menu').dataset.for.slice(2); closePicker(); setDD(id, ddo.dataset.cddopt); return; }
    const t = e.target.closest('[data-cact],[data-copen],[data-cmenu],[data-ctab],[data-ctype],[data-ctplmode],[data-cwhen],[data-ccode],[data-cspec],[data-cf-status],[data-cf-type],[data-crange],[data-cmetric],[data-crec],[data-csort],[data-crow]'); if (!t) return;
    const d = t.dataset; const r = route(); const c = r.a ? CM(r.a) : null;
    if (d.copen && !e.target.closest('button')) { const sc = document.querySelector('.tscroll'); C.listScroll = sc ? sc.scrollTop : null; C.flash = d.copen; go('campaigns/' + d.copen); return; }
    if (d.ctab) { C.tab[r.a] = d.ctab; C.testResult = null; TPL.page(r); return; }
    if (d.ctype) { if (C.form.type !== d.ctype) { C.form.type = d.ctype; } refreshSheet(true); return; }
    if (d.ctplmode) { C.form.tplMode = d.ctplmode; refreshSheet(true); if (d.ctplmode === 'usecase') setTimeout(() => $('#cf-uc')?.focus(), 0); return; }
    if (d.cwhen) { C.form.when = d.cwhen; refreshSheet(true); if (d.cwhen === 'later') setTimeout(() => $('#cf-date')?.focus(), 0); return; }
    if (d.ccode) { C.code = d.ccode; TPL.page(r); return; }
    if (d.cspec) { C.specMode = d.cspec; const sc = [document.scrollingElement, ...document.querySelectorAll('main, .main, .content, #page')].filter(Boolean).map((el) => [el, el.scrollTop]); TPL.page(r); sc.forEach(([el, y]) => { el.scrollTop = y; }); return; }
    if (d.crec !== undefined && !e.target.closest('button')) {
      C.recOpen = C.recOpen || {}; const i = +d.crec; const next = C.recOpen[r.a] === i ? null : i; C.recOpen[r.a] = next;
      t.closest('.rt').querySelectorAll('.rt-row[data-crec]').forEach((row) => { const on = +row.dataset.crec === next; row.classList.toggle('open', on); row.setAttribute('aria-expanded', on); row.nextElementSibling.classList.toggle('open', on); });
      return;
    }
    if (d.cmetric) { C.metric[r.a] = d.cmetric; const sc = [document.scrollingElement, ...document.querySelectorAll('main, .main, .content, #page')].filter(Boolean).map((el) => [el, el.scrollTop]); TPL.page(r); sc.forEach(([el, y]) => { el.scrollTop = y; }); return; }
    if (d.crange) { C.range[r.a] = d.crange; const sc = [document.scrollingElement, ...document.querySelectorAll('main, .main, .content, #page')].filter(Boolean).map((el) => [el, el.scrollTop]); TPL.page(r); sc.forEach(([el, y]) => { el.scrollTop = y; }); return; }
    if (d.cfStatus !== undefined) { C.status = d.cfStatus; TPL.page(r); refill(); return; }
    if (d.cfType !== undefined) { C.type = d.cfType; TPL.page(r); refill(); return; }
    if (d.csort) { C.sort = d.csort; closePicker(); TPL.page(r); return; }
    if (d.crow) { closePicker(); const rc = CM(d.cid); if (d.crow === 'open') go('campaigns/' + rc.id); else if (d.crow === 'dup') dupCampaign(rc); else if (d.crow === 'delete') askDelete(rc); return; }
    if (d.cmenu) {
      e.stopPropagation();
      if (d.cmenu === 'filter') return cmenu(t, filterMenu());
      if (d.cmenu === 'sort') return cmenu(t, `<div class="picker-label">SORT BY</div>${[['newest', 'Newest'], ['name', 'Name A–Z'], ['sent', 'Most sent']].map(([k, l]) => `<button class="picker-opt" data-csort="${k}">${radio(C.sort === k)}<span class="grow">${l}</span></button>`).join('')}`);
      if (d.cmenu === 'row') { const rc = CM(d.cid); return cmenu(t, `${K.mi(`data-crow="open" data-cid="${rc.id}"`, 'Open', icon.ext)}${K.mi(`data-crow="dup" data-cid="${rc.id}"`, 'Duplicate', icon.copy)}<div class="picker-sep"></div>${K.mi(`data-crow="delete" data-cid="${rc.id}"`, 'Delete', icon.trash, 'danger-opt', ['sending', 'active'].includes(rc.status), ['sending', 'active'].includes(rc.status) ? 'Pause it first' : '')}`); }
      if (d.cmenu === 'page') {
        const live = ['sending', 'active', 'scheduled', 'paused'].includes(c.status);
        return cmenu(t, `${K.mi('data-cact="dup"', 'Duplicate', icon.copy)}${c.stats && c.type === 'segment' ? K.mi('data-cact="export"', 'Export recipients (CSV)', ICON.down) : ''}<div class="picker-sep"></div>${live ? K.mi('data-cact="cancel"', c.status === 'scheduled' ? 'Cancel schedule' : 'Cancel campaign', I.x, 'danger-opt', false, c.type === 'api' ? 'Stops all API calls for good' : 'Stops sending for good') : K.mi('data-cact="delete"', 'Delete', icon.trash, 'danger-opt')}`);
      }
      if (d.cmenu === 'use') { const u = c.usecases[+d.i]; return cmenu(t, `${K.mi(`data-cact="use-edit" data-i="${d.i}"`, 'Edit', icon.edit)}<div class="picker-sep"></div>${K.mi(`data-cact="use-remove" data-i="${d.i}"`, 'Remove', icon.trash, 'danger-opt')}`); }
    }
    switch (d.cact) {
      case 'new': closePicker(); C.returnTo = null; C.form = null; C.useTpl = null; go('campaigns/new'); break;
      case 'show-attn': C.status = 'attention'; TPL.page(r); break;
      case 'show-all': case 'clear': C.status = ''; C.type = ''; C.query = ''; TPL.page(r); break;
      case 'sheet-close': if (e.target === t || t.tagName === 'BUTTON') closeSheet(false); break;
      case 'keep-editing': C.form._confirmClose = false; refreshSheet(true); break;
      case 'discard': closeSheet(true); break;
      case 'toggle-preview': C.preview = !C.preview; refreshSheet(true); break;
      case 'submit': submit(); break;
      case 'media-pick': { const tt = K.T(C.form.template); const ht = (tt.langs[C.form.lang] || tt.langs[0]).header.type; C.form.media = { image: 'diwali-banner.jpg', video: 'promo.mp4', document: 'price-list.pdf' }[ht]; refreshSheet(true); break; }
      case 'media-remove': C.form.media = ''; refreshSheet(true); break;
      case 'review-close': C.review = false; refreshSheet(true); break;
      case 'review-bg': if (e.target === t) { C.review = false; refreshSheet(true); } break;
      case 'confirm-send': save(); break;
      case 'edit': C.returnTo = null; go(`campaigns/${c.id}/edit`); break;
      case 'resend': dialog(`<div class="cm-head"><h2>Re-send to ${fmt(retryable(c))} people?</h2><button class="icon-btn" data-cact="dlg-close" aria-label="Close">${I.x}</button></div>
          <div class="cm-body"><p style="margin:0">Only people whose message failed for a reason that can clear up (sending limit, phone offline). The ${fmt(failedTotal(c) - retryable(c))} who aren’t on WhatsApp or opted out are skipped.</p><p class="chint" style="margin:10px 0 0">Cost ~${(retryable(c) * (PRICE[tplOf(c).category] || 0.0085)).toFixed(2)} credits.</p></div>
          <div class="cm-foot"><button class="btn btn-ghost" data-cact="dlg-close">Cancel</button><button class="btn btn-primary" data-cact="do-resend">Re-send to ${fmt(retryable(c))}</button></div>`); break;
      case 'do-resend': { const n = retryable(c); c.stats.failed -= n; c.stats.delivered += n; Object.keys(c.failures).forEach((k) => { if (FAIL_INFO[k].retry) delete c.failures[k]; }); closeDialog(); TPL.page(r); toast(`Re-sent to ${fmt(n)} people`); break; }
      case 'pause': c.prev = c.status; c.status = 'paused'; TPL.page(r); toast(`${c.name} paused`, { label: 'Undo', run: () => { c.status = c.prev; TPL.page(route()); } }); break;
      case 'resume': c.status = c.prev || (c.type === 'api' ? 'active' : c.stats ? 'sending' : 'scheduled'); TPL.page(r); toast(`${c.name} resumed`); break;
      case 'send-now': dialog(`<div class="cm-head"><h2>Send to ${fmt(seg(c.segment).count)} people now?</h2><button class="icon-btn" data-cact="dlg-close" aria-label="Close">${I.x}</button></div><div class="cm-body"><p style="margin:0">It was scheduled for ${esc(c.when)}. Sending now replaces the schedule.</p></div><div class="cm-foot"><button class="btn btn-ghost" data-cact="dlg-close">Cancel</button><button class="btn btn-primary" data-cact="do-send-now">Send now</button></div>`); break;
      case 'do-send-now': { const s = seg(c.segment); Object.assign(c, { status: 'sending', when: 'Today, ' + new Date().toTimeString().slice(0, 5), progress: 3, stats: { recipients: s.count, delivered: Math.round(s.count * 0.02), read: 0, replied: 0, failed: 0 } }); closeDialog(); C.tab[c.id] = 'results'; TPL.page(r); toast(`Sending to ${fmt(s.count)} people`); break; }
      case 'cancel': closePicker(); dialog(`<div class="cm-head"><h2>${c.status === 'scheduled' ? 'Cancel the schedule?' : `Cancel ${esc(c.name)}?`}</h2><button class="icon-btn" data-cact="dlg-close" aria-label="Close">${I.x}</button></div>
          <div class="cm-body"><p style="margin:0">${c.type === 'api' ? 'Every API call for this campaign will be refused for good, and its keys stop working. Pause instead if you might need it again.' : c.status === 'scheduled' ? 'Nothing will be sent. You can duplicate it later to send again.' : 'Messages not sent yet won’t go out. Messages already sent stay delivered.'}</p></div>
          <div class="cm-foot"><button class="btn btn-ghost" data-cact="dlg-close">Keep it</button><button class="btn btn-danger-solid" data-cact="do-cancel">${c.status === 'scheduled' ? 'Cancel schedule' : 'Cancel campaign'}</button></div>`); break;
      case 'do-cancel': c.status = 'cancelled'; if (c.api) c.api.keys = []; closeDialog(); TPL.page(r); toast(`${c.name} cancelled`); break;
      case 'delete': closePicker(); askDelete(c); break;
      case 'do-delete': { const id = t.dataset.id; const i = campaigns.findIndex((x) => x.id === id); const gone = campaigns.splice(i, 1)[0]; closeDialog(); go('campaigns'); if (!route().a) TPL.page(route()); toast(`${gone.name} deleted`, { label: 'Undo', run: () => { campaigns.splice(i, 0, gone); TPL.page(route()); } }); break; }
      case 'dlg-close': closeDialog(); break;
      case 'dlg-bg': if (e.target === t) closeDialog(); break;
      case 'dup': closePicker(); dupCampaign(c); break;
      case 'export': closePicker(); toast('Recipients exported (CSV)'); break;
      case 'copy': navigator.clipboard?.writeText(t.dataset.copy).catch(() => {}); toast('Copied'); break;
      case 'copy-code': navigator.clipboard?.writeText(codeSample(c).replace(/&quot;/g, '"')).catch(() => {}); toast('Copied'); break;
      case 'dl': toast(`${t.dataset.what} downloaded`); break;
      case 'open-convo': toast('Opens the conversation in Conversations'); break;
      case 'manage-keys': toast('Opens Settings → API keys (all keys in this workspace)'); break;
      case 'spec-preview': C.specOpen = !C.specOpen; { const sc = [document.scrollingElement, ...document.querySelectorAll('main, .main, .content, #page')].filter(Boolean).map((el) => [el, el.scrollTop]); TPL.page(r); sc.forEach(([el, y]) => { el.scrollTop = y; }); } break;
      case 'copy-spec': navigator.clipboard?.writeText(importSpec(c, C.specMode || 'postman')).catch(() => {}); toast('Copied'); break;
      case 'new-key': dialog(`<div class="cm-head"><h2>Create API key</h2><button class="icon-btn" data-cact="dlg-close" aria-label="Close">${I.x}</button></div>
          <div class="cm-body cform"><label class="field"><span class="flabel">Name<span class="req">*</span></span><input class="input" id="ck-name" placeholder="e.g. Shopify production"><span class="hint">Shown in the key list and the audit log.</span></label>
          <div class="field"><span class="flabel">Expires</span><div class="seg-pick small"><button type="button" class="on" data-ckexp="never">Never</button><button type="button" data-ckexp="90">90 days</button><button type="button" data-ckexp="30">30 days</button></div></div>
          <div class="cnote">${icon.lock}<span>This key can only send messages for <b>${esc(c.name)}</b>. Nothing else in your workspace.</span></div></div>
          <div class="cm-foot"><button class="btn btn-ghost" data-cact="dlg-close">Cancel</button><button class="btn btn-primary" data-cact="do-key">Create key</button></div>`); break;
      case 'do-key': { const nm = ($('#ck-name').value || '').trim(); if (!nm) { $('#ck-name').classList.add('invalid'); $('#ck-name').nextElementSibling.className = 'err'; $('#ck-name').nextElementSibling.textContent = 'Add a name.'; $('#ck-name').focus(); return; }
        const secret = 'tars_sk_' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 14); c.api.keys.push({ name: nm, prefix: secret.slice(0, 12), used: 'never' });
        dialog(`<div class="cm-head"><h2>Copy your key</h2></div><div class="cm-body"><p style="margin:0 0 10px">This is the only time it’s shown. Store it somewhere safe, like your server’s environment variables.</p><div class="cendpoint"><code class="mono">${secret}</code><button class="icon-btn" data-cact="copy" data-copy="${secret}" aria-label="Copy key">${icon.copy}</button></div></div><div class="cm-foot"><button class="btn btn-primary" data-cact="key-done">I’ve copied it</button></div>`); break; }
      case 'key-done': closeDialog(); TPL.page(r); toast('Key created'); break;
      case 'revoke': { const k = c.api.keys[+t.dataset.i]; dialog(`<div class="cm-head"><h2>Revoke ${esc(k.name)}?</h2><button class="icon-btn" data-cact="dlg-close" aria-label="Close">${I.x}</button></div><div class="cm-body"><p style="margin:0">Requests using this key will fail straight away. ${c.api.keys.length === 1 ? 'With no keys left, the template and number unlock.' : ''}</p></div><div class="cm-foot"><button class="btn btn-ghost" data-cact="dlg-close">Cancel</button><button class="btn btn-danger-solid" data-cact="do-revoke" data-i="${t.dataset.i}">Revoke key</button></div>`); break; }
      case 'do-revoke': { const k = c.api.keys.splice(+t.dataset.i, 1)[0]; closeDialog(); TPL.page(r); toast(`${k.name} revoked`); break; }
      case 'run-test': { const to = ($('#ct-to').value || '').trim(); C.testTo = to; C.testParams = [...document.querySelectorAll('[data-ctparam]')].map((x) => x.value); C.testResult = /^\+\d[\d\s]{7,}$/.test(to) ? { to } : { bad: 'to' }; TPL.page(r); break; }
      case 'use-toggle': { const u = c.usecases[+t.dataset.i]; u.on = !u.on; TPL.page(r); toast(`${u.name} turned ${u.on ? 'on' : 'off'}`); break; }
      case 'use-remove': { closePicker(); const i = +t.dataset.i; const u = c.usecases[i]; dialog(`<div class="cm-head"><h2>Remove ${u.name}?</h2><button class="icon-btn" data-cact="dlg-close" aria-label="Close">${I.x}</button></div><div class="cm-body"><p style="margin:0">Requests that name <code>${u.name}</code> will be refused. To stop it for a while instead, turn it off.</p></div><div class="cm-foot"><button class="btn btn-ghost" data-cact="dlg-close">Cancel</button><button class="btn btn-danger-solid" data-cact="do-use-remove" data-i="${i}">Remove</button></div>`); break; }
      case 'do-use-remove': { const u = c.usecases.splice(+t.dataset.i, 1)[0]; closeDialog(); TPL.page(r); toast(`${u.name} removed`); break; }
      case 'new-use': case 'use-edit': { closePicker(); const u = d.cact === 'use-edit' ? c.usecases[+t.dataset.i] : null; const opts = approved(c.account);
        dialog(`<div class="cm-head"><h2>${u ? `Edit ${u.name}` : 'Add usecase'}</h2><button class="icon-btn" data-cact="dlg-close" aria-label="Close">${I.x}</button></div>
          <div class="cm-body cform"><label class="field"><span class="flabel">Name<span class="req">*</span></span><input class="input mono" id="cu-name" value="${u ? u.name : ''}" placeholder="payment_due" ${u && u.used ? 'disabled' : ''}><span class="hint">${u && u.used ? 'Can’t change — your system already sends it.' : 'Your system sends this name. Lowercase and underscores.'}</span></label>
          <label class="field"><span class="flabel">Template<span class="req">*</span></span><select class="select" id="cu-tpl">${opts.map((x) => `<option value="${x.id}" ${u && u.template === x.id ? 'selected' : ''}>${x.name} · ${x.category}</option>`).join('')}</select></label></div>
          <div class="cm-foot"><button class="btn btn-ghost" data-cact="dlg-close">Cancel</button><button class="btn btn-primary" data-cact="do-use" data-i="${u ? t.dataset.i : ''}">${u ? 'Save' : 'Add usecase'}</button></div>`); break; }
      case 'do-use': { const nm = ($('#cu-name').value || '').trim().toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, ''); if (!nm) { $('#cu-name').classList.add('invalid'); $('#cu-name').focus(); return; }
        const tpl = $('#cu-tpl').value; if (t.dataset.i !== '') { Object.assign(c.usecases[+t.dataset.i], { name: c.usecases[+t.dataset.i].used ? c.usecases[+t.dataset.i].name : nm, template: tpl }); toast('Saved'); } else { c.usecases.push({ name: nm, template: tpl, on: true, used: false }); toast(`${nm} added`); }
        closeDialog(); TPL.page(r); break; }
    }
  });
  function refill() { const trig = document.querySelector('[data-cmenu="filter"]'); if (!trig) return; closePicker(); trig.click(); }
  function filterMenu() {
    const inAcc = campaigns.filter((c) => c.account === K.S.account);
    const cnt = (fn) => inAcc.filter(fn).length;
    return `<div class="picker-label">STATUS</div>${[['', 'Any'], ['draft', 'Draft'], ['scheduled', 'Scheduled'], ['active', 'Active'], ['paused', 'Paused'], ['completed', 'Completed'], ['failed', 'Failed'], ['cancelled', 'Cancelled']].map(([v, l]) => `<button class="picker-opt" data-cf-status="${v}">${radio(C.status === v)}<span class="grow">${l}</span>${v ? `<span class="small">${cnt((c) => STATUS[c.status][2] === v)}</span>` : ''}</button>`).join('')}
      <div class="picker-sep"></div><div class="picker-label">SENDS</div>${[['', 'Any'], ['segment', 'Audience'], ['api', 'Webhook']].map(([v, l]) => `<button class="picker-opt" data-cf-type="${v}">${radio(C.type === v)}<span class="grow">${l}</span>${v ? `<span class="small">${cnt((c) => c.type === v)}</span>` : ''}</button>`).join('')}`;
  }
  function dupCampaign(c) {
    C.useTpl = null; C.returnTo = route().a ? 'campaigns/' + route().a : 'campaigns';
    const f = newForm(c); f.mode = 'new'; delete f.id; f.name = c.name + ' copy'; f.when = 'now';
    C.form = Object.assign(f, { _route: 'new', _init: '' }); go('campaigns/new');
  }
  function askDelete(c) {
    dialog(`<div class="cm-head"><h2>Delete ${esc(c.name)}?</h2><button class="icon-btn" data-cact="dlg-close" aria-label="Close">${I.x}</button></div><div class="cm-body"><p style="margin:0">Its results and recipient list are removed too.</p></div><div class="cm-foot"><button class="btn btn-ghost" data-cact="dlg-close">Cancel</button><button class="btn btn-danger-solid" data-cact="do-delete" data-id="${c.id}">Delete</button></div>`);
  }
  // Body fields: progressive disclosure, toggled in place (no re-render)
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-keystoggle]'); if (!b) return; const box = b.closest('.ckeys'); const open = !box.classList.contains('open'); (C.keysOpen = C.keysOpen || {})[box.dataset.keys] = open; box.classList.toggle('open', open); b.setAttribute('aria-expanded', open); });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-bftoggle]'); if (!b) return; const card = b.closest('.cfcard'); C.bfOpen = !card.classList.contains('open'); card.classList.toggle('open', C.bfOpen); b.setAttribute('aria-expanded', C.bfOpen); });
  // Donut: hover a slice or legend row → highlight it, show its count in the middle
  const dnHover = (e) => {
    const dn = e.target.closest && e.target.closest('.dn'); if (!dn) return;
    const el = e.target.closest('[data-dk]'); const k = el ? el.dataset.dk : '';
    dn.classList.toggle('hov', !!k);
    dn.querySelectorAll('[data-dk]').forEach((x) => x.classList.toggle('on', x.dataset.dk === k));
    const mid = dn.querySelector('.dn-mid');
    mid.innerHTML = k ? `<b>${el.dataset.dn}</b><span>${el.dataset.dl}</span>` : `<b>${mid.dataset.b}</b><span>${mid.dataset.s}</span>`;
  };
  ['mouseover', 'focusin'].forEach((t) => document.addEventListener(t, dnHover));
  document.addEventListener('mouseleave', (e) => { if (e.target.classList && e.target.classList.contains('dn')) dnHover({ target: e.target }); }, true);
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-ckexp]'); if (!b) return; b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); });

  document.addEventListener('input', (e) => {
    if (route().name !== 'campaigns') return;
    const t = e.target;
    if (t.dataset && t.dataset.ctparam !== undefined) {
      const c = CM(route().a); const tp = K.T(testTpl(c)); const vals = [...document.querySelectorAll('[data-ctparam]')].map((x) => x.value);
      const side = $('#cside'); if (side) side.innerHTML = K.phone(Object.assign({}, tp.langs[0], { samples: vals }), c.account); return;
    }
    if (t.id === 'cq') { C.query = t.value; const pos = t.selectionStart; TPL.page(route()); const q = $('#cq'); q.focus(); q.setSelectionRange(pos, pos); return; }
    const f = C.form; if (!f) return;
    if (t.id === 'cf-name') f.name = t.value;
    else if (t.id.startsWith('cf-vval-')) { f.vars[+t.id.slice(8)] = t.value; const pv = $('.tfloat'); if (pv) pv.innerHTML = K.phone(prevLang(f, K.T(f.template)), f.account); t.classList.remove('invalid'); }
    else if (t.id.startsWith('cf-vfb-')) f.vfb[+t.id.slice(7)] = t.value;
    else if (t.id === 'cf-uc') f.ucName = t.value.replace(/[^a-zA-Z0-9_]/g, '_');
    else if (t.id === 'cf-date') f.date = t.value;
    else if (t.id === 'cf-time') f.time = t.value;
    else return;
    if (f._confirmClose) { f._confirmClose = false; refreshSheet(true); return; }
    if (f.touched && t.id === 'cf-name') { t.classList.toggle('invalid', !f.name.trim()); const sp = t.nextElementSibling; sp.className = f.name.trim() ? 'hint' : 'err'; sp.textContent = f.name.trim() ? 'Only your team sees this.' : 'Add a name.'; }
    refreshSheet(false);
  });
  document.addEventListener('keydown', (e) => {
    if (route().name !== 'campaigns') return;
    const m = document.querySelector('.tdd-menu');
    if (m && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); const os = [...m.querySelectorAll('.picker-opt')]; const i = os.indexOf(document.activeElement); os[(i + (e.key === 'ArrowDown' ? 1 : -1) + os.length) % os.length]?.focus(); return; }
    const row = e.target.closest && e.target.closest('.crow.tbody');
    if (row && e.target === row) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); row.click(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const sib = e.key === 'ArrowDown' ? row.nextElementSibling : row.previousElementSibling; if (sib && sib.classList.contains('tbody')) { sib.focus(); sib.scrollIntoView({ block: 'nearest' }); } }
      return;
    }
    if (e.key !== 'Escape') return;
    if (document.querySelector('.picker')) { closePicker(); return; }
    if (C.review) { C.review = false; refreshSheet(true); return; }
    if ($('#overlay .modal') && !C.form) { closeDialog(); return; }
    if (C.form) { if (C.form._confirmClose) { C.form._confirmClose = false; refreshSheet(true); } else closeSheet(false); return; }
    const r = route(); if (r.a && !(e.target.closest && e.target.closest('input, textarea'))) go('campaigns');
  });
  document.addEventListener('scroll', (e) => { if (document.querySelector('.tdd-menu') && !(e.target.closest && e.target.closest('.tdd-menu'))) closePicker(); }, true);

  if (route().name === 'campaigns') render();
})();
