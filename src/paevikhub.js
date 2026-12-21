/* =====================================================================
   Kalapüügi päevik – keskus seitsme jaotisega:
   Ülevaade · Minu saak · Rekordid · Kalender · Kollektsioon · Tegevused · Saavutused
   Statistika vahekaart on nüüd siin sees (Ülevaade, Rekordid, Tegevused, Saavutused).
   Andmed: fish_stats (statistika), fish_diary (päevad), FS.book (liikide ajalugu).
   ===================================================================== */
const PH = { sec: '', day: '', month: '' };
const PH_SEC = [
  ['ulevaade', 'Ülevaade', 'Kogu statistika', '<path d="M3 20h18"/><path d="M4 16l5-6 4 4 7-8"/><path d="M15 6h5v5"/>'],
  ['saak', 'Minu saak', 'Kõik püütud kalad', '<path d="M2.5 12c3.2-5 10.5-5.2 14.5 0-4 5.2-11.3 5-14.5 0Z"/><path d="M17 12l4.5-3.5v7Z"/><circle cx="7" cy="11.2" r=".7" fill="currentColor"/>'],
  ['rekordid', 'Rekordid', 'Isiklikud saavutused', '<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 6H4.5a3 3 0 0 0 3.5 4"/><path d="M16 6h3.5a3 3 0 0 1-3.5 4"/><path d="M12 13v4"/><path d="M8.5 20.5h7l-.8-3.5H9.3Z"/>'],
  ['kalender', 'Kalender', 'Püügipäevade ajalugu', '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>'],
  ['kollektsioon', 'Kollektsioon', 'Kalaliikide ajalugu', '<path d="M3.5 5.5c3-1 6-1 8.5 1 2.5-2 5.5-2 8.5-1v13c-3-1-6-1-8.5 1-2.5-2-5.5-2-8.5-1Z"/><path d="M12 6.5v13"/>'],
  ['tegevused', 'Tegevused', 'Kaluri tegevuste ajalugu', '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M6.5 15l3-4 3 2.5 4.5-6"/>'],
  ['saavutused', 'Saavutused', 'Märgid ja auhinnad', '<circle cx="12" cy="14" r="5.5"/><path d="M9 3.5h6l-1.6 5H10.6Z"/><path d="m12 11.5.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3Z"/>']
];
// Statistika vahekaart läheb päeviku sisse
delete FTABS.stats;
document.head.insertAdjacentHTML('beforeend', `<style>
.ph-menu{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 18px}
.ph-item{display:grid;grid-template-columns:30px 1fr;gap:2px 12px;align-items:center;text-align:left;padding:12px 10px;border:0;border-radius:12px;background:none;color:inherit;cursor:pointer;font:inherit}
.ph-item:hover,.ph-item:focus-visible{background:rgba(127,224,160,.08)}
.ph-item svg{grid-row:1/3;width:24px;height:24px;fill:none;stroke:#7fe0a0;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.ph-item b{font-size:16px;color:#f2efe4}.ph-item small{font-size:13px;color:var(--muted)}
.ph-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.ph-head h2{margin:0;display:flex;align-items:center;gap:8px}.ph-head h2 svg{width:22px;height:22px;fill:none;stroke:#7fe0a0;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.ph-back{border:0;background:rgba(255,255,255,.06);color:#dfe8ec;border-radius:999px;padding:7px 13px;font:inherit;font-size:13.5px;cursor:pointer}
.ph-back:hover{background:rgba(255,255,255,.12)}
.ph-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
.ph-cal .wd{font-size:11.5px;color:var(--muted);text-align:center;padding-bottom:2px}
.ph-cal button{aspect-ratio:1;border:0;border-radius:10px;background:rgba(255,255,255,.04);color:#c8d4da;font:inherit;font-size:13px;display:grid;place-items:center;gap:0;position:relative;cursor:default}
.ph-cal button.has{cursor:pointer;color:#0e1c16;font-weight:800;background:rgba(127,224,160,calc(.25 + var(--k) * .7))}
.ph-cal button.has small{font-size:10px;font-weight:700;opacity:.8;margin-top:-6px}
.ph-cal button.today{box-shadow:0 0 0 2px #ffc86e inset}
.ph-cal button.sel{outline:2px solid #fff;outline-offset:1px}
.ph-cal button.new::after{content:"";position:absolute;right:5px;top:5px;width:6px;height:6px;border-radius:50%;background:#ffd84a}
.ph-mnav{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ph-mnav b{font-family:var(--f-head);font-size:17px;color:#f2efe4;text-transform:capitalize}
.ph-tl{display:grid;gap:0;position:relative;padding-left:22px}
.ph-tl::before{content:"";position:absolute;left:8px;top:6px;bottom:6px;width:2px;background:rgba(127,224,160,.25);border-radius:2px}
.ph-tli{position:relative;display:grid;grid-template-columns:76px minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 0}
.ph-tli::before{content:"";position:absolute;left:-18px;top:50%;width:10px;height:10px;margin-top:-5px;border-radius:50%;background:var(--rc,#7fe0a0);box-shadow:0 0 0 3px rgba(14,28,22,.9)}
.ph-tli canvas{width:76px;height:40px}.ph-tli b{font-size:14.5px;color:#f2efe4}.ph-tli small{display:block;font-size:12.5px;color:var(--muted)}
.ph-tli .d{font-size:12px;color:#c8d4da;text-align:right;white-space:nowrap}
.ph-sk{display:grid;gap:6px}
.ph-skr{display:grid;grid-template-columns:70px minmax(0,1fr) auto;gap:10px;align-items:center;padding:6px 8px;border-radius:10px;background:rgba(0,0,0,.18)}
.ph-skr canvas{width:70px;height:36px}.ph-skr b{font-size:14px;color:#f2efe4}.ph-skr small{font-size:12px;color:var(--muted)}
.ph-skr .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:4px}.ph-skr .bar i{display:block;height:100%;background:var(--rc,#7fe0a0)}
.ph-skr .n{font:800 18px/1 var(--f-body);color:#ffe08a;text-align:right}
.ph-filt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ph-filt label{display:grid;gap:3px;font-size:12px;color:var(--muted)}
.ph-filt select{width:100%;padding:8px;border-radius:10px;background:rgba(0,0,0,.3);color:#eef4f0;border:1px solid rgba(127,224,160,.25);font:inherit;font-size:13.5px}
.ph-one{grid-template-columns:70px minmax(0,1fr) auto}
.ph-st{font-size:11.5px;font-weight:800;padding:4px 9px;border-radius:999px;color:var(--sc);background:color-mix(in srgb,var(--sc) 15%,transparent);border:1px solid color-mix(in srgb,var(--sc) 40%,transparent);white-space:nowrap}
.ph-day{position:relative;margin:10px 0 4px -22px;padding-left:22px;font-size:12.5px;font-weight:800;color:#7fe0a0;text-transform:capitalize}
.ph-act{position:relative;display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:8px;align-items:center;padding:6px 0;font-size:14px;color:#eef4f0}
.ph-act::before{content:"";position:absolute;left:-18px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:#7fe0a0;box-shadow:0 0 0 3px rgba(14,28,22,.9)}
.ph-act .ic{font-size:18px;text-align:center}.ph-act small{font-size:12px;color:var(--muted)}
@media (max-width:600px){.ph-filt{grid-template-columns:1fr 1fr}.ph-filt label:last-child{grid-column:1/-1}}
.ph-fs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ph-f{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.2);border:1px solid rgba(255,255,255,.05);opacity:.6}
.ph-f.got{opacity:1;border-color:rgba(255,214,90,.35);background:linear-gradient(135deg,rgba(255,210,80,.1),rgba(0,0,0,.2))}
.ph-f .ic{font-size:24px;text-align:center;filter:grayscale(1)}.ph-f.got .ic{filter:none}
.ph-f small{display:block;font-size:12px;color:var(--muted)}.ph-f b{display:block;font-size:14.5px;color:#f2efe4}.ph-f em{display:block;font-style:normal;font-size:12px;color:#c8d4da}
.ph-f canvas{width:64px;height:34px}
@media (max-width:600px){.ph-fs{grid-template-columns:1fr}}
.ph-tools{display:flex;gap:6px;flex-wrap:wrap}
.ph-tools button{border:1px solid rgba(127,224,160,.25);background:rgba(0,0,0,.2);color:#dfe8ec;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer}
.ph-tools button.on{background:rgba(127,224,160,.22);border-color:#7fe0a0;color:#fff}
@media (max-width:600px){.ph-menu{gap:0 8px}.ph-item{padding:11px 6px;gap:2px 10px}.ph-item b{font-size:15px}.ph-item small{font-size:12px}.ph-tli{grid-template-columns:60px minmax(0,1fr)}.ph-tli canvas{width:60px;height:32px}.ph-tli .d{grid-column:2;text-align:left}}
</style>`);

function phIc(svg) { return `<svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg>` }
function phHead(id) { const s = PH_SEC.find(x => x[0] === id); return `<div class="fv-card"><div class="ph-head"><button class="ph-back" type="button" data-ph="">← Päevik</button><h2>${phIc(s[3])}${s[1]}</h2></div></div>` }
// statistika lehe osad (fish_stats): 0 kalasaak, 1 tegevused, 2 rekordid, 3 vanad kalad, 4 saavutused, 5 kalakogu, 6 bossid
function phKs(idx, hero) {
  if (!KS.d) { ksLoad(); return '<div class="fv-card"><p class="lead">Laen…</p></div>' }
  const html = ksTab(); if (KS.d.empty) return html;
  const parts = html.split('<section class="ks-sec">'), head = parts[0];
  const heroHtml = head.slice(head.indexOf('<div class="ks-hero">'));
  return `<div class="${head.match(/<div class="(ks[^"]*)">/)[1]}">${hero ? heroHtml : ''}${idx.map(i => parts[i + 1] ? '<section class="ks-sec">' + parts[i + 1].replace(/<\/div>\s*$/, '') : '').join('')}</div>`;
}
function phDayIso(d) { return d.toLocaleDateString('sv-SE') }
function phTab() {
  const s = PH.sec;
  if (!s) {
    const today = diToday(), last = DI.d && DI.d[0];
    return `<div class="fv-card"><h2>📔 Kalapüügi päevik</h2><p class="lead" style="margin:0">Kõik sinu kalapüügi lood ühes kohas${last ? ` · viimane püügipäev: ${last.day === today ? 'täna' : esc(diDate(last.day))}` : ''}.</p>
      <div class="ph-menu">${PH_SEC.map(([id, n, sub, ic]) => `<button class="ph-item" type="button" data-ph="${id}">${phIc(ic)}<b>${n}</b><small>${sub}</small></button>`).join('')}</div></div>`;
  }
  let h = phHead(s);
  if (s === 'ulevaade') h += phKs([0, 6, 5], true);
  else if (s === 'rekordid') h += phKs([2]) + phFirsts() + phKs([3]);
  else if (s === 'tegevused') h += phKs([1]) + phAct();
  else if (s === 'saavutused') h += phKs([4]) + phAchAll();
  else if (s === 'kalender') h += phCal();
  else if (s === 'kollektsioon') h += phColl();
  else if (s === 'saak') h += phSaak();
  return h;
}
/* ---------- Erilised sündmused: esimesed korrad ja juubelikalad ---------- */
function phFirsts() {
  if (!KS.d || !KS.d.records) return '';
  const F = KS.d.records.firsts || {}, dd = v => v ? new Date(String(v).length <= 10 ? v + 'T12:00:00' : v).toLocaleDateString('et-EE', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const fish = o => o ? { v: `${esc(ksSp(o.species))} · ${fKg(+o.weight)}`, sub: [o.spot && FD.spot[o.spot] ? FD.spot[o.spot].name : '', dd(o.at)].filter(Boolean).join(' · '), sp: o.species, r: o.rarity } : null;
  const L = [
    ['🎣', 'Esimene püütud kala', fish(F.fish)],
    ['🌟', 'Esimene legendaarne kala', fish(F.legend)],
    ['🐉', 'Esimene müütiline kala', fish(F.myth)],
    ['🧬', 'Esimene mutatsioon', F.mut ? { v: `${esc(F.mut.name || 'Hübriidkala')} · ${fKg(+F.mut.weight)}`, sub: `geneetikalaborist · ${dd(F.mut.at)}` } : null],
    ['🐋', 'Esimene rekordkala', F.giant ? Object.assign(fish(F.giant), { sub: `hiiglaslik isend · ${dd(F.giant.at)}` }) : null],
    ['⚔️', 'Esimene bossi alistamine', F.boss ? { v: 'Järvekoletis alistatud', sub: `${dd(F.boss.day)} · sinu kahju ${fmt(+F.boss.dmg)}` } : null],
    ['🏆', 'Esimene kalavõistluse võit', F.win ? { v: '1. koht', sub: dd(F.win.at) } : null],
    ['🥉', '1000. püütud kala', fish(F.n1000)],
    ['🥈', '5000. püütud kala', fish(F.n5000)],
    ['🥇', '10 000. püütud kala', fish(F.n10000)]
  ];
  const got = L.filter(x => x[2]).length;
  return `<div class="fv-card"><div class="ks-sh" style="display:flex;align-items:center;gap:8px;justify-content:space-between"><h2 style="margin:0">✨ Erilised sündmused</h2><small class="lead">${got} / ${L.length}</small></div>
    <div class="ph-fs">${L.map(([ic, t, o]) => `<div class="ph-f ${o ? 'got' : ''}"><span class="ic">${ic}</span><div><small>${t}</small><b>${o ? o.v : 'Ootab sind veel ees'}</b>${o && o.sub ? `<em>${esc(o.sub)}</em>` : ''}</div>${o && o.sp ? `<canvas data-fl="${o.sp}" data-r="${o.r}"></canvas>` : ''}</div>`).join('')}</div></div>`;
}
/* ---------- Kalender ---------- */
// kuu püügipäevad (server fish_diary(p_month)); hoitakse meeles kuude kaupa
PH.cal = {};
async function phCalLoad(mKey) {
  if (PH.cal[mKey] && (PH.cal[mKey].at > Date.now() - 60000 || PH.cal[mKey].loading)) return;
  PH.cal[mKey] = Object.assign(PH.cal[mKey] || {}, { loading: true });
  try { const d = await rpc('fish_diary', { p_month: mKey + '-01' }); PH.cal[mKey] = { d, at: Date.now() } } catch (e) { PH.cal[mKey] = { d: [], at: Date.now(), err: e.message } }
  if (FV.open && FV.tab === 'paevik' && PH.sec === 'kalender') renderFV(true);
}
function phFirstMonth() { let m = ''; for (const b of Object.values(FS.book || {})) { const k = String(b.fa || '').slice(0, 7); if (k && (!m || k < m)) m = k } return m }
function phCal() {
  const today = diToday();
  const base = PH.month ? new Date(PH.month + '-15T12:00:00') : new Date(), y = base.getFullYear(), m = base.getMonth();
  const mKey = `${y}-${String(m + 1).padStart(2, '0')}`, C = PH.cal[mKey];
  if (!C || !C.d) { phCalLoad(mKey); return '<div class="fv-card"><p class="lead">Laen püügipäevi…</p></div>' }
  if (C.at < Date.now() - 60000) phCalLoad(mKey);
  const byDay = {}; C.d.forEach(d => byDay[d.day] = d);
  const first = new Date(y, m, 1, 12), days = new Date(y, m + 1, 0).getDate(), off = (first.getDay() + 6) % 7;
  const maxN = Math.max(1, ...C.d.map(d => d.n));
  const inMonth = C.d, tot = inMonth.reduce((a, d) => a + d.n, 0);
  const oldest = phFirstMonth() || mKey, nowKey = today.slice(0, 7);
  let g = ['E', 'T', 'K', 'N', 'R', 'L', 'P'].map(x => `<span class="wd">${x}</span>`).join('') + '<span></span>'.repeat(off);
  for (let d = 1; d <= days; d++) {
    const iso = `${mKey}-${String(d).padStart(2, '0')}`, x = byDay[iso];
    g += x ? `<button type="button" class="has ${iso === today ? 'today' : ''} ${PH.day === iso ? 'sel' : ''} ${x.new ? 'new' : ''}" style="--k:${(x.n / maxN).toFixed(2)}" data-phday="${iso}" aria-label="${esc(diDate(iso))}: ${x.n} kala">${d}<small>${x.n}🐟</small></button>`
      : `<button type="button" class="${iso === today ? 'today' : ''}" disabled aria-label="${d}">${d}</button>`;
  }
  const monthName = first.toLocaleDateString('et-EE', { month: 'long', year: 'numeric' });
  let h = `<div class="fv-card"><div class="ph-mnav"><button class="ph-back" type="button" data-phm="-1" ${mKey <= oldest ? 'disabled' : ''}>‹ Eelmine</button><b>${monthName}</b><button class="ph-back" type="button" data-phm="1" ${mKey >= nowKey ? 'disabled' : ''}>Järgmine ›</button></div>
    <p class="lead" style="margin:0">${inMonth.length ? `${inMonth.length} püügipäeva · ${fmt(tot)} kala. Mida rohelisem päev, seda rohkem kala. Kollane täpp = uus liik. Vajuta päevale, et näha kokkuvõtet.` : 'Sel kuul pole veel püügipäevi.'}</p>
    <div class="ph-cal">${g}</div></div>`;
  const sel = PH.day && byDay[PH.day];
  if (sel) h += `<div class="fv-card">${diCard(sel, today)}</div>`;
  return h;
}
/* ---------- Kollektsioon: liikide ajalugu (esimene püük, rekord) ---------- */
function phColl() {
  const book = FS.book || {}, list = FD.species.filter(s => book[s.id]).map(s => ({ s, b: book[s.id] })).sort((a, b) => String(b.b.fa || '').localeCompare(String(a.b.fa || '')));
  const all = FD.species.length;
  let h = `<div class="fv-card"><p class="lead" style="margin:0"><b style="color:#eaf6fa">Avastatud ${list.length} / ${all} kalaliiki.</b> Siin on iga liigi lugu: millal ja kus selle esimest korda püüdsid, mitu korda ja milline on sinu rekord. Uusimad on üleval.</p>
    <div class="ks-bar" style="--rc:#7fe0a0"><i style="width:${(list.length / all * 100).toFixed(1)}%"></i></div></div>`;
  if (!list.length) return h + '<div class="fv-card"><p class="lead">Püüa esimene kala – siis algab sinu kollektsioon!</p></div>';
  const dt = v => v ? new Date(v).toLocaleDateString('et-EE', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  h += `<div class="fv-card"><div class="ph-tl">${list.map(({ s, b }) => { const rc = RAR2[s.rarity][1], sp = b.fs && FD.spot[b.fs];
    return `<div class="ph-tli" style="--rc:${rc}"><canvas data-fl="${s.id}" data-r="${s.rarity}"></canvas><div><b>${esc(s.name)}</b><small style="color:${rc}">${RAR2[s.rarity][0]}</small>
      <small>Püütud ${fmt(b.n)}× · rekord ${fSize(s, +b.max)}${b.rs && FD.spot[b.rs] ? ' · ' + esc(FD.spot[b.rs].name) : ''}</small></div>
      <div class="d">📖 ${dt(b.fa)}${sp ? `<br><small>${esc(sp.name)}</small>` : ''}</div></div>` }).join('')}</div>
    <div style="margin-top:10px"><button class="btn ghost" type="button" data-fa="tab" data-arg="raamat">📖 Ava Kalaraamat</button></div></div>`;
  return h;
}
/* ---------- Minu saak: kõik püütud kalad liikide kaupa ---------- */
const PH_ST = { kept: ['Saagis', '#7fe0a0'], sold: ['Müüdud', '#ffd84a'], cleaned: ['Puhastatud', '#f4a58a'], market: ['Turul', '#9ad8ff'], listed: ['Turul', '#9ad8ff'], trophy: ['Trofee', '#ffc86e'],
  tank: ['Akvaariumis', '#6ad8ff'], lab: ['Laboris', '#c49aff'], parent: ['Laboris', '#c49aff'], traded: ['Vahetatud', '#c8d4da'], delivered: ['Tellimusse', '#c8d4da'], smoked: ['Suitsutatud', '#e8b070'], released: ['Lastud vabaks', '#9ad8ff'] };
PH.log = { list: null, more: false, loading: false, f: { species: '', spot: '', rarity: '' } };
async function phLogLoad(more) {
  const L = PH.log; if (L.loading) return; L.loading = true;
  const last = more && L.list && L.list.length ? L.list[L.list.length - 1].id : null;
  try {
    const r = await rpc('fish_log', { p_species: L.f.species || null, p_spot: L.f.spot || null, p_rarity: L.f.rarity ? +L.f.rarity : null, p_before: last, p_limit: 40 });
    L.list = more && L.list ? L.list.concat(r.list) : r.list; L.more = r.more; L.err = '';
  } catch (e) { L.err = e.message; if (!L.list) L.list = [] }
  L.loading = false; if (FV.open && FV.tab === 'paevik' && PH.sec === 'saak') renderFV(true);
}
function phLogHtml() {
  const L = PH.log, book = FS.book || {};
  if (!L.list) { phLogLoad(); return '<div class="fv-card"><p class="lead">Laen püütud kalu…</p></div>' }
  const sps = FD.species.filter(s => book[s.id]).sort((a, b) => a.name.localeCompare(b.name, 'et')), spots = Object.values(FD.spot || {});
  const dt = v => { const d = new Date(v); return d.toLocaleDateString('et-EE', { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' + d.toLocaleTimeString('et-EE', { hour: '2-digit', minute: '2-digit' }) };
  let h = `<div class="fv-card"><div class="ph-filt"><label>Liik<select data-phf="species"><option value="">Kõik liigid</option>${sps.map(s => `<option value="${s.id}" ${L.f.species === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
    <label>Koht<select data-phf="spot"><option value="">Kõik kohad</option>${spots.map(s => `<option value="${s.id}" ${L.f.spot === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
    <label>Haruldus<select data-phf="rarity"><option value="">Kõik</option>${[1, 2, 3, 4, 5, 6].map(r => `<option value="${r}" ${+L.f.rarity === r ? 'selected' : ''}>${RAR2[r][0]}</option>`).join('')}</select></label></div></div>`;
  if (L.err) h += `<div class="fv-card"><p class="lead">${esc(L.err)}</p></div>`;
  if (!L.list.length) return h + '<div class="fv-card"><p class="lead">Selliseid kalu pole veel püütud.</p></div>';
  h += `<div class="fv-card"><div class="ph-sk">${L.list.map(c => { const s = FD.sp[c.species], rc = RAR2[c.rarity][1], st = PH_ST[c.status] || [c.status, '#c8d4da'], sp = FD.spot[c.spot];
    return `<div class="ph-skr ph-one" style="--rc:${rc}"><canvas data-fl="${c.species}" data-r="${c.rarity}"></canvas><div><b>${esc(s ? s.name : c.species)}</b>${c.giant ? ' <small style="color:#ffd84a">🐋 hiiglane</small>' : ''} <small style="color:${rc}">${RAR2[c.rarity][0]}</small><br>
      <small>${s ? fSize(s, +c.weight) : fKg(+c.weight)}${c.age != null ? ' · ' + fAgeTxt(+c.age) : ''} · ${sp ? esc(sp.name) : ''}${c.trap === 'droon' ? ' · 🛸 droon' : c.trap ? ' · 🪤 püünis' : ''}${c.night ? ' · 🌙' : ''}</small><br><small>${dt(c.at)}</small></div>
      <span class="ph-st" style="--sc:${st[1]}">${st[0]}</span></div>` }).join('')}</div>
    ${L.more ? `<div style="margin-top:10px;text-align:center"><button class="btn ghost" type="button" data-phmore="log" ${L.loading ? 'disabled' : ''}>${L.loading ? 'Laen…' : 'Näita rohkem'}</button></div>` : ''}</div>`;
  return h;
}
function phSaak() {
  const view = PH.view || 'liigid';
  const tabs = `<div class="ph-tools" style="margin-bottom:2px"><button type="button" class="${view === 'liigid' ? 'on' : ''}" data-phv="liigid">🐟 Liikide kaupa</button><button type="button" class="${view === 'koik' ? 'on' : ''}" data-phv="koik">📜 Iga kala eraldi</button></div>`;
  if (view === 'koik') return `<div class="fv-card">${tabs}<p class="lead" style="margin:0">Iga kala, mille oled kunagi püüdnud: millal, kus, kui suur ja mis temast sai. Uusimad on üleval.</p></div>` + phLogHtml();
  return `<div class="fv-card">${tabs}</div>` + phSaakSp();
}
function phSaakSp() {
  const book = FS.book || {}, sortBy = PH.sort || 'n';
  const list = FD.species.filter(s => book[s.id]).map(s => ({ s, b: book[s.id] }));
  list.sort((a, b) => sortBy === 'max' ? (+b.b.max / (b.s.max_w || 1)) - (+a.b.max / (a.s.max_w || 1)) : sortBy === 'r' ? b.s.rarity - a.s.rarity || b.b.n - a.b.n : b.b.n - a.b.n);
  const tot = list.reduce((a, x) => a + (+x.b.n || 0), 0), mx = Math.max(1, ...list.map(x => +x.b.n || 0));
  let h = `<div class="fv-card"><p class="lead" style="margin:0">Kokku <b style="color:#eaf6fa">${fmt(tot)}</b> püütud kala ${list.length} liigist – ka need, mis on juba müüdud, puhastatud või söödud. Praegu käes olevad kalad on vahekaardil Saak.</p>
    <div class="ph-tools"><button type="button" class="${sortBy === 'n' ? 'on' : ''}" data-phs="n">Kõige rohkem</button><button type="button" class="${sortBy === 'r' ? 'on' : ''}" data-phs="r">Haruldaseimad</button><button type="button" class="${sortBy === 'max' ? 'on' : ''}" data-phs="max">Suurimad</button>
    <button type="button" data-fa="tab" data-arg="saak">🎒 Ava Saak</button></div></div>`;
  if (!list.length) return h;
  h += `<div class="fv-card"><div class="ph-sk">${list.map(({ s, b }) => { const rc = RAR2[s.rarity][1];
    return `<div class="ph-skr" style="--rc:${rc}"><canvas data-fl="${s.id}" data-r="${s.rarity}"></canvas><div><b>${esc(s.name)}</b> <small style="color:${rc}">${RAR2[s.rarity][0]}</small><br><small>Suurim ${fSize(s, +b.max)}</small><div class="bar"><i style="width:${(b.n / mx * 100).toFixed(1)}%"></i></div></div><div class="n">${fmt(b.n)}<small style="display:block;font-size:11px;font-weight:600">püütud</small></div></div>` }).join('')}</div></div>`;
  return h;
}
/* ---------- Tegevuste ajajoon (fish_activity) ---------- */
PH.act = { list: null, more: false, loading: false };
async function phActLoad(more) {
  const A = PH.act; if (A.loading) return; A.loading = true;
  const last = more && A.list && A.list.length ? A.list[A.list.length - 1].at : null;
  try { const r = await rpc('fish_activity', { p_before: last, p_limit: 40 }); A.list = more && A.list ? A.list.concat(r.list) : r.list; A.more = r.more; A.err = '' } catch (e) { A.err = e.message; if (!A.list) A.list = [] }
  A.loading = false; if (FV.open && FV.tab === 'paevik' && PH.sec === 'tegevused') renderFV(true);
}
function phActTxt(a) {
  const d = a.data || {}, sp = id => esc((FD.sp[id] || {}).name || id || 'kala'), spot = id => esc((FD.spot[id] || {}).name || id || '');
  const T = {
    droon: ['🛸', `Droon tõi ${d.n} kala${d.spot ? ' – ' + spot(d.spot) : ''}${d.items ? ` ja ${d.items} eset` : ''}`],
    droonost: ['🛸', `Said uue drooni „${esc(d.name || '')}“`],
    tootlus: ['🔪', d.kind === 'clean' ? `Puhastasid ${d.n} kala${d.combo >= 2 ? ` · parim kombo x${d.combo}` : ''}` : `Valmistasid: ${esc(d.recipe || '')}${d.times > 1 ? ` ×${d.times}` : ''}`],
    retk: ['⛵', `Retk lõppes${d.region ? ': ' + esc(d.region) : ''}${d.gold ? ` · +${fmt(+d.gold)} kulda` : ''}`],
    laev: ['🚢', `Ehitasid laeva „${esc(d.name || '')}“`],
    maja: ['🏚', `Taastasid Kalurimajas: ${esc(d.room || '')}`],
    majaup: ['🔨', `Hakkasid uuendama: ${esc(d.room || '')}`],
    ach: ['🎖', `Avasid saavutuse „${esc(d.name || d.id)}“`],
    prize: ['🏆', `Võistluse auhind – ${d.place}. koht`],
    kalatund: ['🐉', `Kalatund: ${fmt(+d.pts || 0)} punkti, ${d.fish || 0} kala`],
    duel: ['⚔️', d.draw ? `Kahevõitlus${d.vs ? ' vs ' + esc(d.vs) : ''} jäi viiki` : d.won ? `Võitsid kahevõitluse${d.vs ? ' vs ' + esc(d.vs) : ''}${d.stake ? ` (+${fmt(+d.stake)} kulda)` : ''}` : `Kaotasid kahevõitluse${d.vs ? ' vs ' + esc(d.vs) : ''}`],
    secret: ['📜', 'Leidsid ühe saladuse'],
    n_first: ['✨', `Püüdsid kuningriigi esimesena liigi ${sp(d.species)}`],
    n_catch: ['🌟', `Püüdsid haruldase kala: ${sp(d.species)}${d.weight ? ' ' + fKg(+d.weight) : ''}`],
    n_giant: ['🐋', `Püüdsid hiiglase: ${sp(d.species)}${d.weight ? ' ' + fKg(+d.weight) : ''}`],
    n_grecord: ['🏆', `Uus mängurekord: ${sp(d.species)}${d.weight ? ' ' + fKg(+d.weight) : ''}`],
    n_pbig: ['🎣', `Elu suurim kala: ${sp(d.species)}${d.weight ? ' ' + fKg(+d.weight) : ''}`],
    n_chest: ['💰', `Leidsid kuldse aardekirstu${d.gold ? ` (+${fmt(+d.gold)} kulda)` : ''}`],
    n_comp: ['🏅', 'Said võistlusel auhinnakoha'],
    n_boss: ['⚔️', 'Andsid järvekoletisele viimase löögi!'],
    n_kalatund: ['👑', `Võitsid Kalatunni${d.pts ? ` (${fmt(+d.pts)} punkti)` : ''}`],
    n_kuldne: ['✨', `Leidsid Kalatunni kuldse kala: ${sp(d.species)}`]
  };
  return T[a.kind] || [a.kind.startsWith('n_') ? '📰' : '•', esc(a.kind.replace(/^n_/, ''))];
}
function phAct() {
  const A = PH.act;
  if (!A.list) { phActLoad(); return '<div class="fv-card"><p class="lead">Laen tegevusi…</p></div>' }
  let h = `<div class="fv-card"><h2>🕓 Ajajoon</h2><p class="lead" style="margin:0">Kõik, mida oled kalurina teinud – uusimad üleval. Droon, puhastamine, retked ja Kalurimaja kogunevad siia alates tänasest.</p>`;
  if (!A.list.length) return h + '<p class="lead">Siia ilmuvad sinu tegevused: püütud rekordid, puhastused, droon, retked, võistlused ja palju muud.</p></div>';
  let lastDay = '';
  h += `<div class="ph-tl">${A.list.map(a => { const [ic, t] = phActTxt(a), d = new Date(a.at), day = d.toLocaleDateString('et-EE', { weekday: 'long', day: 'numeric', month: 'long' });
    const sep = day !== lastDay ? `<div class="ph-day">${esc(day)}</div>` : ''; lastDay = day;
    return `${sep}<div class="ph-act"><span class="ic">${ic}</span><span>${t}</span><small>${d.toLocaleTimeString('et-EE', { hour: '2-digit', minute: '2-digit' })}</small></div>` }).join('')}</div>
    ${A.more ? `<div style="margin-top:10px;text-align:center"><button class="btn ghost" type="button" data-phmore="act" ${A.loading ? 'disabled' : ''}>${A.loading ? 'Laen…' : 'Näita vanemaid'}</button></div>` : ''}</div>`;
  return h;
}
/* ---------- Saavutused: kõik märgid ja tiitlid ---------- */
function phAchAll() {
  const got = FS.ach || {};
  return `<div class="fv-card"><h2>Kõik märgid ja tiitlid</h2><p class="lead">Avatud ${Object.keys(got).length} / ${FD.achs.length}. Mõned saavutused annavad tiitli, mida näevad ka teised mängijad.</p>
    <div class="ctrl"><div class="field"><label for="fvTitle">Sinu tiitel</label><select id="fvTitle" data-fa="title"><option value="">Ilma tiitlita</option>${(FS.titles || []).map(t => `<option ${t === FS.title ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div></div>
    <div class="achl">${FD.achs.map(a => `<div class="achc ${got[a.id] ? 'got' : ''}"><b>${got[a.id] ? '★ ' : ''}${esc(a.name)}</b><small>${esc(a.descr)}</small><small>${a.reward_gold ? `+${a.reward_gold} kulda ` : ''}${a.reward_xp ? `+${a.reward_xp} kogemust` : ''}${a.title ? ` · tiitel „${esc(a.title)}“` : ''}</small></div>`).join('')}</div></div>`;
}
FTAB_FN.paevik = phTab;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ph],[data-phday],[data-phm],[data-phs],[data-phv],[data-phmore]'); if (!b || b.disabled) return;
  if (b.dataset.phmore) { if (b.dataset.phmore === 'log') phLogLoad(true); else phActLoad(true); return }
  if (b.dataset.phv) { PH.view = b.dataset.phv; renderFV(true); return }
  if (b.dataset.ph != null) { PH.sec = b.dataset.ph; PH.day = ''; if (PH.sec === 'tegevused') phActLoad(); if (PH.sec === 'saak' && PH.view === 'koik') phLogLoad(); if (PH.sec === 'kalender' || PH.sec === '') diLoad(); if (['ulevaade', 'rekordid', 'tegevused', 'saavutused'].includes(PH.sec)) { KS.anim = ''; ksLoad() } }
  else if (b.dataset.phday) PH.day = PH.day === b.dataset.phday ? '' : b.dataset.phday;
  else if (b.dataset.phm) { const base = PH.month ? new Date(PH.month + '-15T12:00:00') : new Date(); base.setMonth(base.getMonth() + +b.dataset.phm); PH.month = phDayIso(base).slice(0, 7); PH.day = '' }
  else if (b.dataset.phs) PH.sort = b.dataset.phs;
  renderFV(true);
  const fv = document.getElementById('fishView'); if (fv && b.dataset.ph != null) fv.scrollTop = 0;
});
document.addEventListener('change', e => {
  const sel = e.target.closest('[data-phf]'); if (!sel) return;
  PH.log.f[sel.dataset.phf] = sel.value; PH.log.list = null; phLogLoad(); renderFV(true);
});
// vanad lingid statistikale suunatakse päeviku ülevaatesse
{
  const _r = renderFV;
  renderFV = function (force) { if (FV.open && FV.tab === 'stats') { FV.tab = 'paevik'; PH.sec = 'ulevaade' } return _r.apply(this, arguments) };
}
