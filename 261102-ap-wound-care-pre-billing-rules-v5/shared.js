/* Wound Care Pre-Billing Audit — prototype v5. Shared chrome, data and helpers.
   All option lists are placeholders; the final lists come from the team. */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ── Chrome ── */
function mountChrome(crumb) {
  const chev = '<svg viewBox="0 0 12 12"><path d="M1.5 4l4.5 4.5L10.5 4" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>';
  const nav = [['Dashboard'], ['Office Admin', 1], ['Coding &amp; Billing', 1], ['Device Management', 0, 1], ['Forms', 1], ['Reports', 1], ['Advanced', 1]]
    .map(([t, c, on]) => `<a href="#"${on ? ' class="on"' : ''}>${t}${c ? chev : ''}</a>`).join('');
  document.body.insertAdjacentHTML('afterbegin', `
    <header class="ap-header">
      <div class="ap-logo"><img src="vohra-logo-white-vhsmdc.svg" alt="Vohra VHSMDC, Medical Documentation &amp; Coding"></div>
      <nav class="ap-nav">${nav}</nav>
      <div class="ap-session"><div class="ap-session__time">29 : 56<small><span>MIN</span><span>SEC</span></small></div>
        <div class="ap-session__user"><svg viewBox="0 0 24 24" fill="#cfe2f3"><circle cx="12" cy="12" r="11"/><circle cx="12" cy="9.5" r="4" fill="#01427c"/><path d="M4.8 19a8.5 8.5 0 0 1 14.4 0A10.6 10.6 0 0 1 12 23a10.6 10.6 0 0 1-7.2-4z" fill="#01427c"/></svg><svg viewBox="0 0 12 12"><path d="M1.5 4l4.5 4.5L10.5 4" stroke="#cfe2f3" stroke-width="1.8" fill="none"/></svg></div></div>
    </header>
    <div class="ap-crumb"><a href="index.html">Dashboard</a>&nbsp;/&nbsp;<a href="index.html">Device Management</a>${crumb ? '&nbsp;/&nbsp;' + crumb : ''}</div>`);
  document.body.insertAdjacentHTML('beforeend', '<footer class="ap-footer">&copy; 2026 VOHRA. All rights reserved. VHS(R) Medical Documentation &amp; Coding. Version: 1.1.40</footer>');
}

/* ── Prototype panel (not part of the design) ── */
function mountProto(html) {
  document.body.insertAdjacentHTML('beforeend', `<aside class="proto" id="proto"><div class="proto__head" id="protoHead"><span>Prototype</span><span id="protoTog">&minus;</span></div><div class="proto__body">${html}</div></aside>`);
  $('protoHead').addEventListener('click', () => { const c = $('proto').classList.toggle('proto--closed'); $('protoTog').innerHTML = c ? '+' : '&minus;'; });
}

/* ── Modal ── */
function openModal({ title, body, foot, small, center, wide }) {
  closeModal();
  document.body.insertAdjacentHTML('beforeend', `<div class="scrim open" id="scrim"><div class="modal${small ? ' modal--sm' : ''}${wide ? ' modal--wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="modal__head"><span>${esc(title)}</span><button class="modal__close" aria-label="Close" id="mClose">&times;</button></div>
    <div class="modal__body">${body}</div><div class="modal__foot${center ? ' modal__foot--center' : ''}">${foot}</div></div></div>`);
  $('mClose').addEventListener('click', closeModal);
}
function closeModal() { const s = $('scrim'); if (s) s.remove(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

function toast(msg) { let t = $('toast'); if (!t) { document.body.insertAdjacentHTML('beforeend', '<div class="toast" id="toast" role="status"></div>'); t = $('toast'); } t.textContent = msg; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', 1800); }

/* ── Code lists (placeholders) ── */
const EM_CODES = [['99304', 'Initial low'], ['99305', 'Initial mod'], ['99306', 'Initial high'], ['99307', 'Follow up straightforward'], ['99308', 'Follow up low'], ['99309', 'Follow up mod'], ['99310', 'Follow up high'], ['99315', 'Discharge'], ['99316', 'Discharge 30+ min']];
const PROC_CODES = [['11042', 'Excisional debridement'], ['11043', 'Debridement, muscle'], ['11044', 'Debridement, bone'], ['11100', 'Skin biopsy'], ['15271', 'Skin graft'], ['17000', 'Destruction of lesion'], ['17250', 'Chemical cauterization'], ['20520', 'Foreign body removal'], ['29581', 'Compression therapy'], ['43762', 'PEG tube replacement'], ['97597', 'Selective debridement'], ['97598', 'Selective debridement, add-on'], ['97605', 'Single use NPWT'], ['97610', 'Ultrasound mist therapy']];
const MODIFIERS = [['24', 'Unrelated E/M, post-op period'], ['25', 'Significant, separately identifiable E/M'], ['50', 'Bilateral procedure'], ['57', 'Decision for surgery'], ['59', 'Distinct procedural service'], ['76', 'Repeat procedure, same physician'], ['77', 'Repeat procedure, other physician'], ['78', 'Unplanned return to OR'], ['79', 'Unrelated procedure, post-op period'], ['91', 'Repeat clinical test'], ['LT', 'Left side'], ['RT', 'Right side'], ['XS', 'Separate structure'], ['XU', 'Unusual non-overlapping service']].map(([c, d]) => [c, `${c} — ${d}`]);
const DRESSING_CODES = [['A6196', 'Alginate dressing'], ['A6209', 'Foam dressing'], ['A6212', 'Foam dressing, with border'], ['A6222', 'Gauze, impregnated'], ['A6231', 'Hydrogel sheet'], ['A6242', 'Hydrogel, filler'], ['A6402', 'Gauze, non-impregnated'], ['A6449', 'Compression bandage']];
const PAYERS = ['Medicare', 'Medicare Advantage', 'Medicaid', 'Commercial', 'Self-pay', 'Tricare', 'Workers compensation', 'Aetna', 'Cigna', 'Humana', 'UnitedHealthcare', 'Blue Cross Blue Shield'];
const STATES = [['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'], ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'], ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'], ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'], ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'], ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'], ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'], ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming']].map(([a, n]) => [a, `${a} — ${n}`]);
const EM_TYPES = ['Specific code', 'All EM', 'All Initial EM', 'All Follow-up EM'];
const CPT_DESC = Object.fromEntries([...EM_CODES, ...PROC_CODES]);
const CPT_ALL = [...EM_CODES, ...PROC_CODES].map(([c]) => c).sort();

/* ── Criteria catalogue (13) ──
   v2 (2026-11-16, Josefina and Alice): EM billed, Procedure and EM billed, Procedure billed and Age removed;
   CPT (Procedures or EM), Modifiers, Payer Name, States and Dressing Quantity added. */
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
const opt = s => [s, s];
const CRITERIA = [
  { id: 'cpt', name: 'CPT', group: 'Billing', type: 'cpt' },
  { id: 'modifiers', name: 'Modifiers', group: 'Billing', type: 'multi', chips: true, searchLabel: 'modifier code', options: MODIFIERS },
  { id: 'dressing', name: 'Dressing Quantity', group: 'Billing', type: 'pairs' },
  { id: 'cautery', name: 'Cautery count', group: 'Billing', type: 'select', options: range(1, 10), unit: 'exactly' },
  { id: 'payer', name: 'Payer Name', group: 'Billing', type: 'multi', options: PAYERS.map(opt) },
  { id: 'etiology', name: 'Etiology', group: 'Wound', type: 'multi', options: ['Arterial', 'Autoimmune', 'Burn', 'Diabetic', 'Infection', 'Inflammatory', 'Malignant', 'Neuropathic', 'Pressure', 'Radiation', 'Surgical', 'Traumatic', 'Vasculitis', 'Venous', 'Other'].map(opt) },
  { id: 'woundcount', name: 'Wound count', group: 'Wound', type: 'select', options: range(1, 10), unit: 'exactly' },
  { id: 'indication', name: 'Debridement indication', group: 'Wound', type: 'multi', options: ['Necrosis', 'Biofilm', 'Slough', 'Eschar', 'Devitalized tissue'].map(opt) },
  { id: 'visitcount', name: 'Visit count', group: 'Visit', type: 'select', options: range(1, 10), unit: 'exactly' },
  { id: 'pos', name: 'POS', group: 'Visit', type: 'multi', options: ['Non-skilled', 'Skilled', 'Unverified'].map(opt) },
  { id: 'clin', name: 'Clinician(s)', group: 'Visit', type: 'multi', options: ['Alejandro Mann', 'Elijah Torres', 'George O’Malley', 'Jake Karev', 'Marguerite D’Amore', 'Regina Hayes', 'Richard Durgan', 'Wayne Halvorson', 'Olivia Bennett', 'Priya Nair', 'Samuel Okafor', 'Teresa Lindqvist'].map(opt) },
  { id: 'states', name: 'States', group: 'Visit', type: 'multi', searchLabel: 'state', options: STATES },
  { id: 'hospice', name: 'Hospice status', group: 'Patient', type: 'select', options: ['Yes', 'No'] }
];
const GROUPS = ['Billing', 'Wound', 'Visit', 'Patient'];
const critById = id => CRITERIA.find(c => c.id === id);

/* Value shapes: multi = [values]; select = 'value'; cpt = { kind: 'em'|'proc', emType, em: [], proc: [] };
   pairs (Dressing Quantity) = [{ cpt, qty }]. summarize() turns a rule into display sections. */
function summarize(rule) {
  return CRITERIA.filter(c => rule.criteria[c.id] !== undefined).map(c => {
    const v = rule.criteria[c.id]; let sections, short, n = null;
    if (c.type === 'cpt') {
      if (v.kind === 'em') {
        sections = [['Type', ['EM']], ['EM type', [v.emType]]];
        if (v.emType === 'Specific code') sections.push(['Codes', v.em]);
        short = v.emType === 'Specific code' ? `CPT: EM (${v.em.length})` : `CPT: ${v.emType}`;
      } else { sections = [['Type', ['Procedures']], ['Codes', v.proc]]; short = `CPT: Procedures (${v.proc.length})`; }
    } else if (c.type === 'pairs') { sections = [['CPT code × quantity', v.map(p => `${p.cpt} × ${p.qty}`)]]; short = `${c.name} (${v.length})`; n = v.length; }
    else if (c.type === 'multi') { sections = [[null, v]]; short = `${c.name} (${v.length})`; n = v.length; }
    else { sections = [[null, [v]]]; short = `${c.name}: ${v}`; }
    return { id: c.id, name: c.name, type: c.type, n, sections, short };
  });
}

/* ── Rules (session storage, so a rule created in the builder shows in the list) ── */
/* Demo: rule 4 ends 3 days from whenever the prototype is opened, so the Ending soon state is always visible */
const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const SEED_RULES = [
  { id: 1, name: 'Pressure wounds, skilled facilities', start: '2026-07-15', end: '', criteria: { etiology: ['Pressure'], pos: ['Skilled'], cpt: { kind: 'em', emType: 'Specific code', em: ['99306'], proc: [] } } },
  { id: 2, name: 'Cautery with follow up visit', start: '2026-07-15', end: '2027-07-15', criteria: { cautery: '2', cpt: { kind: 'proc', emType: 'Specific code', em: [], proc: ['17000', '17250'] }, modifiers: ['25'], woundcount: '3' } },
  { id: 3, name: 'Hospice patients with procedure', start: '2026-06-01', end: '2026-10-15', criteria: { hospice: 'Yes', cpt: { kind: 'proc', emType: 'Specific code', em: [], proc: ['11042', '97597', '97598'] } } },
  { id: 4, name: 'Dressing quantity check', start: '2026-09-01', end: inDays(3), criteria: { dressing: [{ cpt: 'A6196', qty: '2' }, { cpt: 'A6209', qty: '1' }], payer: ['Medicare', 'Medicare Advantage'], states: ['FL', 'TX'] } },
  { id: 5, name: 'Diabetic or arterial, non-skilled', start: '2026-05-01', end: '2026-10-31', criteria: { etiology: ['Diabetic', 'Arterial'], pos: ['Non-skilled'], visitcount: '5', indication: ['Necrosis', 'Biofilm'], clin: ['Elijah Torres', 'Jake Karev', 'Regina Hayes', 'Wayne Halvorson'] } }
];
function loadRules() { try { return JSON.parse(sessionStorage.getItem('wcRulesV5')) || SEED_RULES; } catch (e) { return SEED_RULES; } }
function saveRules(r) { sessionStorage.setItem('wcRulesV5', JSON.stringify(r)); }
/* v3: no status switch. A rule is Active until its end date (the day it is deactivated) and Inactive from that day on.
   An ended rule can't be turned on again. Today is the real date, so the demo data stays correct whenever it is opened. */
const isoOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayIso = () => isoOf(new Date());
const tomorrowIso = () => { const d = new Date(); d.setDate(d.getDate() + 1); return isoOf(d); };
const ruleActive = r => !r.end || r.end > todayIso();
/* Three states: 'active', 'soon' (deactivates within the next 5 days) and 'off'. Each has its own pill and row colour on the rules list. */
const SOON_DAYS = 5;
const soonLimitIso = () => { const d = new Date(); d.setDate(d.getDate() + SOON_DAYS); return isoOf(d); };
const ruleState = r => !ruleActive(r) ? 'off' : (r.end && r.end <= soonLimitIso() ? 'soon' : 'active');
const STATE_LABEL = { active: 'Active', soon: 'Ending soon', off: 'Inactive' };
const STATE_PILL = { active: 'pill--released', soon: 'pill--soon', off: 'pill--off' };
const ruleByName = n => loadRules().find(r => r.name === n);
const fmtDate = iso => { if (!iso) return 'No end date'; const [y, m, d] = iso.split('-'); return `${m}/${d}/${y.slice(2)}`; };

/* ── Held visits (one row per visit; a visit has several billing lines: [CPT, modifier]) ── */
const VISITS = [
  { id: 1, dos: '07/15/26', clin: 'Elijah Torres', fac: 'CC Young', pat: 'Olivia Bennett', rules: ['Pressure wounds, skilled facilities', 'Dressing quantity check'], status: 'Pending review', lines: [['99307', '25'], ['17250', '59'], ['97597', '']] },
  { id: 2, dos: '07/15/26', clin: 'George O’Malley', fac: 'Blue Ridge Healthcare', pat: 'Marcus Webb', rules: ['Pressure wounds, skilled facilities'], status: 'Pending review', lines: [['99306', ''], ['11042', '']] },
  { id: 3, dos: '07/14/26', clin: 'Elijah Torres', fac: 'Blue Ridge Healthcare', pat: 'Dolores Pruitt', rules: ['Cautery with follow up visit'], status: 'Needs CPT update', lines: [['99308', '25'], ['17250', ''], ['97598', '']] },
  { id: 4, dos: '07/14/26', clin: 'Jake Karev', fac: 'CC Young', pat: 'Harold Finch', rules: ['Dressing quantity check'], status: 'Released - CPT unchanged', lines: [['99309', '']] },
  { id: 5, dos: '07/13/26', clin: 'Regina Hayes', fac: 'Maple Grove Care', pat: 'Edith Navarro', rules: ['Hospice patients with procedure'], status: 'Released - CPT updated', lines: [['99310', ''], ['11043', '']] },
  { id: 6, dos: '07/13/26', clin: 'Wayne Halvorson', fac: 'Maple Grove Care', pat: 'Leon Castellanos', rules: ['Pressure wounds, skilled facilities'], status: 'Pending review', lines: [['99306', '']] }
];
const pillClass = s => s.startsWith('Released') ? 'pill--released' : s === 'Needs CPT update' ? 'pill--needs' : 'pill--pending';
const STATUSES = ['Pending review', 'Needs CPT update', 'Released - CPT unchanged', 'Released - CPT updated'];

/* Shared icons */
const ICON = {
  back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 8H3M7 3L2.5 8 7 13"/></svg>',
  search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg>',
  reset: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13.5 8A5.5 5.5 0 1 1 11 3.4M11.5 1v3h-3"/></svg>',
  download: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 2v9M4 7.5L8 11.5 12 7.5M2.5 14h11"/></svg>',
  edit: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M2 11.5V14h2.5l7.4-7.4-2.5-2.5L2 11.5zM13.7 4.8a.7.7 0 0 0 0-1l-1.5-1.5a.7.7 0 0 0-1 0l-1.2 1.2 2.5 2.5 1.2-1.2z"/></svg>',
  eye: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8z"/><circle cx="8" cy="8" r="2"/></svg>',
  info: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="7.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 7.2v4.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="8" cy="4.9" r="1" fill="currentColor"/></svg>',
  trash: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2.5 4.5h11M6 4.5V3h4v1.5M4 4.5l.7 9h6.6l.7-9M6.7 7v4M9.3 7v4"/></svg>',
  next: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3l5 5-5 5"/></svg>',
  up: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5l5-5 5 5"/></svg>',
  down: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 5.5l5 5 5-5"/></svg>',
  expand: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9.5 2H14v4.5M14 2L8.5 7.5M6.5 14H2V9.5M2 14l5.5-5.5"/></svg>',
  chev: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 4.5l3 3 3-3"/></svg>',
  warn: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 2L1 21h22L12 2z" fill="#f2a400"/><path d="M12 9v6M12 17.5v1.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 80 80" width="80" height="80"><circle cx="40" cy="40" r="40" fill="#12935c"/><path d="M22 41l12 12 25-26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
