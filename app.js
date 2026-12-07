/* WhatsApp numbers — redesign prototype (vanilla JS, hash-routed) */

// ---------- Icons ----------
const I = {
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  more: '<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  warn: '<svg viewBox="0 0 24 24"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>',
  chevL: '<svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>',
  chevR2: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  enter: '<svg viewBox="0 0 24 24"><path d="M20 4v7a4 4 0 0 1-4 4H4"/><path d="m9 10-5 5 5 5"/></svg>',
  alert: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
  updown: '<svg viewBox="0 0 24 24" class="ud"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>',
  filter: '<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/></svg>',
  sort: '<svg viewBox="0 0 24 24"><path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="m21 8-4-4-4 4"/><path d="M17 4v16"/></svg>',
  refresh: '<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/></svg>',
};

// ---------- Data ----------
const AGENTS = ['Support Bot', 'Lead Qualifier', 'Payments Bot', 'FAQ Bot', 'Booking Agent'];
const MAX_TAGS = 5;

const ISSUES = {
  expired: { status: 'cant', reason: 'Facebook access expired', fix: 'Reconnect', detail: 'Access ended on 28 Nov, so Meta stopped accepting messages from this number.', primary: 'Reconnect with Facebook', secondary: 'Why did this happen?' },
  verify: { status: 'cant', reason: "Meta couldn't register this number", fix: 'Verify in Meta', detail: 'Meta needs this number verified again before it can send. Verify it in WhatsApp Manager, then try again.', primary: 'Sync from Meta', primaryIcon: 'refresh', secondary: 'WhatsApp Manager ↗', secondaryHref: 'https://business.facebook.com/wa/manage/phone-numbers/' },
  expiring: { status: 'action', reason: 'Access expires in 3 days', fix: 'Refresh access', detail: "Automatic refresh failed. Refresh now so sending isn't interrupted.", primary: 'Refresh access', secondary: null },
  setup: { status: 'action', reason: 'Setup incomplete on 360dialog', fix: 'Finish setup', detail: '360dialog still needs a step from you. Sending works for now but may stop.', primary: 'Finish setup on 360dialog ↗', secondary: 'Contact support' },
};

let numbers = [
  { id: 'onb', alias: 'Onboarding', phone: '+1 555 481 7791', provider: 'Meta', labels: ['Onboarding'], agent: null, issue: 'expired', quality: 'High', limit: 1000, verifiedName: 'Tars Onboarding', pnid: '116064119712279', waba: 'Tars Sandbox WABA',
    camps: [{ n: 'Welcome series', t: 'Audience · scheduled 5 Dec' }, { n: 'Order updates', t: 'Webhook' }] },
  { id: 'test', alias: 'Test Number', phone: '+1 555 157 0347', provider: 'Meta', labels: [], agent: null, issue: 'verify', quality: null, limit: null, verifiedName: null, pnid: '116064119734410', waba: 'Tars Sandbox WABA', camps: [] },
  { id: 'promo', alias: 'Promotions', phone: '+1 555 015 1790', provider: 'Meta', labels: ['Marketing'], agent: 'Lead Qualifier', issue: 'expiring', quality: 'Medium', limit: 10000, verifiedName: 'Tars Offers', pnid: '116064119790021', waba: 'Tars Marketing WABA',
    camps: [{ n: 'Diwali offer', t: 'Audience · scheduled 8 Dec' }] },
  { id: 'coll', alias: 'Collections', phone: '+1 555 452 7940', provider: '360dialog', labels: ['Finance'], agent: 'Payments Bot', issue: 'setup', quality: 'High', limit: 1000, verifiedName: 'Tars Billing', pnid: '116064119755502', waba: '—',
    camps: [{ n: 'Payment reminders', t: 'Webhook' }] },
  { id: 'sup', delivery: 'elsewhere', alias: 'Support IN', phone: '+91 87921 49773', provider: '360dialog', labels: ['Support', 'India'], agent: 'Support Bot', issue: null, quality: 'High', limit: 100000, verifiedName: 'Tars Support', pnid: '116064119700117', waba: 'Tars India WABA',
    camps: [{ n: 'Order updates', t: 'Webhook' }, { n: 'Delivery OTP', t: 'Use case' }, { n: 'Feedback survey', t: 'Audience · scheduled 6 Dec' }] },
  { id: 'sales', alias: 'Sales US', phone: '+1 555 643 8438', provider: 'Meta', labels: ['Sales', 'US'], agent: null, issue: null, quality: 'High', limit: 1000, verifiedName: null, pnid: '116064119722798', waba: 'Tars Sandbox WABA', camps: [] },
];

const SORTS = { status: 'Status', name: 'Name A–Z', added: 'Recently added', limit: 'Daily limit', campaigns: 'Most used' };
const SORT_FN = {
  name: (a, b) => a.alias.localeCompare(b.alias),
  added: (a, b) => numbers.indexOf(b) - numbers.indexOf(a),
  limit: (a, b) => (b.limit || 0) - (a.limit || 0),
  campaigns: (a, b) => b.camps.length - a.camps.length,
};

// ---------- UI state ----------
const ui = { campsOpen: true, filter: 'all', query: '', labels: [], provider: '', agentF: '', sort: 'status', moveCtx: null, keyError: '', checking: false };

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const statusOf = (n) => (n.issue ? ISSUES[n.issue].status : 'ok');
const STATUS = { cant: { label: "Can't send", dot: 'var(--red-dot)' }, action: { label: 'Action needed', dot: 'var(--amber-dot)' }, ok: { label: 'Working', dot: 'var(--green-dot)' } };
const QDOT = { High: 'var(--green-dot)', Medium: 'var(--amber-dot)', Low: 'var(--red-dot)' };
const fmtLimitLong = (l) => (l == null ? '—' : l.toLocaleString('en-US') + ' people');
const byAgent = (a) => numbers.find((n) => n.agent === a);
const reasonOf = (n) => (n.issue ? ISSUES[n.issue].reason : n.agent ? '' : 'Ready — no agent assigned');


// ---------- Manual save (draft of Name + Tags) ----------
function draftOf(n) { return ui.draft && ui.draft.id === n.id ? ui.draft : { id: n.id, alias: n.alias, labels: [...n.labels], agent: n.agent }; }
function ensureDraft(n) { if (!ui.draft || ui.draft.id !== n.id) ui.draft = { id: n.id, alias: n.alias, labels: [...n.labels], agent: n.agent }; return ui.draft; }
function isDirty(n) { const d = ui.draft; if (!n || !d || d.id !== n.id) return false; return d.alias !== n.alias || d.labels.join('|') !== n.labels.join('|'); }
function footHTML(n) {
  const dirty = isDirty(n);
  const msg = dirty ? (ui.warnUnsaved ? 'Save or discard your changes first' : 'Unsaved changes') : (ui.justSaved ? 'All changes saved' : '');
  return `<div class="drawer-foot ${dirty ? 'dirty' : ''} ${ui.warnUnsaved && dirty ? 'warn' : ''}" id="dfoot">
    <span class="df-state">${!dirty && ui.justSaved ? I.check : ''}${msg}</span>
    <button class="btn btn-ghost btn-sm" data-act="discard" ${dirty ? '' : 'disabled'}>Discard</button>
    <button class="btn btn-primary btn-sm" data-act="save" ${dirty ? '' : 'disabled'}>Save changes</button>
  </div>`;
}
function updateFoot() { const n = currentNum(); const f = $('#dfoot'); if (n && f) f.outerHTML = footHTML(n); }

// Slide the panel out (mirror of its slide-in), then navigate
function closeDrawer(after) {
  const dr = $('.drawer');
  if (!dr || dr.classList.contains('closing')) { go(''); after && after(); return; }
  dr.classList.add('closing'); $('.scrim')?.classList.add('closing');
  setTimeout(() => { go(numbers.length ? '' : 'empty'); after && after(); }, 140);
}

// ---------- Router ----------
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const parts = h.split('/').filter(Boolean);
  return { name: parts[0] || 'list', a: parts[1], b: parts[2] };
}
const go = (path) => { location.hash = '#/' + path; };

// ---------- Page ----------
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function campaignPage(r) {
  const n = numbers.find((x) => x.id === r.b);
  const c = numbers.flatMap((x) => x.camps.map((cc) => ({ ...cc, num: x }))).find((cc) => slug(cc.n) === r.a && (!n || cc.num === n));
  if (!c) return '<p class="muted">Campaign not found.</p>';
  const type = c.t.split(' ·')[0];
  const st = statusOf(c.num) === 'cant' ? ['cant', 'Paused'] : c.t.includes('scheduled') ? ['sched', 'Scheduled'] : ['ok', 'Active'];
  return `
    <a class="back-link" href="#/number/${c.num.id}">${I.chevL}Back to ${esc(c.num.alias)}</a>
    <div class="page-head">
      <div><div class="title-line"><h1>${esc(c.n)}</h1><span class="pill ${st[0]}">${st[1]}</span></div><p>${type} campaign · sends from ${esc(c.num.alias)} (${c.num.phone})</p></div>
      <div class="head-actions"><button class="btn btn-secondary">Edit</button></div>
    </div>
    <section class="camp-placeholder">
      <div class="empty-icon"><svg viewBox="0 0 24 24"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg></div>
      <h2>Campaign page</h2>
      <p>This is where the campaign's details and analytics will live. We'll design it in the Templates &amp; Campaigns round.</p>
    </section>`;
}

function renderPage() {
  const r = route();
  const page = $('#page');
  if (r.name === 'templates' || r.name === 'campaigns') { window.TPL && TPL.page(r); return; }
  document.querySelector('.app').classList.remove('in-campaigns');
  if (r.name === 'campaign') { page.innerHTML = campaignPage(r); return; }
  const isEmpty = r.name === 'empty';
  page.innerHTML = `
    <div class="page-head">
      <div><h1>WhatsApp</h1><p>Numbers your agents reply on and your campaigns send from.</p></div>
      ${isEmpty ? '' : `<div class="head-actions">
        <span class="small muted">Synced from Meta <span id="synced">2 min ago</span> · <button class="link-btn" data-act="sync">Sync now</button></span>
        <button class="btn btn-primary" data-act="connect">${I.plus}Connect number</button>
      </div>`}
    </div>
    ${isEmpty ? emptyState() : listView()}`;
}

function emptyState() {
  return `<section class="empty">
    <div class="empty-icon">${I.chat}</div>
    <h2>Connect your first WhatsApp number</h2>
    <p>Your agents reply to customers on it, and your campaigns send from it. It takes about 2–5 minutes.</p>
    <button class="btn btn-primary" data-act="connect" style="margin-top:6px">Connect number</button>
    <div class="empty-steps">
      <div class="empty-step"><b>1 · Connect</b>Through Meta directly or with a 360dialog API key.</div>
      <div class="empty-step"><b>2 · Assign an agent</b>The agent replies to every message on the number.</div>
      <div class="empty-step"><b>3 · Send campaigns</b>Create templates and send them to your audiences.</div>
    </div>
  </section>`;
}

function listView() {
  const q = ui.query.trim().toLowerCase();
  const match = (n) => (!q || [n.alias, n.phone, n.agent, ...n.labels].join(' ').toLowerCase().includes(q))
    && (!ui.labels.length || ui.labels.some((l) => n.labels.includes(l)))
    && (!ui.provider || n.provider === ui.provider)
    && (!ui.agentF || (ui.agentF === 'yes' ? !!n.agent : !n.agent));
  const filterCount = ui.labels.length + (ui.provider ? 1 : 0) + (ui.agentF ? 1 : 0);
  const filtersOn = q || filterCount;
  const visible = numbers.filter(match);
  const count = (k) => visible.filter((n) => statusOf(n) === k).length;
  const tabs = [['all', 'All numbers', 'var(--primary)', visible.length], ['cant', "Can't send", STATUS.cant.dot, count('cant')], ['action', 'Action needed', STATUS.action.dot, count('action')], ['ok', 'Working', STATUS.ok.dot, count('ok')]];

  const inTabAll = visible.filter((n) => ui.filter === 'all' || statusOf(n) === ui.filter);
  // Numbers created in this session are pinned to the top, newest first
  const fresh = inTabAll.filter((n) => n.createdAt).sort((a, b) => b.createdAt - a.createdAt);
  const inTab = inTabAll.filter((n) => !n.createdAt);
  const groups = ui.sort === 'status'
    ? ['cant', 'action', 'ok'].map((k) => ({ k, rows: inTab.filter((n) => statusOf(n) === k) })).filter((g) => g.rows.length)
    : (inTab.length ? [{ k: null, rows: [...inTab].sort(SORT_FN[ui.sort]) }] : []);
  if (fresh.length) groups.unshift({ k: null, rows: fresh });

  const shown = groups.reduce((a, g) => a + g.rows.length, 0);

  return `
    <div class="toolbar">
      <div class="tabs" role="tablist" aria-label="Filter by status">
        ${tabs.map(([k, l, d, c]) => `<button class="tab ${ui.filter === k ? 'on' : ''}" role="tab" aria-selected="${ui.filter === k}" data-filter="${k}"><span class="dot" style="background:${d}"></span>${l}<span class="count">${c}</span></button>`).join('')}
      </div>
      <div class="tools">
        <label class="search">${I.search}<input id="q" type="search" placeholder="Search numbers or tags" value="${esc(ui.query)}" aria-label="Search numbers"></label>
        <button class="drop ${filterCount ? 'active' : ''}" data-menu="filter" aria-haspopup="true">${I.filter}${filterCount ? `Filter · ${filterCount}` : 'Filter'}</button>
        <button class="drop ${ui.sort !== 'status' ? 'active' : ''}" data-menu="sort" aria-haspopup="true">${I.sort}Sort by: ${SORTS[ui.sort]}</button>
        ${filtersOn ? '<button class="link-btn" data-act="clear-filters" style="padding:0 4px">Clear</button>' : ''}
      </div>
    </div>
    <div class="table-wrap"><div class="table">
      <div class="row head"><span>Number</span><span>Agent</span><span>Status</span><span></span></div>
      ${groups.length ? groups.map((g) => `
        ${g.rows.map(rowHTML).join('')}`).join('') : `<div style="padding:40px;text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center" class="muted">No numbers match these filters.<button class="link-btn" data-act="clear-filters">Clear filters</button></div>`}
      <div class="table-foot">
        <div class="tf-left"><span>Showing ${shown ? 1 : 0}–${shown} of ${shown}</span><span>Rows per page</span><select class="rpp" aria-label="Rows per page"><option>10</option><option>25</option><option selected>50</option></select></div>
        <div class="pager"><button class="pg" aria-label="Previous page" disabled>${I.chevL}</button><button class="pg on" aria-current="page">1</button><button class="pg" aria-label="Next page" disabled>${I.chevR2}</button></div>
      </div>
    </div></div>`;
}

function rowHTML(n) {
  const st = statusOf(n);
  const iss = n.issue ? ISSUES[n.issue] : null;
  const used = n.camps.length ? `${n.camps.length} campaign${n.camps.length > 1 ? 's' : ''}` : 'No campaigns';
  const isFresh = n.createdAt && Date.now() - n.createdAt < 3000;
  return `<div class="row body ${st} ${isFresh ? 'fresh' : ''}" data-open="${n.id}">
    <div class="num">
      <div class="num-top"><span class="alias">${esc(n.alias)}</span>${n.createdAt ? '<span class="new-badge">New</span>' : ''}${n.labels.map((l) => `<span class="label-chip">${esc(l)}</span>`).join('')}</div>
      <div class="num-sub"><span>${n.phone}</span><span>·</span><span>${n.provider}</span><span>·</span><span>${used}</span></div>
    </div>
    <div>
      <button class="agent-select ${n.agent ? '' : 'is-empty'}" data-pick="${n.id}" aria-haspopup="true">
        ${n.agent ? `<span class="agent-av">${n.agent[0]}</span><span class="agent-name">${esc(n.agent)}</span>` : `<span class="agent-name">${I.plus}Assign agent</span>`}
        ${I.updown}
      </button>
    </div>
    <div class="status-text">
      ${reasonOf(n)
        ? `<span class="tip-wrap" tabindex="0" aria-label="${STATUS[st].label}: ${esc(reasonOf(n))}"><span class="pill ${st}">${STATUS[st].label}</span>
            <span class="tip" role="tooltip"><b>${reasonOf(n)}</b>${iss ? `<span>${iss.detail}</span><span class="tip-cta">${iss.fix} →</span>` : '<span>Assign an agent so customers get replies.</span>'}</span></span>`
        : `<span class="pill ${st}">${STATUS[st].label}</span>`}
    </div>
    <button class="icon-btn" aria-label="More actions for ${esc(n.alias)}" aria-haspopup="menu" data-rowmenu="${n.id}" data-stop>${I.more}</button>
  </div>`;
}

// ---------- Overlay (drawer / modals) ----------
let lastOverlayKey = '';
let lastRouteName = '';
// When a dialog is opened from the panel, keep the panel on screen underneath it.
function panelUnder(ret) {
  if (!ret || !ret.startsWith('number/')) return '';
  const [, id, tab] = ret.split('/');
  const n = numbers.find((x) => x.id === id);
  if (!n) return '';
  return `<div class="scrim still"></div>${drawerHTML(n, tab === 'connection' ? 'connection' : 'overview').replace('<aside class="drawer"', '<aside class="drawer still" aria-hidden="true"')}`;
}
const DIALOG = '<div class="scrim scrim-top"></div><div class="modal-wrap modal-top" data-act="close-bg">';
function renderOverlay() {
  const r = route();
  queueMicrotask(() => { lastRouteName = r.name; });
  if (['templates', 'campaigns'].includes(r.name)) return; // templates.js owns the overlay here
  const ov = $('#overlay');
  const key = r.name + '/' + (r.a || '');
  ov.classList.toggle('static', key === lastOverlayKey);
  lastOverlayKey = ['number', 'connect', 'move'].includes(r.name) ? key : '';
  if (r.name === 'number') {
    const n = numbers.find((x) => x.id === r.a);
    if (!n) { ov.innerHTML = ''; return; }
    const back = ['agent', 'move', 'remove', 'restore', 'copykey'].includes(lastRouteName);
    ov.innerHTML = `<div class="scrim${back ? ' still' : ''}" data-act="close"></div>${drawerHTML(n, r.b === 'connection' ? 'connection' : 'overview').replace('<aside class="drawer"', back ? '<aside class="drawer still"' : '<aside class="drawer"')}`;
  } else if (r.name === 'connect') {
    ov.innerHTML = `<div class="scrim"></div><div class="modal-wrap" data-act="close-bg"><div class="modal modal-sm" role="dialog" aria-modal="true">${connectHTML(+r.a === 3 ? 3 : 1)}</div></div>`;
    const inp = $('#apikey'); if (inp && (r.a !== '1' || ui.choice === '360')) inp.focus({ preventScroll: true });
  } else if (r.name === 'copykey') {
    const c = ui.copyCtx; const n = c && numbers.find((x) => x.id === c.num);
    if (!n) { ov.innerHTML = ''; return; }
    const what = n.provider === '360dialog' ? '360dialog API key' : 'API key';
    ov.innerHTML = `${panelUnder(c.ret)}${DIALOG}<div class="modal modal-sm mv-modal" role="alertdialog" aria-modal="true" aria-labelledby="ckTitle">
      <div class="cm-head"><div><h2 id="ckTitle">Copy the ${what}?</h2><p>${esc(n.alias)} · ${n.phone}</p></div><button class="icon-btn" aria-label="Close" data-act="close">${I.x}</button></div>
      <div class="cm-body"><p class="rs-text">This copies the live API key for <b>${n.phone}</b> to your clipboard — it is never shown on screen. Anyone holding it can send and receive on this number, and the copy is recorded in your audit log.</p></div>
      <div class="cm-foot"><button class="btn btn-ghost" data-act="close">Cancel</button><button class="btn btn-primary" data-act="do-copykey">Copy key</button></div>
    </div></div>`;
  } else if (r.name === 'restore') {
    const c = ui.restoreCtx; const n = c && numbers.find((x) => x.id === c.num);
    if (!n) { ov.innerHTML = ''; return; }
    ov.innerHTML = `${panelUnder(c.ret)}${DIALOG}<div class="modal modal-sm mv-modal" role="alertdialog" aria-modal="true" aria-labelledby="rsTitle">
      <div class="cm-head"><div><h2 id="rsTitle">Point this number to Tars?</h2><p>${n.phone} · via ${n.provider}</p></div><button class="icon-btn" aria-label="Close" data-act="close">${I.x}</button></div>
      <div class="cm-body"><p class="rs-text">Incoming messages to <b>${n.phone}</b> will be delivered to Tars. If another system is receiving them today, that stops. Sending is unaffected, and you can do this again at any time.</p></div>
      <div class="cm-foot"><button class="btn btn-ghost" data-act="close">Cancel</button><button class="btn btn-primary" data-act="do-restore">Point to Tars</button></div>
    </div></div>`;
  } else if (r.name === 'agent') {
    const c = ui.agentCtx; const n = c && numbers.find((x) => x.id === c.num);
    if (!n || !n.agent) { ov.innerHTML = ''; return; }
    ov.innerHTML = `${panelUnder(c.ret)}${DIALOG}<div class="modal modal-sm mv-modal" role="alertdialog" aria-modal="true" aria-labelledby="agTitle">${agentChangeHTML(n, c.to)}</div></div>`;
  } else if (r.name === 'remove') {
    const n = numbers.find((x) => x.id === r.a);
    if (!n) { ov.innerHTML = ''; return; }
    ov.innerHTML = `${panelUnder(ui.removeReturn)}${DIALOG}<div class="modal modal-sm mv-modal" role="alertdialog" aria-modal="true" aria-labelledby="rmTitle">${removeHTML(n)}</div></div>`;
  } else if (r.name === 'move') {
    if (!ui.moveCtx || !byAgent(ui.moveCtx.agent)) {
      const to = numbers.find((n) => n.id === 'promo') || numbers[0];
      const agent = AGENTS.find((a) => byAgent(a) && byAgent(a) !== to);
      if (!agent) { ov.innerHTML = ''; return; }
      ui.moveCtx = { agent, to: to.id, replacement: null };
    }
    ov.innerHTML = `${panelUnder(ui.moveReturn)}${DIALOG}<div class="modal modal-sm mv-modal" role="dialog" aria-modal="true">${moveHTML()}</div></div>`;
  } else {
    ov.innerHTML = '';
  }
}

function drawerHTML(n, tab) {
  const dr = draftOf(n);
  const st = statusOf(n);
  const iss = n.issue ? ISSUES[n.issue] : null;
  const campPill = (c) => (st === 'cant' ? '<span class="pill cant" style="font-size:11px">Paused</span>' : c.t.includes('scheduled') ? '<span class="pill sched" style="font-size:11px">Scheduled</span>' : '<span class="pill ok" style="font-size:11px">Active</span>');

  const overview = `
    ${iss ? `<div class="alert2 alert-${st}" role="status">
      <div class="alert2-top">
        <span class="alert-ic" aria-hidden="true">${st === 'cant' ? '<svg viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M12 7v6"/><path d="M12 17h.01"/></svg>'}</span>
        <div class="alert-body"><strong>${iss.reason}</strong><span class="alert-desc">${iss.detail}</span></div>
      </div>
      <div class="alert2-actions">
        <button type="button" class="alert-btn" data-fix="${n.id}">${iss.primaryIcon ? I[iss.primaryIcon] : ''}${iss.primary}</button>
        ${iss.secondary ? (iss.secondaryHref
          ? `<a class="alert-link" href="${iss.secondaryHref}" target="_blank" rel="noopener">${iss.secondary}</a>`
          : `<button type="button" class="alert-link">${iss.secondary}</button>`) : ''}
      </div>
    </div>` : ''}
    <section class="grp">
      <div class="grp-head"><h3>Setup</h3></div>
      <div class="grp-row">
        <span class="grp-label">Agent</span>
        <button class="agent-select ${n.agent ? '' : 'is-empty'}" data-pick="${n.id}" aria-haspopup="true">
          ${n.agent ? `<span class="agent-av">${n.agent[0]}</span><span class="agent-name">${esc(n.agent)}</span>` : `<span class="agent-name">${I.plus}Assign agent</span>`}
          ${I.updown}
        </button>
      </div>
      <label class="grp-row">
        <span class="grp-label">Name</span>
        <span class="input-wrap"><input class="input" id="alias" maxlength="30" value="${esc(dr.alias)}" placeholder="e.g. Support IN"><span class="count" id="alias-count">${dr.alias.length}/30</span></span>
      </label>
      <div class="grp-row top">
        <span class="grp-label">Tags</span>
        <div class="tag-wrap">
          <div class="tag-field tag-row" id="tagField">
            ${dr.labels.map((l) => `<span class="lchip">${esc(l)}<button aria-label="Remove tag ${esc(l)}" data-unlabel="${esc(l)}">${I.x}</button></span>`).join('')}
            ${dr.labels.length >= MAX_TAGS ? '' : `<span class="tag-input-wrap"><input id="tagInput" maxlength="30" autocomplete="off" placeholder="Add tags" aria-label="Add tags" aria-describedby="tagEnter"><button type="button" class="tag-enter" id="tagEnter" hidden>Press Enter${I.enter}</button></span>`}
          </div>
          <span class="tag-hint">${dr.labels.length >= MAX_TAGS ? `Max ${MAX_TAGS} tags` : `${dr.labels.length} of ${MAX_TAGS}`}</span>
        </div>
      </div>
    </section>

    <section class="grp">
      <div class="grp-head"><h3>Activity</h3></div>
      <div class="stats stats-3">
        <div class="stat"><span class="small muted">Quality rating</span><b>${n.quality ? `<span class="dot" style="background:${QDOT[n.quality]}"></span>${n.quality}` : '<span class="muted" style="font-weight:500">Not rated</span>'}</b></div>
        <div class="stat"><span class="small muted">Daily limit</span><b>${n.limit ? fmtLimitLong(n.limit) : '<span class="muted" style="font-weight:500">—</span>'}</b></div>
        ${n.camps.length
          ? `<button type="button" class="stat stat-btn ${ui.campsOpen ? 'on' : ''}" data-act="camps-open" aria-expanded="${!!ui.campsOpen}" aria-controls="campList"><span class="small muted">Campaigns</span><b>${n.camps.length}<span class="stat-link">${ui.campsOpen ? 'Hide' : 'View'}${I.chev}</span></b></button>`
          : `<div class="stat"><span class="small muted">Campaigns</span><b><span class="muted" style="font-weight:500">None</span></b></div>`}
      </div>
      ${n.camps.length ? `<div class="collapse ${ui.campsOpen ? 'open' : ''}" id="campList"><div class="collapse-inner"><div class="grp-sub">${n.camps.map((c) => `<a class="grp-sub-row camp-link" href="#/campaign/${slug(c.n)}/${n.id}"><span class="grow"><span class="camp-name">${esc(c.n)}</span><span class="small muted">${c.t}</span></span>${campPill(c)}<span class="camp-go">${I.chevR2}</span></a>`).join('')}</div></div></div>` : ''}
    </section>`;

  const connection = `
    <section class="section"><h3>Connection</h3>
      <dl class="kv">
        <dt>Provider</dt><dd>${n.provider}</dd>
        <dt>Verified name</dt><dd>${n.verifiedName ? esc(n.verifiedName) : '<span class="muted">Not set yet — customers see the phone number</span>'}</dd>
        <dt>Business account</dt><dd>${n.waba}</dd>
        <dt>Phone number ID</dt><dd>${n.pnid}<button class="icon-btn" style="width:24px;height:24px" aria-label="Copy ID" data-copy="${n.pnid}">${I.copy}</button></dd>
        <dt>${n.provider === 'Meta' ? 'Facebook access' : 'API key'}</dt><dd>${({ expired: '<span class="pill cant">Expired</span>', verify: '<span class="pill cant">Not registered</span>', expiring: '<span class="pill action">Expires in 3 days</span>', setup: '<span class="pill action">Setup incomplete</span>' })[n.issue] || '<span class="pill ok">Working</span>'}<button class="btn btn-secondary btn-sm" data-fix="${n.id}">${n.provider === 'Meta' ? 'Refresh access' : 'Update key'}</button></dd>
      </dl>
    </section>
    ${n.provider === '360dialog' ? `<section class="section"><h3>Manage connection</h3>
      <div class="mc-card">
        <div class="mc-row mc-split">
          <div class="mc-text"><span class="mc-label">Incoming messages</span>${n.delivery === 'elsewhere'
            ? `<span class="mc-state warn">${I.alert}Delivering elsewhere</span>`
            : `<span class="mc-state ok">${I.check}Delivering to Tars</span>`}</div>
          ${n.delivery === 'elsewhere'
            ? `<button class="btn btn-primary btn-sm" data-act="restore-delivery">Restore to Tars</button>`
            : `<button class="btn btn-secondary btn-sm" data-act="restore-delivery">Re-apply anyway</button>`}
        </div>
        <div class="mc-row mc-split">
          <div class="mc-text"><span class="mc-label">360dialog API key</span><span class="mc-desc">Never shown on screen. Copies are recorded in your audit log.</span></div>
          <button class="btn btn-secondary btn-sm" data-act="copy-key">Copy API key</button>
        </div>
      </div>
    </section>` : ''}
    <section class="danger section"><h3>Remove number</h3>
      <span class="muted" style="line-height:1.5">Disconnects ${n.agent ? esc(n.agent) : 'any agent'}${n.camps.length ? ` and pauses <b>${n.camps.length} campaign${n.camps.length > 1 ? 's' : ''}</b>` : ''}. Approved templates stay in Meta.</span>
      <button class="btn btn-danger btn-sm" style="align-self:flex-start" data-remove="${n.id}">Remove number</button>
    </section>`;

  return `<aside class="drawer" aria-label="Number details">
    <div class="drawer-head">
      <div class="drawer-title">
        <div>
          <div class="title-line"><h2 id="d-alias">${esc(n.alias)}</h2><span class="pill ${st}">${STATUS[st].label}</span></div>
          <div class="sub-line"><span>${n.phone}</span><button aria-label="Copy number" data-copy="${n.phone}">${I.copy}</button><span>·</span><span>via ${n.provider}</span></div>
        </div>
        <button class="icon-btn" aria-label="Close" data-act="close">${I.x}</button>
      </div>
      <div class="dtabs" role="tablist">
        <button class="dtab ${tab === 'overview' ? 'on' : ''}" role="tab" data-tab="overview">Overview</button>
        <button class="dtab ${tab === 'connection' ? 'on' : ''}" role="tab" data-tab="connection">Connection</button>
      </div>
    </div>
    <div class="drawer-body">${tab === 'connection' ? connection : overview}</div>
    ${footHTML(n)}
  </aside>`;
}

function primaryBtn(c) {
  return c === '360'
    ? `<button class="btn btn-primary" id="checkKey" data-act="check-key" ${ui.checking || !(ui.keyVal || '').trim() ? 'disabled' : ''}>${ui.checking ? '<span class="spinner"></span>Checking…' : 'Check key'}</button>`
    : `<button class="btn btn-primary" data-act="continue" ${c ? '' : 'disabled'}>${c === 'meta' ? 'Continue with Facebook' : 'Continue'}</button>`;
}

function connectHTML(step) {
  const head = (title, sub) => `<div class="cm-head"><div><h2>${title}</h2><p>${sub}</p></div><button class="icon-btn" aria-label="Close" data-act="close">${I.x}</button></div>`;
  if (step === 1) {
    if (!ui.choice) ui.choice = 'meta';
    const c = ui.choice;
    return `${head('Connect WhatsApp number', 'Choose how you want to connect it.')}
    <div class="cm-body">
      <div class="choice-grid" role="radiogroup" aria-label="Provider">
        <button class="choice ${c === 'meta' ? 'on' : ''}" role="radio" aria-checked="${c === 'meta'}" data-choice="meta">
          <span class="choice-title"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/></svg>Direct (Meta)</span>
          <span class="choice-sub">Sign in with Facebook</span>
          <span class="choice-meta">Needs admin access to your Meta Business account</span>
        </button>
        <button class="choice ${c === '360' ? 'on' : ''}" role="radio" aria-checked="${c === '360'}" data-choice="360">
          <span class="choice-title">${I.key}360dialog</span>
          <span class="choice-sub">Connect with an API key</span>
          <span class="choice-meta">Needs an API key from your 360dialog account. Tars bills you.</span>
        </button>
      </div>
      <div class="collapse ${c === '360' ? 'open' : ''}" id="keyWrap" aria-hidden="${c !== '360'}"><div class="collapse-inner"><div class="field">
        <div class="field-row"><label for="apikey">API key</label><a href="https://hub.360dialog.com" target="_blank" rel="noopener" class="field-hint">360dialog · Account · API keys ↗</a></div>
        <input class="input ${ui.keyError ? 'invalid' : ''}" id="apikey" ${c === '360' ? '' : 'tabindex="-1"'} placeholder="Paste the key from your 360dialog account" autocomplete="off" value="${esc(ui.keyVal || '')}">
        ${ui.keyError ? `<span class="err">${ui.keyError}</span>` : `<span class="hint">Tars reads the number from the key. No 360dialog number yet? <a href="https://hub.360dialog.com" target="_blank" rel="noopener">Create one first ↗</a></span>`}
      </div></div></div>
    </div>
    <div class="cm-foot"><button class="btn btn-ghost" data-act="close">Cancel</button><span id="primarySlot">${primaryBtn(c)}</span></div>`;
  }
  const taken = (a) => byAgent(a);
  return `${head('Number connected', 'Name it and pick who replies, so it’s ready to use.')}
    <div class="cm-body">
      <div class="found"><span class="success-ic">${I.check}</span><div><b>+44 7700 900123</b><span>Verified name: Tars UK · ${ui.choice === 'meta' ? 'Meta' : '360dialog'}</span></div></div>
      <label class="field">Name<input class="input" id="newalias" maxlength="30" placeholder="e.g. Support UK"><span class="hint">Only your team sees this. Customers see the verified name.</span></label>
      <label class="field">Agent<select class="select placeholder" id="newagent" onchange="this.classList.toggle('placeholder', !this.value)"><option value="">Choose an agent (optional)</option>${AGENTS.map((a) => `<option value="${a}">${a}${taken(a) ? ` — moves from ${taken(a).alias}` : ''}</option>`).join('')}</select><span class="hint">You can change both later.</span></label>
    </div>
    <div class="cm-foot"><button class="btn btn-ghost" data-act="finish-skip">Skip</button><button class="btn btn-primary" data-act="finish">Done</button></div>`;
}

function moveHTML() {
  const { agent, to } = ui.moveCtx;
  const toN = numbers.find((n) => n.id === to);
  const fromN = byAgent(agent);
  const freed = toN.agent; // agent currently on the target number, if any
  if (ui.moveCtx.replacement == null) ui.moveCtx.replacement = '';
  const rep = ui.moveCtx.replacement; // agent chosen to take over the number being left ('' = none)
  const camps = fromN.camps;
  const changes = [
    ['stop', `${esc(agent)} stops replying on <b>${esc(fromN.alias)}</b>`],
    ['start', `${esc(agent)} starts replying on <b>${esc(toN.alias)}</b>`],
    ...(freed ? [['stop', rep === freed ? `${esc(freed)} moves from <b>${esc(toN.alias)}</b> to <b>${esc(fromN.alias)}</b>` : `${esc(freed)} stops replying on <b>${esc(toN.alias)}</b>`]] : []),
    ...(rep && rep !== freed ? [['start', `${esc(rep)} starts replying on <b>${esc(fromN.alias)}</b>`]] : []),
    ...(rep ? [] : [['warn', `<b>${esc(fromN.alias)}</b> won't reach any agent until you <button type="button" class="link-btn inline-link" data-pickrep>connect one</button>`]]),
  ];
  const ic = { stop: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>', start: I.plus, warn: I.warn };
  const shown = camps.slice(0, 3);
  const more = camps.length - shown.length;
  return `<div class="cm-head"><div><h2>Move ${esc(agent)}?</h2><p>An agent can only reply on one number at a time.</p></div><button class="icon-btn" aria-label="Close" data-act="close">${I.x}</button></div>
    <div class="cm-body">
      <div class="mv-flow">
        <span class="mv-agent"><span class="agent-av">${esc(agent[0])}</span>${esc(agent)}</span>
        <div class="mv-path"><span class="mv-num">${esc(fromN.alias)}</span><span class="mv-arrow">${I.arrow}</span><span class="mv-num to">${esc(toN.alias)}</span></div>
      </div>
      ${rep ? `<div class="mv-summary ok">
        <span class="mv-summary-ic">${I.check}</span>
        <div class="mv-summary-text">
          <span class="mv-summary-main"><b>${esc(rep)}</b> will reply on ${esc(fromN.alias)}</span>
          <span class="mv-summary-sub"><button type="button" class="link-btn mv-toggle" data-pickrep>Change</button><span class="dotsep">·</span><button type="button" class="link-btn mv-toggle" data-setrep="">Remove</button><span class="dotsep">·</span><button type="button" class="link-btn mv-toggle" data-act="mv-details" aria-expanded="${!!ui.mvDetails}" aria-controls="mvDetails">${ui.mvDetails ? 'Hide details' : 'Show details'}${I.chev}</button></span>
        </div>
      </div>` : `<div class="mv-summary">
        <span class="mv-summary-ic">${I.warn}</span>
        <div class="mv-summary-text">
          <span class="mv-summary-main"><b>${esc(fromN.alias)}</b> will be left without an agent</span>
          <span class="mv-summary-sub">${camps.length ? `${camps.length} campaign${camps.length > 1 ? 's send' : ' sends'} from it<span class="dotsep">·</span>` : ''}<button type="button" class="link-btn mv-toggle" data-act="mv-details" aria-expanded="${!!ui.mvDetails}" aria-controls="mvDetails">${ui.mvDetails ? 'Hide details' : 'Show details'}${I.chev}</button></span>
        </div>
      </div>`}
      <div class="collapse ${ui.mvDetails ? 'open' : ''}" id="mvDetails"><div class="collapse-inner"><div class="mv-details">
      <div class="wc">
        <div class="wc-title">What changes</div>
        <ul class="wc-list">${changes.map(([k, t]) => `<li class="wc-${k}"><span>${t}</span></li>`).join('')}</ul>
      </div>
      ${camps.length ? `<div class="wc">
        <div class="wc-title">Affected campaigns</div>
        <ul class="wc-list">${shown.map((c) => `<li><span>${esc(c.n)} <span class="wc-type">· ${c.t.split(' ·')[0]}</span></span></li>`).join('')}${more > 0 ? `<li><span class="wc-type">+${more} more</span></li>` : ''}</ul>
      </div>` : ''}
      </div></div></div>
    </div>
    <div class="cm-foot"><button class="btn btn-ghost" data-act="close">Cancel</button><button class="btn btn-primary" data-act="do-move">Move agent</button></div>`;
}

// ---------- Agent picker ----------
function openPicker(numId, anchor) {
  closePicker();
  const real = numbers.find((x) => x.id === numId);
  const n = real;
  const free = AGENTS.filter((a) => !byAgent(a) && a !== n.agent);
  const elsewhere = AGENTS.filter((a) => byAgent(a) && byAgent(a).id !== numId && a !== n.agent);
  const el = document.createElement('div');
  el.className = 'picker';
  el.innerHTML = `
    <label class="search">${I.search}<input id="pq" placeholder="Search agents" aria-label="Search agents"></label>
    <div id="plist">
      ${n.agent ? `<div class="picker-label">CURRENT</div><button class="picker-opt" data-close-picker><span class="agent-av">${n.agent[0]}</span><span class="grow">${esc(n.agent)}</span>${I.check.replace('<svg', '<svg width="15" height="15" style="color:var(--primary);stroke-width:2.4"')}</button>` : ''}
      ${free.length ? `<div class="picker-label">AVAILABLE</div>${free.map((a) => `<button class="picker-opt" data-assign="${a}" data-num="${numId}"><span class="agent-av">${a[0]}</span><span class="grow">${a}</span></button>`).join('')}` : ''}
      ${elsewhere.length ? `<div class="picker-label">ON ANOTHER NUMBER</div>${elsewhere.map((a) => `<button class="picker-opt" data-move="${a}" data-num="${numId}"><span class="agent-av">${a[0]}</span><span class="grow">${a}<span class="small">Moves from ${esc(byAgent(a).alias)}</span></span></button>`).join('')}` : ''}
      ${n.agent ? `<div class="picker-sep"></div><button class="picker-opt danger-opt" data-unassign="${numId}">Disconnect agent</button>` : ''}
    </div>`;
  document.body.appendChild(el);
  const r = anchor.getBoundingClientRect();
  const top = Math.min(r.bottom + 6, window.innerHeight - el.offsetHeight - 12);
  el.style.top = top + 'px';
  el.style.left = Math.min(r.left, window.innerWidth - 292) + 'px';
  $('#pq', el).focus();
  $('#pq', el).addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    el.querySelectorAll('.picker-opt').forEach((b) => { b.style.display = b.textContent.toLowerCase().includes(q) ? '' : 'none'; });
  });
}
function closePicker() { document.querySelectorAll('.picker').forEach((p) => p.remove()); }

// ---------- Tag field (pick existing or create) ----------
const tagState = { active: 0 };
function currentNum() { return numbers.find((x) => x.id === route().a); }
function tagOptions() {
  const n = currentNum(); const inp = $('#tagInput');
  const q = (inp?.value || '').trim();
  const dup = q && draftOf(n).labels.some((l) => l.toLowerCase() === q.toLowerCase());
  return { opts: q && !dup ? [{ kind: 'create', value: q }] : [], q, dup };
}
document.addEventListener('click', (e) => { if (e.target.id === 'tagField') $('#tagInput')?.focus(); });
// Tags are created only. While typing, "Press Enter ↵" shows inside the field.
function renderTagMenu() {
  const inp = $('#tagInput'); const hint = $('#tagEnter'); if (!inp || !hint) return;
  const { q, dup } = tagOptions();
  hint.hidden = !q;
  hint.classList.toggle('dup', !!dup);
  hint.innerHTML = dup ? 'Already added' : 'Press Enter' + I.enter;
  hint.disabled = !!dup;
}
function closeTagMenu() { const h = $('#tagEnter'); if (h) h.hidden = true; }
function addTag(value, isNew) {
  const n = currentNum(); const v = value.trim().slice(0, 30);
  const d = ensureDraft(n);
  if (!v || d.labels.length >= MAX_TAGS || d.labels.some((l) => l.toLowerCase() === v.toLowerCase())) return;
  d.labels.push(v); tagState.active = 0; ui.warnUnsaved = false;
  refreshAll();
  const inp = $('#tagInput'); if (inp) { inp.focus(); renderTagMenu(); }
}
function chooseTag(i) { const { opts } = tagOptions(); const o = opts[i]; if (o) addTag(o.value, o.kind === 'create'); }
document.addEventListener('focusin', (e) => { if (e.target.id === 'tagInput') { tagState.active = 0; renderTagMenu(); } });
document.addEventListener('focusout', (e) => {
  if (e.target.id !== 'tagInput') return;
  setTimeout(() => {
    const inp = $('#tagInput');
    if (document.activeElement?.id === 'tagInput') return;
    closeTagMenu();
  }, 150);
});
document.addEventListener('mousedown', (e) => { const b = e.target.closest('#tagEnter'); if (b && !b.disabled) { e.preventDefault(); chooseTag(0); } });
document.addEventListener('keydown', (e) => {
  if (e.target.id !== 'tagInput') return;
  const { opts } = tagOptions();
  if (e.key === 'ArrowDown') { e.preventDefault(); tagState.active = (tagState.active + 1) % Math.max(opts.length, 1); renderTagMenu(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); tagState.active = (tagState.active - 1 + opts.length) % Math.max(opts.length, 1); renderTagMenu(); }
  else if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); if (opts.length) chooseTag(tagState.active); }
  else if (e.key === 'Backspace' && !e.target.value) { const d = ensureDraft(currentNum()); if (d.labels.length) { d.labels.pop(); refreshAll(); $('#tagInput')?.focus(); } }
  else if (e.key === 'Escape') { e.stopPropagation(); e.target.value = ''; closeTagMenu(); e.target.blur(); }
}, true);
document.addEventListener('input', (e) => { if (e.target.id === 'tagInput') { tagState.active = 0; renderTagMenu(); } });

// ---------- Replacement picker (inside move dialog) ----------
function openRepPicker(anchor) {
  closePicker();
  const { agent, to } = ui.moveCtx;
  const toN = numbers.find((n) => n.id === to);
  const fromN = byAgent(agent);
  const opts = [...(toN.agent ? [[toN.agent, `Freed up from ${toN.alias}`]] : []), ...AGENTS.filter((a) => !byAgent(a) && a !== agent).map((a) => [a, 'Available'])];
  const el = document.createElement('div');
  el.className = 'picker';
  el.innerHTML = `<div class="picker-label">CONNECT TO ${esc(fromN.alias).toUpperCase()}</div>${opts.length ? opts.map(([a, sub]) => `<button class="picker-opt" data-setrep="${esc(a)}"><span class="agent-av">${esc(a[0])}</span><span class="grow">${esc(a)}<span class="small">${esc(sub)}</span></span></button>`).join('') : '<div class="tag-empty">No free agents right now.</div>'}`;
  document.body.appendChild(el);
  const r = anchor.getBoundingClientRect();
  el.style.top = Math.min(r.bottom + 6, window.innerHeight - el.offsetHeight - 12) + 'px';
  el.style.left = Math.min(r.left, window.innerWidth - 292) + 'px';
}

// ---------- Name field: Enter leaves the field ----------
document.addEventListener('keydown', (e) => { if (e.target.id === 'alias' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });


// ---------- Change / disconnect agent ----------
function agentChangeHTML(n, to) {
  const camps = n.camps.length;
  const changes = to
    ? [`${esc(n.agent)} stops replying on ${esc(n.alias)}`, `${esc(to)} starts replying on ${esc(n.alias)}`, ...(camps ? [`Replies to its ${camps} campaign${camps > 1 ? 's' : ''} go to ${esc(to)}`] : [])]
    : [`${esc(n.agent)} stops replying on ${esc(n.alias)}`, `<span class="wc-muted">${esc(n.alias)} won't reach any agent until you connect one</span>`, ...(camps ? [`Replies to its ${camps} campaign${camps > 1 ? 's' : ''} won't be answered`] : [])];
  return `<div class="cm-head"><div><h2 id="agTitle">${to ? `Change agent on ${esc(n.alias)}?` : `Disconnect ${esc(n.agent)}?`}</h2><p>${n.phone} · via ${n.provider}</p></div><button class="icon-btn" aria-label="Close" data-act="close">${I.x}</button></div>
    <div class="cm-body">
      <div class="wc">
        <div class="wc-title">What changes</div>
        <ul class="wc-list">${changes.map((t) => `<li><span>${t}</span></li>`).join('')}</ul>
      </div>
    </div>
    <div class="cm-foot"><button class="btn btn-ghost" data-act="close">Cancel</button>${to
      ? `<button class="btn btn-primary" data-act="do-agent">Change agent</button>`
      : `<button class="btn btn-danger-solid" data-act="do-agent">Disconnect agent</button>`}</div>`;
}

// ---------- Remove number ----------
function removeHTML(n) {
  const changes = [
    ...(n.agent ? [`${esc(n.agent)} stops replying on this number`] : []),
    ...(n.camps.length ? [`${n.camps.length} campaign${n.camps.length > 1 ? 's' : ''} sending from it will be paused`] : []),
    'Approved templates stay in Meta',
    'You can connect this number again later',
  ];
  return `<div class="cm-head"><div><h2 id="rmTitle">Remove ${esc(n.alias)}?</h2><p>${n.phone} · via ${n.provider}</p></div><button class="icon-btn" aria-label="Close" data-act="close">${I.x}</button></div>
    <div class="cm-body">
      <div class="wc">
        <div class="wc-title">What changes</div>
        <ul class="wc-list">${changes.map((t) => `<li><span>${t}</span></li>`).join('')}</ul>
      </div>
      ${n.camps.length ? `<div class="wc">
        <div class="wc-title">Campaigns that will be paused</div>
        <ul class="wc-list">${n.camps.map((c) => `<li><span>${esc(c.n)} <span class="wc-type">· ${c.t.split(' ·')[0]}</span></span></li>`).join('')}</ul>
      </div>` : ''}
    </div>
    <div class="cm-foot"><button class="btn btn-ghost" data-act="close">Cancel</button><button class="btn btn-danger-solid" data-act="do-remove" data-id="${n.id}">Remove number</button></div>`;
}

// ---------- Row ⋯ menu ----------
function openRowMenu(numId, anchor) {
  const already = document.querySelector(`.picker[data-rowmenu-for="${numId}"]`);
  closePicker();
  if (already) return;
  const n = numbers.find((x) => x.id === numId);
  const el = document.createElement('div');
  el.className = 'picker row-menu';
  el.setAttribute('role', 'menu');
  el.dataset.rowmenuFor = numId;
  const item = (act, label, icon, cls = '') => `<button class="picker-opt ${cls}" role="menuitem" data-rowact="${act}" data-num="${numId}"><span class="rm-ic">${icon}</span><span class="grow">${label}</span></button>`;
  el.innerHTML = `
    ${item('view', 'View details', '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>')}
    <div class="picker-sep"></div>
    ${item('remove', 'Remove number', '<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>', 'danger-opt')}`;
  document.body.appendChild(el);
  const r = anchor.getBoundingClientRect();
  const top = r.bottom + 6 + el.offsetHeight > window.innerHeight ? r.top - el.offsetHeight - 6 : r.bottom + 6;
  el.style.top = top + 'px';
  el.style.left = Math.max(12, r.right - el.offsetWidth) + 'px';
}
function rowAction(act, n) {
  closePicker();
  if (act === 'view') go('number/' + n.id);
  else if (act === 'remove') go('remove/' + n.id);
}

// ---------- Filter menus ----------
function openMenu(kind, anchor) {
  const already = document.querySelector('.picker[data-kind="' + kind + '"]');
  closePicker();
  if (already) return;
  const el = document.createElement('div');
  el.className = 'picker menu';
  el.dataset.kind = kind;
  document.body.appendChild(el);
  fillMenu(el);
  const r = anchor.getBoundingClientRect();
  el.style.top = r.bottom + 6 + 'px';
  el.style.left = Math.max(12, Math.min(r.left, window.innerWidth - el.offsetWidth - 12)) + 'px';
}
function fillMenu(el) {
  const radio = (on) => `<span class="radio ${on ? 'on' : ''}"></span>`;
  const cbox = (on) => `<span class="cbox ${on ? 'on' : ''}">${on ? I.check : ''}</span>`;
  if (el.dataset.kind === 'sort') {
    el.innerHTML = `<div class="picker-label">SORT BY</div>${Object.entries(SORTS).map(([k, l]) => `<button class="picker-opt" data-sortopt="${k}" role="menuitemradio" aria-checked="${ui.sort === k}">${radio(ui.sort === k)}<span class="grow">${l}${k === 'status' ? '<span class="small">Most urgent first, grouped</span>' : ''}</span></button>`).join('')}`;
    return;
  }
  const labels = [...new Set(numbers.flatMap((n) => n.labels))].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
  const cnt = (f) => numbers.filter(f).length;
  const provs = [['', 'Any'], ['Meta', 'Meta'], ['360dialog', '360dialog']];
  const agents = [['', 'Any'], ['yes', 'Has an agent'], ['no', 'No agent']];
  const any = ui.labels.length || ui.provider || ui.agentF;
  el.innerHTML = `
    <div class="picker-label">PROVIDER</div>
    ${provs.map(([v, l]) => `<button class="picker-opt" data-provopt="${v}">${radio(ui.provider === v)}<span class="grow">${l}</span>${v ? `<span class="small">${cnt((n) => n.provider === v)}</span>` : ''}</button>`).join('')}
    <div class="picker-sep"></div>
    <div class="picker-label">AGENT</div>
    ${agents.map(([v, l]) => `<button class="picker-opt" data-agentopt="${v}">${radio(ui.agentF === v)}<span class="grow">${l}</span>${v ? `<span class="small">${cnt((n) => (v === 'yes' ? !!n.agent : !n.agent))}</span>` : ''}</button>`).join('')}
    <div class="picker-sep"></div>
    <div class="picker-label">TAGS</div>
    ${labels.length ? '' : '<div class="tag-empty">No tags yet</div>'}${labels.map((l) => `<button class="picker-opt" data-labelopt="${esc(l)}">${cbox(ui.labels.includes(l))}<span class="grow">${esc(l)}</span><span class="small">${cnt((n) => n.labels.includes(l))}</span></button>`).join('')}
    ${any ? `<div class="picker-sep"></div><button class="picker-opt" data-clearfilters style="color:var(--primary);font-weight:500">Clear all filters</button>` : ''}`;
}

// ---------- Toast ----------
let toastT;
function toast(msg, action, isError) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('div');
  t.className = 'toast' + (isError ? ' toast-error' : '');
  t.innerHTML = (isError ? I.warn : I.check) + '<span>' + esc(msg) + '</span>' + (action ? `<button class="toast-btn">${esc(action.label)}</button>` : '');
  if (action) t.querySelector('.toast-btn').addEventListener('click', (e) => { e.stopPropagation(); t.remove(); action.run(); });
  document.body.appendChild(t);
  clearTimeout(toastT);
  toastT = setTimeout(() => t.remove(), action ? 6000 : 2600);
}

// ---------- Render ----------
function render() {
  renderPage();
  renderOverlay();
  const r = route();
  // Prototype bar: show only the current section's states
  const sec = r.name === 'templates' ? 'templates' : r.name === 'campaigns' ? 'campaigns' : 'settings';
  document.querySelectorAll('.proto-group').forEach((g) => g.classList.toggle('on', g.dataset.sec === sec));
  const key = r.name === 'number' ? 'number/' + r.a : r.name === 'connect' ? 'connect/1' : r.name === 'list' ? '' : [r.name, r.a, r.b].filter(Boolean).join('/');
  document.querySelectorAll('.proto-bar a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#/' + key));
}
const rerenderOverlayOnly = () => renderOverlay();
const refreshAll = () => { renderPage(); renderOverlay(); };

// ---------- Events ----------
document.addEventListener('click', (e) => {
  const t = e.target.closest('button, a, [data-open], [data-act]');
  if (t && t.tagName === 'A' && t.getAttribute('href') === '#') { e.preventDefault(); }
  if (!e.target.closest('.picker') && !e.target.closest('[data-pick]') && !e.target.closest('[data-menu]') && !e.target.closest('[data-pickrep]') && !e.target.closest('[data-rowmenu]') && !e.target.closest('[data-tdd]') && !e.target.closest('[data-cdd]') && !e.target.closest('[data-cmenu]')) closePicker();
  if (!t) return;
  if (t.hasAttribute('data-stop') && t.tagName === 'A') { e.preventDefault(); }
  const d = t.dataset;
  const r = route();

  if (d.choice) {
    ui.choice = d.choice;
    document.querySelectorAll('.choice').forEach((b) => { const on = b.dataset.choice === d.choice; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
    const wrap = $('#keyWrap'); const open = d.choice === '360';
    wrap.classList.toggle('open', open); wrap.setAttribute('aria-hidden', String(!open));
    const inp = $('#apikey'); if (open) inp.removeAttribute('tabindex'); else inp.setAttribute('tabindex', '-1');
    $('#primarySlot').innerHTML = primaryBtn(d.choice);
    if (open) setTimeout(() => inp.focus({ preventScroll: true }), 180);
    return;
  }
  if (d.rowmenu) { e.stopPropagation(); openRowMenu(d.rowmenu, t); return; }
  if (d.rowact) { rowAction(d.rowact, numbers.find((x) => x.id === d.num)); return; }
  if (d.remove) { ui.removeReturn = route().name === 'number' ? location.hash.slice(2) : null; go('remove/' + d.remove); return; }
  if (d.pickrep !== undefined) { e.stopPropagation(); openRepPicker(t); return; }
  if (d.setrep !== undefined && ui.moveCtx) { ui.moveCtx.replacement = d.setrep; closePicker(); rerenderOverlayOnly(); return; }
  if (d.menu) { e.stopPropagation(); openMenu(d.menu, t); return; }
  if (d.labelopt !== undefined) {
    const l = d.labelopt; ui.labels = ui.labels.includes(l) ? ui.labels.filter((x) => x !== l) : [...ui.labels, l];
    renderPage(); fillMenu(t.closest('.picker')); return;
  }
  if (d.provopt !== undefined) { ui.provider = d.provopt; renderPage(); fillMenu(t.closest('.picker')); return; }
  if (d.agentopt !== undefined) { ui.agentF = d.agentopt; renderPage(); fillMenu(t.closest('.picker')); return; }
  if (d.clearfilters !== undefined) { ui.labels = []; ui.provider = ''; ui.agentF = ''; closePicker(); renderPage(); return; }
  if (d.sortopt) { ui.sort = d.sortopt; closePicker(); renderPage(); return; }
  if (d.pick) { e.stopPropagation(); openPicker(d.pick, t); return; }
  if (d.assign || d.move || d.unassign) {
    const n = numbers.find((x) => x.id === (d.num || d.unassign));
    const ret = route().name === 'number' ? location.hash.slice(2) : '';
    closePicker();
    if (d.move) {                                   // agent is on another number → Move agent
      ui.mvDetails = false; ui.moveReturn = ret || null;
      ui.moveCtx = { agent: d.move, to: n.id, replacement: null };
      if (route().name === 'move') renderOverlay(); else go('move');
      return;
    }
    if (d.assign && !n.agent) {                     // empty number → nothing lost, apply with Undo
      n.agent = d.assign; refreshAll();
      toast(`${d.assign} now replies on ${n.alias}`, { label: 'Undo', run: () => { n.agent = null; refreshAll(); toast('Change undone'); } });
      return;
    }
    // replacing or disconnecting an agent → confirm first
    ui.agentCtx = { num: n.id, to: d.assign || null, ret };
    go('agent');
    return;
  }
  if (d.closePicker !== undefined) { closePicker(); return; }
  if (d.filter) { ui.filter = d.filter; renderPage(); return; }
  if (d.tab) { go(`number/${r.a}${d.tab === 'connection' ? '/connection' : ''}`); return; }
  if (d.copy) { navigator.clipboard?.writeText(d.copy); toast('Copied'); return; }
  if (d.unlabel) { const dd = ensureDraft(currentNum()); dd.labels = dd.labels.filter((l) => l !== d.unlabel); refreshAll(); return; }
  if (d.fix) {
    const n = numbers.find((x) => x.id === d.fix);
    const msg = { expired: 'Reconnected — sending resumed', verify: 'Synced from Meta — number is registered and ready', expiring: 'Access refreshed for 60 days', setup: '360dialog setup complete' }[n.issue] || 'Access refreshed';
    if (n.issue === 'verify') { n.quality = 'High'; n.limit = 1000; }
    n.issue = null; refreshAll(); toast(msg); return;
  }
  if (d.open && !e.target.closest('button[data-pick], .icon-btn[data-stop]')) { go('number/' + d.open); return; }

  switch (d.act) {
    case 'connect': ui.keyError = ''; ui.choice = 'meta'; ui.keyVal = ''; go('connect/1'); break;
    case 'close':
      if (route().name === 'copykey') { const b = ui.copyCtx?.ret || ''; ui.copyCtx = null; go(b); break; }
      if (route().name === 'restore') { const b = ui.restoreCtx?.ret || ''; ui.restoreCtx = null; go(b); break; }
      if (route().name === 'agent') { const b = ui.agentCtx?.ret || ''; ui.agentCtx = null; go(b); break; }
      if (route().name === 'remove' && ui.removeReturn) { const b = ui.removeReturn; ui.removeReturn = null; go(b); break; }
      if (route().name === 'move' && ui.moveReturn) { const back = ui.moveReturn; ui.moveReturn = null; ui.moveCtx = null; go(back); break; }
      if (route().name === 'number' && isDirty(currentNum())) { ui.warnUnsaved = true; updateFoot(); $('#dfoot')?.classList.add('shake'); break; }
      ui.draft = null; ui.warnUnsaved = false;
      if (route().name === 'number') closeDrawer(); else go(numbers.length ? '' : 'empty');
      break;
    case 'save': {
      const n = currentNum(); const d = ui.draft;
      if (!d.alias.trim()) { toast('Name can\'t be empty', null, true); break; }
      ui.warnUnsaved = false;
      // Saving… → ✓ All changes saved (fades after a moment); panel stays open
      const btn = t; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Saving…';
      $('[data-act="discard"]').disabled = true;
      setTimeout(() => {
        n.alias = d.alias.trim(); n.labels = [...d.labels]; ui.draft = null; ui.justSaved = true;
        refreshAll();
        clearTimeout(window.__savedT);
        window.__savedT = setTimeout(() => {
          ui.justSaved = false;
          const st = $('#dfoot .df-state'); if (st) { st.classList.add('fade'); setTimeout(updateFoot, 300); }
        }, 2500);
      }, 400);
      break;
    }
    case 'restore-delivery': { const n = currentNum(); ui.restoreCtx = { num: n.id, ret: location.hash.slice(2) }; go('restore'); break; }
    case 'do-restore': {
      const c = ui.restoreCtx; const n = numbers.find((x) => x.id === c.num);
      const again = n.delivery !== 'elsewhere';
      n.delivery = 'tars'; ui.restoreCtx = null; go(c.ret);
      toast(again ? 'Delivery to Tars re-applied' : 'Incoming messages now deliver to Tars');
      break;
    }
    case 'copy-key': { const n = currentNum(); ui.copyCtx = { num: n.id, ret: location.hash.slice(2) }; go('copykey'); break; }
    case 'do-copykey': {
      const c = ui.copyCtx; const n = numbers.find((x) => x.id === c.num);
      navigator.clipboard?.writeText('D360-' + n.pnid.slice(-8));
      ui.copyCtx = null; go(c.ret);
      toast('API key copied · recorded in audit log');
      break;
    }
    case 'discard': ui.draft = null; ui.warnUnsaved = false; ui.justSaved = false; refreshAll(); break;
    case 'close-bg': if (e.target === t) { if (route().name === 'copykey') { const b = ui.copyCtx?.ret || ''; ui.copyCtx = null; go(b); } else if (route().name === 'restore') { const b = ui.restoreCtx?.ret || ''; ui.restoreCtx = null; go(b); } else if (route().name === 'remove' && ui.removeReturn) { const b = ui.removeReturn; ui.removeReturn = null; go(b); } else if (route().name === 'agent') { const b = ui.agentCtx?.ret || ''; ui.agentCtx = null; go(b); } else if (route().name === 'move' && ui.moveReturn) { const b = ui.moveReturn; ui.moveReturn = null; go(b); } else go(numbers.length ? '' : 'empty'); } break;
    case 'continue': if (ui.choice === 'meta') go('connect/3'); else if (ui.choice === '360') { ui.keyError = ''; go('connect/2'); } break;
    case 'check-key': {
      const v = ($('#apikey')?.value || '').trim();
      if (v.length < 8) { ui.keyError = v ? "That key doesn't look right. It's usually 30+ characters." : 'Paste your API key to continue.'; rerenderOverlayOnly(); return; }
      ui.checking = true; rerenderOverlayOnly();
      setTimeout(() => { ui.checking = false; ui.keyError = ''; go('connect/3'); }, 900);
      break;
    }
    case 'finish':
    case 'finish-skip': {
      const alias = d.act === 'finish' ? ($('#newalias')?.value.trim() || 'Support UK') : '+44 7700 900123';
      const agent = d.act === 'finish' ? $('#newagent')?.value || null : null;
      if (agent) { const prev = byAgent(agent); if (prev) prev.agent = null; }
      numbers.push({ createdAt: Date.now(), id: 'n' + Date.now(), alias, phone: '+44 7700 900123', provider: ui.choice === 'meta' ? 'Meta' : '360dialog', labels: [], agent, issue: null, quality: 'High', limit: 1000, verifiedName: 'Tars UK', pnid: '116064119799999', waba: '—', camps: [] });
      ui.filter = 'all'; go(''); toast(`${alias} connected${agent ? ` · ${agent} replies on it` : ''}`);
      break;
    }
    case 'clear-filters': ui.query = ''; ui.labels = []; ui.provider = ''; ui.agentF = ''; ui.filter = 'all'; renderPage(); break;
    case 'do-agent': {
      const c = ui.agentCtx; const n = numbers.find((x) => x.id === c.num); const prev = n.agent;
      n.agent = c.to; ui.agentCtx = null; go(c.ret);
      toast(c.to ? `${c.to} now replies on ${n.alias}` : `${prev} disconnected from ${n.alias}`, { label: 'Undo', run: () => { n.agent = prev; refreshAll(); toast('Change undone'); } });
      break;
    }
    case 'do-remove': {
      ui.removeReturn = null;
      const id = t.dataset.id; const idx = numbers.findIndex((x) => x.id === id); const removed = numbers[idx];
      numbers.splice(idx, 1);
      go(numbers.length ? '' : 'empty');
      toast(`${removed.alias} removed`, { label: 'Undo', run: () => { numbers.splice(idx, 0, removed); go(''); refreshAll(); toast(`${removed.alias} restored`); } });
      break;
    }
    case 'camps-open': {
      ui.campsOpen = !ui.campsOpen;
      $('#campList').classList.toggle('open', ui.campsOpen);
      t.classList.toggle('on', ui.campsOpen); t.setAttribute('aria-expanded', String(ui.campsOpen));
      t.querySelector('.stat-link').innerHTML = (ui.campsOpen ? 'Hide' : 'View') + I.chev;
      break;
    }
    case 'mv-details': {
      ui.mvDetails = !ui.mvDetails;
      $('#mvDetails').classList.toggle('open', ui.mvDetails);
      t.setAttribute('aria-expanded', String(ui.mvDetails));
      t.innerHTML = (ui.mvDetails ? 'Hide details' : 'Show details') + I.chev;
      break;
    }
    case 'do-move': {
      const { agent, to, replacement } = ui.moveCtx;
      const toN = numbers.find((n) => n.id === to); const fromN = byAgent(agent);
      const prevTo = toN.agent; const repHolder = replacement ? byAgent(replacement) : null;
      if (repHolder && repHolder !== toN) repHolder.agent = null;
      fromN.agent = replacement || null; toN.agent = agent;
      ui.moveCtx = null; const back = ui.moveReturn || ''; ui.moveReturn = null; go(back);
      toast(`${agent} moved to ${toN.alias}${replacement ? ` · ${replacement} now on ${fromN.alias}` : ''}`, { label: 'Undo', run: () => { toN.agent = prevTo; fromN.agent = agent; if (repHolder && repHolder !== toN) repHolder.agent = replacement; refreshAll(); toast('Move undone'); } });
      break;
    }
    case 'sync': $('#synced').textContent = 'just now'; toast('Synced from Meta'); break;
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'apikey') { ui.keyVal = e.target.value; const b = $('#checkKey'); if (b && !ui.checking) b.disabled = !ui.keyVal.trim(); }
  if (e.target.id === 'q') { ui.query = e.target.value; const pos = e.target.selectionStart; renderPage(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos); }
  if (e.target.id === 'alias') {
    const dd = ensureDraft(currentNum());
    dd.alias = e.target.value; const cnt = $('#alias-count'); if (cnt) cnt.textContent = `${dd.alias.length}/30`;
    ui.warnUnsaved = false; ui.justSaved = false; updateFoot();
  }
});
document.addEventListener('change', (e) => {
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (['templates', 'campaigns'].includes(route().name)) return; // handled in templates.js
    if (document.querySelector('.picker')) closePicker();
    else if (route().name === 'number' && isDirty(currentNum())) { ui.warnUnsaved = true; updateFoot(); $('#dfoot')?.classList.add('shake'); }
    else if (route().name === 'copykey') { const b = ui.copyCtx?.ret || ''; ui.copyCtx = null; go(b); }
    else if (route().name === 'restore') { const b = ui.restoreCtx?.ret || ''; ui.restoreCtx = null; go(b); }
    else if (route().name === 'agent') { const b = ui.agentCtx?.ret || ''; ui.agentCtx = null; go(b); }
    else if (route().name === 'remove' && ui.removeReturn) { const b = ui.removeReturn; ui.removeReturn = null; go(b); }
    else if (route().name === 'move' && ui.moveReturn) { const b = ui.moveReturn; ui.moveReturn = null; go(b); }
    else if (route().name === 'number') { ui.draft = null; closeDrawer(); }
    else if (route().name !== 'list' && route().name !== 'empty') { ui.draft = null; go(numbers.length ? '' : 'empty'); }
  }
  if (e.key === 'Enter' && e.target.id === 'apikey') $('[data-act="check-key"]').click();
});

// ---------- Prototype bar (collapsible, remembers state) ----------
(function protoBar() {
  const bar = $('#protoBar');
  const set = (open) => {
    bar.classList.toggle('collapsed', !open);
    $('#protoToggle').setAttribute('aria-expanded', String(open));
    try { localStorage.setItem('protoBarOpen', open ? '1' : '0'); } catch (_) {}
  };
  let open = false;
  try { open = localStorage.getItem('protoBarOpen') === '1'; } catch (_) {}
  set(open);
  $('#protoToggle').addEventListener('click', (e) => { e.stopPropagation(); set(true); });
  $('#protoClose').addEventListener('click', (e) => { e.stopPropagation(); set(false); });
})();

window.addEventListener('hashchange', () => { ui.justSaved = false; if (route().name !== 'move') ui.moveCtx = null; render(); });
render();
