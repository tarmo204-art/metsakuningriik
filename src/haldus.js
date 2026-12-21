/* =====================================================================
   Mängu omaniku haldus + teated ja kingitused kõigile
   - Kõigile: ülal ilmuvad omaniku teated (saab sulgeda) ja kingitused („Võta vastu“).
   - Omanikule (app_admins): kalapüügis vahekaart „👑 Haldus“ – sündmuste ajakava (48 h),
     teadete ja kingituste saatmine. Kõik kontrollid on serveris (fx_admin).
   ===================================================================== */
const GN = { d: null, at: 0, loading: false, ad: null, busy: false };
const GN_EV = { torm: ['⛈️', 'Torm'], udu: ['🌫️', 'Udu'], parv: ['🐟', 'Kalaparv'], valitseja: ['🐉', 'Sügavuste Valitseja'], onn: ['🍀', 'Õnnetund'], none: ['🚫', 'Sündmus eemaldatud'] };
const GN_KIND = { info: ['ℹ️', 'Info', '#6ab8ff'], event: ['🎉', 'Üritus', '#ffd84a'], warn: ['⚠️', 'Hoiatus', '#ff9a6a'] };
const GN_RES = [['wood', 'Puit'], ['stone', 'Kivi'], ['berries', 'Marjad'], ['food', 'Toit'], ['water', 'Vesi'], ['gold', 'Kuningriigi kuld']];
document.head.insertAdjacentHTML('beforeend', `<style>
#gnBar{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:70;display:grid;gap:8px;width:min(560px,calc(100vw - 20px));pointer-events:none}
.gn-n{pointer-events:auto;display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:start;padding:11px 12px 11px 14px;border-radius:14px;background:rgba(10,24,30,.96);border:1px solid color-mix(in srgb,var(--gc) 55%,transparent);
  box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.03) inset;animation:gnIn .4s cubic-bezier(.2,.9,.3,1.2)}
@keyframes gnIn{from{opacity:0;transform:translateY(-12px)}}
.gn-n .ic{font-size:22px;line-height:1.2}.gn-n b{display:block;color:#f6ebc6;font-size:15px}.gn-n p{margin:2px 0 0;font-size:13.5px;color:#d8e4e8;white-space:pre-wrap}
.gn-n small{display:block;margin-top:4px;font-size:11.5px;color:var(--muted)}
.gn-x{border:0;background:rgba(255,255,255,.08);color:#dfe8ec;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:14px}
.gn-gift{--gc:#ffd84a;background:linear-gradient(135deg,rgba(80,56,10,.97),rgba(14,28,30,.97))}
.gn-gift .btn{margin-top:8px}
.gn-rw{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.gn-rw span{padding:3px 8px;border-radius:999px;background:rgba(0,0,0,.3);font-size:12.5px;color:#ffe8a8}
.ad-ev{display:grid;gap:6px}
.ad-evr{display:grid;grid-template-columns:110px 1fr auto;gap:10px;align-items:center;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.2)}
.ad-evr.cu{border:1px solid rgba(255,216,74,.4)}.ad-evr.no{opacity:.6}
.ad-evr .t{font-size:13px;color:#c8d4da}.ad-evr .t b{display:block;font-size:15px;color:#fff}.ad-evr .k{font-size:14.5px;color:#eef4f0}.ad-evr .k small{display:block;font-size:12px;color:var(--muted)}
.ad-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;align-items:end}
.ad-form label{display:grid;gap:3px;min-width:0;font-size:12px;color:var(--muted)}
.ad-form input,.ad-form select,.ad-form textarea{width:100%;min-width:0;box-sizing:border-box;padding:8px 9px;border-radius:10px;background:rgba(0,0,0,.3);color:#eef4f0;border:1px solid rgba(255,216,74,.25);font:inherit;font-size:14px}
.ad-form textarea{min-height:70px;resize:vertical}.ad-form .wide{grid-column:1/-1}
.ad-li{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.2);margin-top:6px}
.ad-li b{color:#f6ebc6}.ad-li small{display:block;color:var(--muted);font-size:12px}
.ad-stat{display:flex;gap:8px;flex-wrap:wrap}.ad-stat span{padding:6px 12px;border-radius:999px;background:rgba(255,216,74,.12);border:1px solid rgba(255,216,74,.3);font-size:13px;color:#ffe8a8}
@media (max-width:600px){.ad-evr{grid-template-columns:84px 1fr}.ad-evr .act{grid-column:1/-1;display:flex;gap:6px}}
</style>`);

function gnSeen() { try { return JSON.parse(localStorage.getItem('mk.gnSeen') || '[]') } catch (e) { return [] } }
async function gnLoad() {
  if (GN.loading || typeof CL === 'undefined' || !CL.user) return; GN.loading = true;
  try { GN.d = await rpc('game_news'); GN.at = Date.now() } catch (e) { }
  GN.loading = false; gnRender();
  if (GN.d && GN.d.admin && !FTABS.haldus) { FTABS.haldus = '👑 Haldus'; if (FV.open) renderFV(true) }
}
function gnRender() {
  let bar = document.getElementById('gnBar'); if (!bar) { bar = document.createElement('div'); bar.id = 'gnBar'; bar.setAttribute('aria-live', 'polite'); document.body.appendChild(bar) }
  const d = GN.d; if (!d) { bar.innerHTML = ''; return }
  const seen = gnSeen(), until = v => v ? `kehtib kuni ${new Date(v).toLocaleString('et-EE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : '';
  const ns = (d.notices || []).filter(n => !seen.includes(n.id)).slice(0, 3).map(n => { const K = GN_KIND[n.kind] || GN_KIND.info;
    return `<div class="gn-n" style="--gc:${K[2]}"><span class="ic">${K[0]}</span><div><b>${esc(n.title)}</b>${n.body ? `<p>${esc(n.body)}</p>` : ''}<small>📣 Teade mängu omanikult</small></div><button class="gn-x" type="button" data-gnx="${n.id}" aria-label="Sulge teade">✕</button></div>` });
  const gs = (d.gifts || []).slice(0, 2).map(g => { const rw = [];
    if (g.gold) rw.push(`🪙 ${fmt(g.gold)} kulda`);
    for (const [k, q] of Object.entries(g.baits || {})) rw.push(`🪱 ${q} × ${esc((FD.bait && FD.bait[k] && FD.bait[k].name) || k)}`);
    for (const [k, q] of Object.entries(g.res || {})) rw.push(`📦 ${q} × ${esc((GN_RES.find(x => x[0] === k) || [k, k])[1])}`);
    return `<div class="gn-n gn-gift"><span class="ic">🎁</span><div><b>${esc(g.title)}</b>${g.msg ? `<p>${esc(g.msg)}</p>` : ''}<div class="gn-rw">${rw.map(x => `<span>${x}</span>`).join('')}</div>
      <button class="btn sm" type="button" data-gngift="${g.id}" ${GN.busy ? 'disabled' : ''}>🎁 Võta vastu</button><small>Kingitus mängu omanikult kõigile mängijatele${g.until ? ' · ' + until(g.until) : ''}</small></div><span></span></div>` });
  bar.innerHTML = gs.join('') + ns.join('');
}
async function gnClaim(id) {
  if (GN.busy) return; GN.busy = true; gnRender();
  try {
    const r = await rpc('gift_claim', { p_id: id }); GN.d = r; const g = r.claimed;
    toast(`🎁 ${g.title}: kingitus vastu võetud!${g.res && Object.keys(g.res).length ? ' Kuningriigi varud ootavad postkastis.' : ''}`, 'gold', 'gold');
    if (typeof sfx === 'function') sfx('levelup');
    try { await refreshFS() } catch (e) { } if (typeof kassaSync === 'function') kassaSync();
  } catch (e) { toast(e.message, 'bad') }
  GN.busy = false; gnRender();
}
document.addEventListener('click', e => {
  const x = e.target.closest('[data-gnx]'); if (x) { const s = gnSeen(); s.push(+x.dataset.gnx); try { localStorage.setItem('mk.gnSeen', JSON.stringify(s.slice(-50))) } catch (er) { } gnRender(); return }
  const g = e.target.closest('[data-gngift]'); if (g && !g.disabled) gnClaim(+g.dataset.gngift);
});
// laadimine: kohe pärast sisselogimist ja iga 5 minuti järel
(function gnBoot() { if (typeof CL === 'undefined' || !CL.user) { setTimeout(gnBoot, 2500); return } gnLoad(); setInterval(() => { if (!document.hidden) gnLoad() }, 300000) })();
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - GN.at > 120000) gnLoad() });

/* ---------- Omaniku haldus ---------- */
async function adLoad() { try { GN.ad = await rpc('admin_state'); GN.ad._at = Date.now() } catch (e) { GN.ad = { err: e.message } } if (FV.open && FV.tab === 'haldus') renderFV(true) }
function adT(v) { const d = new Date(v); return d.toLocaleTimeString('et-EE', { hour: '2-digit', minute: '2-digit' }) }
function adDay(v) { const d = new Date(v), t = new Date(); const td = t.toDateString(), tm = new Date(t.getTime() + 864e5).toDateString(); return d.toDateString() === td ? 'Täna' : d.toDateString() === tm ? 'Homme' : d.toLocaleDateString('et-EE', { weekday: 'short', day: 'numeric', month: 'short' }) }
function adLocalIso(ms) { const d = new Date(ms); d.setSeconds(0, 0); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16) }
function adTab() {
  const A = GN.ad;
  if (!A) { adLoad(); return '<div class="fv-card"><p class="lead">Laen haldust…</p></div>' }
  if (A.err) return `<div class="fv-card"><p class="lead">${esc(A.err)}</p></div>`;
  const spots = Object.values(FD.spot || {});
  let h = `<div class="fv-card"><h2>👑 Mängu haldus</h2><p class="lead" style="margin:0">Seda vahekaarti näed ainult sina kui mängu omanik.</p>
    <div class="ad-stat"><span>👥 ${fmt(A.players)} kalurit kokku</span><span>🎣 ${fmt(A.active)} püüdis viimase 7 päeva jooksul</span></div></div>`;
  // sündmused
  h += `<div class="fv-card"><h2>📅 Sündmuste ajakava</h2><p class="lead" style="margin:0">Järgmise 48 tunni sündmused. Saad sündmuse eemaldada, muuta või lisada uue. Kuldse raamiga on sinu muudetud.</p>
    <div class="ad-form"><label>Sündmus<select id="adEvK">${['onn', 'valitseja', 'torm', 'udu', 'parv'].map(k => `<option value="${k}">${GN_EV[k][0]} ${GN_EV[k][1]}</option>`).join('')}</select></label>
      <label>Algus<input type="datetime-local" id="adEvT" value="${adLocalIso(Date.now() + 15 * 6e4)}"></label>
      <label>Kestus<select id="adEvD"><option value="">Tavaline</option>${[2, 5, 10, 15, 20, 30, 45, 60, 90, 120].map(m => `<option value="${m}">${m < 60 ? m + ' min' : String(m / 60).replace('.', ',') + ' h'}</option>`).join('')}</select></label>
      <label>Koht (kalaparvele)<select id="adEvS">${spots.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label>
      <button class="btn" type="button" data-ad="evadd" ${GN.busy ? 'disabled' : ''}>➕ Lisa sündmus</button></div>
    <small class="lead">Tavaline kestus: Õnnetund 10 min, Valitseja 4 min, torm 3 min, udu 2 min, kalaparv 1,5 min. Kestuse saad ise valida (kuni 2 h). Õnnetunnile, Valitsejale ja tormile eelneb 2 min hoiatus. Pika sündmuse ajal automaatseid sündmusi ei tule.</small>
    <div class="ad-ev">${(A.events || []).map(e => { const K = GN_EV[e.kind] || ['•', e.kind], sp = e.spot && FD.spot[e.spot];
      return `<div class="ad-evr ${e.custom ? 'cu' : ''} ${e.kind === 'none' ? 'no' : ''}"><div class="t">${adDay(e.start)}<b>${adT(e.start)}${e.kind !== 'none' ? '–' + adT(e.end) : ''}</b></div>
        <div class="k">${K[0]} ${K[1]}${sp ? ` · ${esc(sp.name)}` : ''}${e.kind !== 'none' ? ` <small style="display:inline">· ${String(Math.round((Date.parse(e.end) - Date.parse(e.start)) / 6e4 * 10) / 10).replace('.', ',')} min</small>` : ''}<small>${e.custom ? 'Sinu muudetud' : 'Automaatne'}${e.kind !== 'none' && e.warn !== e.start ? ` · hoiatus ${adT(e.warn)}` : ''}</small></div>
        <div class="act">${e.kind !== 'none' ? `<button class="btn sm ghost" type="button" data-ad="evdel" data-arg="${e.slot}">🚫 Eemalda</button>` : ''}${e.custom ? `<button class="btn sm ghost" type="button" data-ad="evauto" data-arg="${e.slot}">↺ Automaatseks</button>` : ''}</div></div>` }).join('') || '<p class="lead">Järgmise 48 tunni jooksul sündmusi pole.</p>'}</div></div>`;
  // teated
  h += `<div class="fv-card"><h2>📣 Teated kõigile</h2><p class="lead" style="margin:0">Teade ilmub kõigile mängijatele ekraani ülaossa. Mängija saab selle sulgeda.</p>
    <div class="ad-form"><label class="wide">Pealkiri<input id="adNT" maxlength="80" placeholder="nt Jõuluüritus algab!"></label>
      <label class="wide">Tekst<textarea id="adNB" maxlength="600" placeholder="Mida mängijad peaksid teadma?"></textarea></label>
      <label>Liik<select id="adNK">${Object.entries(GN_KIND).map(([k, v]) => `<option value="${k}">${v[0]} ${v[1]}</option>`).join('')}</select></label>
      <label>Kehtib<select id="adNH"><option value="1">1 tund</option><option value="6">6 tundi</option><option value="24" selected>1 päev</option><option value="72">3 päeva</option><option value="168">1 nädal</option><option value="0">Kuni kustutan</option></select></label>
      <button class="btn" type="button" data-ad="nadd" ${GN.busy ? 'disabled' : ''}>📣 Saada teade</button></div>
    ${(A.notices || []).map(n => { const K = GN_KIND[n.kind] || GN_KIND.info, on = !n.ends_at || Date.parse(n.ends_at) > Date.now();
      return `<div class="ad-li"><div><b>${K[0]} ${esc(n.title)}</b><small>${esc(n.body || '')}</small><small>${on ? (n.ends_at ? 'Kehtib kuni ' + adDay(n.ends_at) + ' ' + adT(n.ends_at) : 'Kehtib kuni kustutad') : 'Aegunud'}</small></div><button class="btn sm ghost" type="button" data-ad="ndel" data-arg="${n.id}">🗑 Kustuta</button></div>` }).join('')}</div>`;
  // kingitused
  const baits = (FD.baits || []).filter(b => b.consumable);
  h += `<div class="fv-card"><h2>🎁 Kingitused kõigile</h2><p class="lead" style="margin:0">Iga mängija saab kingituse ühe korra kätte, vajutades „Võta vastu“. Kuld ja sööt lähevad kohe kalurile, kuningriigi varud postkasti.</p>
    <div class="ad-form"><label class="wide">Pealkiri<input id="adGT" maxlength="80" placeholder="nt Häid jõule!"></label>
      <label class="wide">Sõnum<input id="adGM" maxlength="400" placeholder="Aitäh, et mängite!"></label>
      <label>Kalastaja kuld<input id="adGG" type="number" min="0" max="1000000" value="0"></label>
      <label>Sööt<select id="adGB"><option value="">— ei midagi —</option>${baits.map(b => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select></label>
      <label>Söödakogus<input id="adGBQ" type="number" min="0" max="10000" value="0"></label>
      ${GN_RES.map(([k, n]) => `<label>${n}<input id="adGR_${k}" type="number" min="0" max="100000" value="0"></label>`).join('')}
      <label>Kehtib<select id="adGH"><option value="24">1 päev</option><option value="72" selected>3 päeva</option><option value="168">1 nädal</option><option value="0">Kuni kustutan</option></select></label>
      <button class="btn" type="button" data-ad="gadd" ${GN.busy ? 'disabled' : ''}>🎁 Saada kingitus</button></div>
    ${(A.gifts || []).map(g => { const on = !g.ends_at || Date.parse(g.ends_at) > Date.now();
      return `<div class="ad-li"><div><b>🎁 ${esc(g.title)}</b><small>${[g.gold ? fmt(g.gold) + ' kulda' : '', ...Object.entries(g.baits || {}).map(([k, q]) => q + ' × ' + ((FD.bait[k] || {}).name || k)), ...Object.entries(g.res || {}).map(([k, q]) => q + ' × ' + (GN_RES.find(x => x[0] === k) || [k, k])[1])].filter(Boolean).join(' · ')}</small>
        <small>${fmt(g.claims)} mängijat võttis vastu · ${on ? (g.ends_at ? 'kehtib kuni ' + adDay(g.ends_at) + ' ' + adT(g.ends_at) : 'kehtib kuni kustutad') : 'aegunud'}</small></div><button class="btn sm ghost" type="button" data-ad="gdel" data-arg="${g.id}">🗑 Kustuta</button></div>` }).join('')}</div>`;
  return h;
}
async function adAct(a, arg) {
  if (GN.busy) return; const v = id => (document.getElementById(id) || {}).value;
  let fn, args;
  if (a === 'evadd') { const t = v('adEvT'); if (!t) return toast('Vali algusaeg', 'bad'); fn = 'admin_event_set'; args = { p_slot: null, p_kind: v('adEvK'), p_start: new Date(t).toISOString(), p_spot: v('adEvK') === 'parv' ? v('adEvS') : null, p_min: v('adEvD') ? +v('adEvD') : null } }
  else if (a === 'evdel') { fn = 'admin_event_set'; args = { p_slot: +arg, p_kind: 'none' } }
  else if (a === 'evauto') { fn = 'admin_event_set'; args = { p_slot: +arg, p_kind: 'auto' } }
  else if (a === 'nadd') { fn = 'admin_notice_add'; args = { p_title: v('adNT'), p_body: v('adNB'), p_kind: v('adNK'), p_hours: +v('adNH') } }
  else if (a === 'ndel') { fn = 'admin_notice_del'; args = { p_id: +arg } }
  else if (a === 'gadd') {
    const baits = {}, res = {}; if (v('adGB') && +v('adGBQ') > 0) baits[v('adGB')] = Math.round(+v('adGBQ'));
    GN_RES.forEach(([k]) => { const q = Math.round(+v('adGR_' + k) || 0); if (q > 0) res[k] = q });
    if (!(+v('adGG') > 0) && !Object.keys(baits).length && !Object.keys(res).length) return toast('Lisa kingitusse midagi (kuld, sööt või varud)', 'bad');
    fn = 'admin_gift_add'; args = { p_title: v('adGT'), p_msg: v('adGM'), p_gold: Math.round(+v('adGG') || 0), p_baits: baits, p_res: res, p_hours: +v('adGH') };
  }
  else if (a === 'gdel') { fn = 'admin_gift_del'; args = { p_id: +arg } }
  if (!fn) return;
  GN.busy = true; renderFV(true);
  try {
    GN.ad = await rpc(fn, args); GN.ad._at = Date.now();
    toast({ evadd: 'Sündmus lisatud', evdel: 'Sündmus eemaldatud', evauto: 'Sündmus on jälle automaatne', nadd: '📣 Teade saadetud kõigile', ndel: 'Teade kustutatud', gadd: '🎁 Kingitus saadetud kõigile', gdel: 'Kingitus kustutatud' }[a], 'good');
    gnLoad();
  } catch (e) { toast(e.message, 'bad') }
  GN.busy = false; renderFV(true);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ad]'); if (b && !b.disabled) adAct(b.dataset.ad, b.dataset.arg) });
FTAB_FN.haldus = adTab;
if (typeof FT_SVG !== 'undefined') FT_SVG.haldus = '<path d="M3 18h18l-1.5-10-4.5 4-3-7-3 7-4.5-4z"/><path d="M3 20.5h18"/>';
