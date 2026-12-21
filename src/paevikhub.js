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
  else if (s === 'rekordid') h += phKs([2, 3]);
  else if (s === 'tegevused') h += phKs([1]);
  else if (s === 'saavutused') h += phKs([4]) + phAchAll();
  else if (s === 'kalender') h += phCal();
  else if (s === 'kollektsioon') h += phColl();
  else if (s === 'saak') h += phSaak();
  return h;
}
/* ---------- Kalender ---------- */
function phCal() {
  if (!DI.d) { diLoad(); return '<div class="fv-card"><p class="lead">Laen püügipäevi…</p></div>' }
  const today = diToday(), byDay = {}; DI.d.forEach(d => byDay[d.day] = d);
  const base = PH.month ? new Date(PH.month + '-15T12:00:00') : new Date(), y = base.getFullYear(), m = base.getMonth();
  const first = new Date(y, m, 1, 12), days = new Date(y, m + 1, 0).getDate(), off = (first.getDay() + 6) % 7;
  const maxN = Math.max(1, ...DI.d.map(d => d.n)), mKey = `${y}-${String(m + 1).padStart(2, '0')}`;
  const inMonth = DI.d.filter(d => d.day.startsWith(mKey)), tot = inMonth.reduce((a, d) => a + d.n, 0);
  const oldest = DI.d.length ? DI.d[DI.d.length - 1].day.slice(0, 7) : mKey, nowKey = today.slice(0, 7);
  let g = ['E', 'T', 'K', 'N', 'R', 'L', 'P'].map(x => `<span class="wd">${x}</span>`).join('') + '<span></span>'.repeat(off);
  for (let d = 1; d <= days; d++) {
    const iso = `${mKey}-${String(d).padStart(2, '0')}`, x = byDay[iso];
    g += x ? `<button type="button" class="has ${iso === today ? 'today' : ''} ${PH.day === iso ? 'sel' : ''} ${x.new ? 'new' : ''}" style="--k:${(x.n / maxN).toFixed(2)}" data-phday="${iso}" aria-label="${esc(diDate(iso))}: ${x.n} kala">${d}<small>${x.n}🐟</small></button>`
      : `<button type="button" class="${iso === today ? 'today' : ''}" disabled aria-label="${d}">${d}</button>`;
  }
  const monthName = first.toLocaleDateString('et-EE', { month: 'long', year: 'numeric' });
  let h = `<div class="fv-card"><div class="ph-mnav"><button class="ph-back" type="button" data-phm="-1" ${mKey <= oldest ? 'disabled' : ''}>‹ Eelmine</button><b>${monthName}</b><button class="ph-back" type="button" data-phm="1" ${mKey >= nowKey ? 'disabled' : ''}>Järgmine ›</button></div>
    <p class="lead" style="margin:0">${inMonth.length ? `${inMonth.length} püügipäeva · ${fmt(tot)} kala. Mida rohelisem päev, seda rohkem kala. Kollane täpp = uus liik. Vajuta päevale, et näha kokkuvõtet.` : 'Sel kuul pole veel püügipäevi.'}</p>
    <div class="ph-cal">${g}</div><small class="lead">Päevikus on viimased 30 püügipäeva.</small></div>`;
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
function phSaak() {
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
/* ---------- Saavutused: kõik märgid ja tiitlid ---------- */
function phAchAll() {
  const got = FS.ach || {};
  return `<div class="fv-card"><h2>Kõik märgid ja tiitlid</h2><p class="lead">Avatud ${Object.keys(got).length} / ${FD.achs.length}. Mõned saavutused annavad tiitli, mida näevad ka teised mängijad.</p>
    <div class="ctrl"><div class="field"><label for="fvTitle">Sinu tiitel</label><select id="fvTitle" data-fa="title"><option value="">Ilma tiitlita</option>${(FS.titles || []).map(t => `<option ${t === FS.title ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div></div>
    <div class="achl">${FD.achs.map(a => `<div class="achc ${got[a.id] ? 'got' : ''}"><b>${got[a.id] ? '★ ' : ''}${esc(a.name)}</b><small>${esc(a.descr)}</small><small>${a.reward_gold ? `+${a.reward_gold} kulda ` : ''}${a.reward_xp ? `+${a.reward_xp} kogemust` : ''}${a.title ? ` · tiitel „${esc(a.title)}“` : ''}</small></div>`).join('')}</div></div>`;
}
FTAB_FN.paevik = phTab;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ph],[data-phday],[data-phm],[data-phs]'); if (!b || b.disabled) return;
  if (b.dataset.ph != null) { PH.sec = b.dataset.ph; PH.day = ''; if (PH.sec === 'kalender' || PH.sec === '') diLoad(); if (['ulevaade', 'rekordid', 'tegevused', 'saavutused'].includes(PH.sec)) { KS.anim = ''; ksLoad() } }
  else if (b.dataset.phday) PH.day = PH.day === b.dataset.phday ? '' : b.dataset.phday;
  else if (b.dataset.phm) { const base = PH.month ? new Date(PH.month + '-15T12:00:00') : new Date(); base.setMonth(base.getMonth() + +b.dataset.phm); PH.month = phDayIso(base).slice(0, 7); PH.day = '' }
  else if (b.dataset.phs) PH.sort = b.dataset.phs;
  renderFV(true);
  const fv = document.getElementById('fishView'); if (fv && b.dataset.ph != null) fv.scrollTop = 0;
});
// vanad lingid statistikale suunatakse päeviku ülevaatesse
{
  const _r = renderFV;
  renderFV = function (force) { if (FV.open && FV.tab === 'stats') { FV.tab = 'paevik'; PH.sec = 'ulevaade' } return _r.apply(this, arguments) };
}
