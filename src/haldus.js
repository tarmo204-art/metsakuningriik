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
.gn-n .gn-ic{font-size:22px;line-height:1.2}.gn-n b{display:block;color:#f6ebc6;font-size:15px}.gn-n p{margin:2px 0 0;font-size:13.5px;color:#d8e4e8;white-space:pre-wrap}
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
@media (max-width:480px){.ad-seg button{font-size:13px;padding:11px 4px}.ad-seg i{position:absolute;top:-5px;right:-2px;background:#e0574a!important;color:#fff;min-width:14px}}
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
  const seen = gnSeen();
  const ns = (d.notices || []).filter(n => !seen.includes(n.id)).slice(0, 3).map(n => gnNoticeCard(n));
  const gs = (d.gifts || []).slice(0, 2).map(g => gnGiftCard(g));
  bar.innerHTML = gs.join('') + ns.join('');
}
function gnRewards(g) { const rw = [];
  if (g.things) { if (g.gold) rw.push(`🪙 ${fmt(g.gold)} kulda`); g.things.forEach(t => rw.push(`${t.ic} ${fmt(t.qty)} × ${esc(t.name)}`)); for (const [k, q] of Object.entries(g.res || {})) rw.push(`📦 ${q} × ${esc((GN_RES.find(x => x[0] === k) || [k, k])[1])}`); return rw }
  if (g.gold) rw.push(`🪙 ${fmt(g.gold)} kulda`);
  for (const [k, q] of Object.entries(g.baits || {})) rw.push(`🪱 ${q} × ${esc((FD.bait && FD.bait[k] && FD.bait[k].name) || k)}`);
  for (const [k, q] of Object.entries(g.res || {})) rw.push(`📦 ${q} × ${esc((GN_RES.find(x => x[0] === k) || [k, k])[1])}`);
  return rw }
function gnUntil(v) { return v ? `kehtib kuni ${new Date(v).toLocaleString('et-EE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : '' }
function gnGiftCard(g, prev) {
  return `<div class="gn-n gn-gift"><span class="gn-ic">🎁</span><div><b>${esc(g.title || 'Kingitus')}</b>${g.msg ? `<p>${esc(g.msg)}</p>` : ''}<div class="gn-rw">${gnRewards(g).map(x => `<span>${x}</span>`).join('') || (prev ? '<span>Lisa kingitusse midagi</span>' : '')}</div>
    <button class="btn sm" type="button" ${prev ? 'tabindex="-1" aria-hidden="true"' : `data-gngift="${g.id}"`} ${GN.busy && !prev ? 'disabled' : ''}>🎁 Võta vastu</button><small>${g.personal ? 'Isiklik kingitus mängu omanikult sulle' : 'Kingitus mängu omanikult kõigile mängijatele'}${g.until ? ' · ' + gnUntil(g.until) : ''}</small></div><span></span></div>` }
function gnNoticeCard(n, prev) { const K = GN_KIND[n.kind] || GN_KIND.info;
  return `<div class="gn-n" style="--gc:${K[2]}"><span class="gn-ic">${K[0]}</span><div><b>${esc(n.title || 'Pealkiri')}</b>${n.body ? `<p>${esc(n.body)}</p>` : ''}<small>📣 ${n.personal ? 'Isiklik teade mängu omanikult' : 'Teade mängu omanikult'}</small></div><button class="gn-x" type="button" ${prev ? 'tabindex="-1" aria-hidden="true"' : `data-gnx="${n.id}"`} aria-label="Sulge teade">✕</button></div>` }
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
// AF hoiab vormide sisu, et ümberjoonistamisel midagi kaotsi ei läheks
const AF = { sec: 'ev', evKind: 'onn', evIn: 15, evAt: '', evDur: '', evSpot: '', edit: null,
  nT: '', nB: '', nK: 'info', nH: 24, nIn: 0, nAt: '',
  gT: '', gM: '', gG: 0, gX: {}, gSel: '', gSelQ: 1, gR: {}, gH: 72, gIn: 0, gAt: '', gOk: false,
  nOne: '', nTo: null, gOne: '', gTo: null, q: '' };
const AD_EVD = { onn: '3× õnn ja 2× suuremad kalad kõigile', valitseja: 'Sügavuste Valitseja võib näkata (tase 20+)', torm: 'Vesi läheb tormiseks, enne tormi näkkab ahnelt', udu: 'Udu katab kõik püügikohad', parv: 'Valitud kohas näkkab 2× kiiremini' };
const AD_DEF = { onn: 10, valitseja: 4, torm: 3, udu: 2, parv: 1.5 };
const AD_IN = [[0, 'Kohe'], [5, '5 min'], [15, '15 min'], [30, '30 min'], [60, '1 h'], [180, '3 h'], ['oma', 'Muu aeg']];
const AD_N_TPL = [
  ['🔧 Hooldus', { nT: 'Mäng on varsti hoolduses', nB: 'Täna kell 23:00 on lühike hooldus. Võib-olla tuleb mäng uuesti laadida.', nK: 'warn', nH: 24 }],
  ['✨ Uuendus', { nT: 'Mängus on uued asjad!', nB: 'Vaata kalapüüki – lisasime uusi võimalusi. Head püüki!', nK: 'info', nH: 72 }],
  ['🍀 Õnnetund', { nT: 'Õnnetund tuleb!', nB: 'Täna õhtul on pikk Õnnetund – 3× õnn ja suuremad kalad. Ära maga maha!', nK: 'event', nH: 24 }],
  ['🎄 Pühad', { nT: 'Häid pühi!', nB: 'Aitäh, et mängite Metsakuningriiki. Pühade ajal ootavad teid üllatused!', nK: 'event', nH: 168 }]];
const AD_G_TPL = [
  ['Väike', { gT: 'Väike kingitus', gM: 'Aitäh, et mängid!', gG: 500, gX: { 'b:uss': 10 }, gR: {} }],
  ['Keskmine', { gT: 'Kingitus kõigile', gM: 'Head püüki!', gG: 2500, gX: { 'b:uss': 30, 'i:parl': 3 }, gR: { wood: 50, stone: 50 } }],
  ['Suur', { gT: 'Suur kingitus!', gM: 'Aitäh, et oled meiega!', gG: 10000, gX: { 'b:uss': 100, 'i:kristall': 2, 'i:soomus': 1 }, gR: { wood: 200, stone: 200, food: 100 } }],
  ['🎄 Jõulud', { gT: 'Häid jõule!', gM: 'Rahulikke pühi ja suuri saake!', gG: 5000, gX: { 'b:uss': 50, 'i:merevaik': 5, 'i:mustparl': 1 }, gR: { wood: 100, berries: 100 } }]];
document.head.insertAdjacentHTML('beforeend', `<style>
.ad-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:14px;background:rgba(0,0,0,.28);position:sticky;top:0;z-index:3}
.ad-seg button{position:relative;white-space:nowrap;border:0;border-radius:10px;padding:10px 6px;background:transparent;color:#c9d6dc;font:inherit;font-size:14px;font-weight:600;cursor:pointer;display:flex;gap:6px;align-items:center;justify-content:center}
.ad-seg button.on{background:#f2c14e;color:#2a1d05}
.ad-seg i{font-style:normal;font-size:11.5px;min-width:18px;padding:1px 5px;border-radius:999px;background:rgba(255,255,255,.14)}.ad-seg .on i{background:rgba(0,0,0,.16)}
.ad-now{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:linear-gradient(120deg,rgba(242,193,78,.16),rgba(0,0,0,.15));border:1px solid rgba(242,193,78,.3)}
.ad-now .gn-ic{font-size:28px}.ad-now b{display:block;color:#fff;font-size:15.5px}.ad-now span{font-size:13px;color:#c9d6dc}
.ad-q{font-size:12.5px;color:var(--muted);margin:12px 0 6px}
.ad-kinds{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.ad-kind{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;align-items:center;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.08);background:rgba(0,0,0,.22);color:#eef4f0;font:inherit;cursor:pointer}
.ad-kind .e{grid-row:span 2;font-size:24px}.ad-kind b{font-size:14.5px}.ad-kind small{font-size:11.5px;color:var(--muted);line-height:1.3}
.ad-kind.on{border-color:#f2c14e;background:rgba(242,193,78,.14);box-shadow:0 0 0 1px #f2c14e inset}
.ad-chips{display:flex;flex-wrap:wrap;gap:6px}
.ad-chip{border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.22);color:#e3ecef;border-radius:999px;padding:7px 13px;font:inherit;font-size:13.5px;cursor:pointer}
.ad-chip.on{background:#f2c14e;border-color:#f2c14e;color:#2a1d05;font-weight:600}
.ad-sum{margin-top:12px;padding:10px 12px;border-radius:12px;background:rgba(0,0,0,.25);font-size:13.5px;color:#dbe6ea;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between}
.ad-sum b{color:#ffe8a8}
.ad-inp{width:100%;min-width:0;box-sizing:border-box;padding:9px 10px;border-radius:10px;background:rgba(0,0,0,.3);color:#eef4f0;border:1px solid rgba(242,193,78,.25);font:inherit;font-size:15px}
textarea.ad-inp{min-height:76px;resize:vertical}
.ad-inp:focus-visible,.ad-chip:focus-visible,.ad-kind:focus-visible,.ad-seg button:focus-visible{outline:2px solid #f2c14e;outline-offset:2px}
.ad-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.ad-grid label{display:grid;gap:3px;font-size:12px;color:var(--muted);min-width:0}
.ad-prev{margin-top:12px;padding:12px;border-radius:14px;background:repeating-linear-gradient(135deg,rgba(255,255,255,.02) 0 10px,transparent 10px 20px),rgba(0,0,0,.25)}
.ad-prev>small{display:block;margin-bottom:8px;font-size:12px;color:var(--muted)}.ad-prev .gn-n{animation:none;box-shadow:none}
.ad-day{margin:14px 0 6px;font-size:13px;color:#ffe8a8;font-weight:600}
.ad-evr.live{border:1px solid rgba(110,230,160,.5);background:rgba(60,160,100,.12)}
.ad-pill{display:inline-block;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:600;margin-left:4px;vertical-align:1px}
.ad-pill.live{background:#3fbf7a;color:#062312}.ad-pill.wait{background:rgba(120,180,255,.25);color:#cfe3ff}.ad-pill.old{background:rgba(255,255,255,.1);color:#aab}
.ad-ok{margin-top:12px;padding:12px 14px;border-radius:12px;border:1px solid #f2c14e;background:rgba(242,193,78,.12);display:grid;gap:10px}
.ad-ok p{margin:0;color:#fff}.ad-ok div{display:flex;gap:8px;flex-wrap:wrap}
.ad-pills{}.ad-pill.to{background:rgba(242,193,78,.22);color:#ffe8a8}
.ad-pls{display:grid;gap:6px;margin-top:8px;max-height:300px;overflow:auto}
.ad-pl{display:grid;text-align:left;gap:2px;padding:9px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.08);background:rgba(0,0,0,.22);color:#eef4f0;font:inherit;cursor:pointer}
.ad-pl b{font-size:14.5px}.ad-pl small{font-size:12px;color:var(--muted)}.ad-pl:hover,.ad-pl:focus-visible{border-color:#f2c14e;outline:none}
.ad-to{display:flex;align-items:center;gap:10px;margin-top:8px;padding:9px 12px;border-radius:12px;background:rgba(242,193,78,.12);border:1px solid rgba(242,193,78,.4);color:#fff}.ad-to b{flex:1}
.ad-addrow{display:grid;grid-template-columns:1fr 90px auto;gap:8px;align-items:center}
.ad-xs{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.ad-x{display:inline-flex;align-items:center;gap:6px;padding:5px 6px 5px 11px;border-radius:999px;background:rgba(242,193,78,.12);border:1px solid rgba(242,193,78,.35);font-size:13.5px;color:#f4ead0}
.ad-x b{color:#ffe8a8}.ad-x button{border:0;width:22px;height:22px;border-radius:50%;background:rgba(0,0,0,.3);color:#fff;cursor:pointer;font-size:11px}
@media (max-width:420px){.ad-addrow{grid-template-columns:1fr 76px}.ad-addrow .btn{grid-column:1/-1}}
.ad-act{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
</style>`);
async function adLoad() { try { GN.ad = await rpc('admin_state'); GN.ad._at = Date.now() } catch (e) { GN.ad = { err: e.message } } if (FV.open && FV.tab === 'haldus') renderFV(true) }
function adT(v) { return new Date(v).toLocaleTimeString('et-EE', { hour: '2-digit', minute: '2-digit' }) }
function adDay(v) { const d = new Date(v), t = new Date(); return d.toDateString() === t.toDateString() ? 'Täna' : d.toDateString() === new Date(t.getTime() + 864e5).toDateString() ? 'Homme' : d.toLocaleDateString('et-EE', { weekday: 'long', day: 'numeric', month: 'long' }) }
function adWhen(ms) { return `${adDay(ms).toLowerCase()} kell ${adT(ms)}` }
function adIn(ms) { const m = Math.round((ms - Date.now()) / 6e4); return m <= 0 ? 'kohe' : m < 60 ? `${m} min pärast` : `${Math.floor(m / 60)} h ${m % 60 ? m % 60 + ' min ' : ''}pärast` }
function adLocalIso(ms) { const d = new Date(ms); d.setSeconds(0, 0); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16) }
function adStart(inKey, atKey) { return AF[inKey] === 'oma' ? (AF[atKey] ? Date.parse(AF[atKey]) : NaN) : Date.now() + (+AF[inKey] || 0) * 6e4 }
function adMin(m) { return String(m).replace('.', ',') + ' min' }
function adDurTxt(m) { return m >= 60 ? String(m / 60).replace('.', ',') + ' h' : adMin(m) }
function adTimeChips(inKey, atKey, withNow) {
  return `<div class="ad-chips">${AD_IN.filter(x => withNow || x[0] !== 0).map(([v, l]) => `<button type="button" class="ad-chip ${String(AF[inKey]) === String(v) ? 'on' : ''}" data-adset="${inKey}" data-v="${v}">${l}</button>`).join('')}</div>
    ${AF[inKey] === 'oma' ? `<input class="ad-inp" style="margin-top:8px;max-width:260px" type="datetime-local" data-af="${atKey}" value="${AF[atKey] || adLocalIso(Date.now() + 36e5)}">` : ''}` }
function adSeen(v) { if (!v) return 'pole ammu käinud'; const m = (Date.now() - Date.parse(v)) / 6e4; return m < 3 ? '🟢 mängib praegu' : m < 60 ? `käis ${Math.round(m)} min tagasi` : m < 1440 ? `käis ${Math.round(m / 60)} h tagasi` : `käis ${Math.round(m / 1440)} p tagasi` }
function adPlList() { const L = GN.pl;
  if (!L) return '<p class="lead" style="margin:6px 0 0">Otsin…</p>';
  if (!L.length) return '<p class="lead" style="margin:6px 0 0">Sellise nimega mängijat ei leitud.</p>';
  return L.map(p => `<button type="button" class="ad-pl" data-adpick="${p.id}"><b>${esc(p.name)}</b><small>Tase ${p.level} · ${fmt(p.fish)} kala · ${adSeen(p.seen)}</small></button>`).join('') }
function adWho(pre) { const one = AF[pre + 'One'], to = AF[pre + 'To'];
  let h = `<div class="ad-q">Kellele?</div><div class="ad-chips"><button type="button" class="ad-chip ${!one ? 'on' : ''}" data-adset="${pre}One" data-v="">👥 Kõigile</button><button type="button" class="ad-chip ${one ? 'on' : ''}" data-adset="${pre}One" data-v="1">👤 Ühele mängijale</button></div>`;
  if (one) h += to ? `<div class="ad-to">👤 <b>${esc(to.name)}</b><button type="button" class="btn sm ghost" data-adunpick="${pre}">Vali teine</button></div>`
    : `<input class="ad-inp" style="margin-top:8px" data-adq="${pre}" value="${esc(AF.q)}" placeholder="🔍 Kirjuta mängija nimi…" autocomplete="off"><div class="ad-pls" id="adPl">${adPlList()}</div>`;
  return h }
function adStatus(st, en) { const t = Date.now(), a = Date.parse(st), b = en ? Date.parse(en) : Infinity;
  return a > t ? `<span class="ad-pill wait">Algab ${adWhen(a)}</span>` : b > t ? `<span class="ad-pill live">Käib</span>` : `<span class="ad-pill old">Lõppenud</span>` }
function adNowHtml(A) {
  const t = Date.now(), ev = (A.events || []).filter(e => e.kind !== 'none');
  const cur = ev.find(e => Date.parse(e.warn) <= t && Date.parse(e.end) > t), nx = ev.find(e => Date.parse(e.warn) > t);
  if (cur) { const K = GN_EV[cur.kind], w = Date.parse(cur.start) > t;
    return `<div class="ad-now"><span class="gn-ic">${K[0]}</span><div><b>${w ? `${K[1]} kohe algab` : `${K[1]} käib praegu`}</b><span>${w ? 'Algab ' + adIn(Date.parse(cur.start)) : 'Lõpeb ' + adIn(Date.parse(cur.end)) + ' (kell ' + adT(cur.end) + ')'}${nx ? ` · järgmine: ${GN_EV[nx.kind][1]} kell ${adT(nx.start)}` : ''}</span></div></div>` }
  if (nx) { const K = GN_EV[nx.kind]; return `<div class="ad-now"><span class="gn-ic">${K[0]}</span><div><b>Järgmine: ${K[1]}</b><span>${adWhen(Date.parse(nx.start))} · ${adIn(Date.parse(nx.start))}</span></div></div>` }
  return `<div class="ad-now"><span class="gn-ic">🌙</span><div><b>Praegu sündmusi pole</b><span>Lisa allpool uus sündmus.</span></div></div>`;
}
function adEvHtml(A) {
  const spots = Object.values(FD.spot || {}), k = AF.evKind, st = adStart('evIn', 'evAt'), dur = AF.evDur ? +AF.evDur : AD_DEF[k];
  const warn = ['onn', 'valitseja', 'torm'].includes(k);
  let h = `<div class="fv-card"><h2>${AF.edit != null ? '✏️ Muuda sündmust' : '➕ Uus sündmus'}</h2>
    <div class="ad-q">Mis sündmus?</div><div class="ad-kinds">${Object.keys(AD_EVD).map(x => `<button type="button" class="ad-kind ${k === x ? 'on' : ''}" data-adset="evKind" data-v="${x}"><span class="e">${GN_EV[x][0]}</span><b>${GN_EV[x][1]}</b><small>${AD_EVD[x]}</small></button>`).join('')}</div>
    ${k === 'parv' ? `<div class="ad-q">Kus kalaparv on?</div><div class="ad-chips">${spots.map(s => `<button type="button" class="ad-chip ${(AF.evSpot || spots[0].id) === s.id ? 'on' : ''}" data-adset="evSpot" data-v="${s.id}">${esc(s.name)}</button>`).join('')}</div>` : ''}
    <div class="ad-q">Millal algab?</div>${adTimeChips('evIn', 'evAt', true)}
    <div class="ad-q">Kui kaua kestab?</div><div class="ad-chips"><button type="button" class="ad-chip ${!AF.evDur ? 'on' : ''}" data-adset="evDur" data-v="">Tavaline (${adMin(AD_DEF[k])})</button>${[5, 10, 15, 30, 45, 60, 90, 120].filter(m => m !== AD_DEF[k]).map(m => `<button type="button" class="ad-chip ${String(AF.evDur) === String(m) ? 'on' : ''}" data-adset="evDur" data-v="${m}">${adDurTxt(m)}</button>`).join('')}</div>
    <div class="ad-sum"><span>${isNaN(st) ? 'Vali algusaeg' : `${GN_EV[k][0]} <b>${GN_EV[k][1]}</b> ${adWhen(Math.max(st, Date.now() + (warn ? 12e4 : 0)))} – kestab ${adDurTxt(dur)}${warn ? ' (2 min hoiatus enne)' : ''}`}</span>
      <span class="ad-act">${AF.edit != null ? `<button class="btn sm ghost" type="button" data-ad="evcancel">Tühista</button>` : ''}<button class="btn" type="button" data-ad="evadd" ${GN.busy || isNaN(st) ? 'disabled' : ''}>${AF.edit != null ? '💾 Salvesta' : '➕ Lisa sündmus'}</button></span></div></div>`;
  let last = '', rows = '';
  for (const e of (A.events || [])) {
    const K = GN_EV[e.kind] || ['•', e.kind], sp = e.spot && FD.spot[e.spot], t = Date.now(), live = e.kind !== 'none' && Date.parse(e.warn) <= t && Date.parse(e.end) > t;
    const day = adDay(e.start); if (day !== last) { rows += `<div class="ad-day">${day}</div>`; last = day }
    const mins = Math.round((Date.parse(e.end) - Date.parse(e.start)) / 6e4 * 10) / 10;
    rows += `<div class="ad-evr ${e.custom ? 'cu' : ''} ${e.kind === 'none' ? 'no' : ''} ${live ? 'live' : ''}"><div class="t"><b>${adT(e.start)}</b>${e.kind !== 'none' ? 'kuni ' + adT(e.end) : ''}</div>
      <div class="k">${K[0]} ${K[1]}${sp ? ` · ${esc(sp.name)}` : ''}${live ? '<span class="ad-pill live">Käib</span>' : ''}<small>${e.kind !== 'none' ? adDurTxt(mins) + ' · ' : ''}${e.custom ? 'sinu muudetud' : 'automaatne'}</small></div>
      <div class="act">${e.kind !== 'none' ? `<button class="btn sm ghost" type="button" data-ad="evedit" data-arg="${e.slot}">✏️ Muuda</button><button class="btn sm ghost" type="button" data-ad="evdel" data-arg="${e.slot}">🚫 ${live ? 'Lõpeta' : 'Eemalda'}</button>` : ''}${e.custom ? `<button class="btn sm ghost" type="button" data-ad="evauto" data-arg="${e.slot}">↺ Taasta</button>` : ''}</div></div>`;
  }
  return h + `<div class="fv-card"><h2>📅 Ajakava</h2><p class="lead" style="margin:0">Järgmised 48 tundi. Kuldse raamiga sündmusi oled sina muutnud, rohelisega on praegu käimas. „Taasta“ paneb tagasi automaatse sündmuse.</p>${rows || '<p class="lead">Järgmise 48 tunni jooksul sündmusi pole.</p>'}</div>`;
}
function adNHtml(A) {
  const st = adStart('nIn', 'nAt');
  return `<div class="fv-card"><h2>📣 Uus teade</h2>
    <div class="ad-q">Valmis mallid</div><div class="ad-chips">${AD_N_TPL.map((x, i) => `<button type="button" class="ad-chip" data-adtpl="n${i}">${x[0]}</button>`).join('')}</div>
    ${adWho('n')}
    <div class="ad-q">Pealkiri</div><input class="ad-inp" data-af="nT" maxlength="80" value="${esc(AF.nT)}" placeholder="nt Jõuluüritus algab!">
    <div class="ad-q">Tekst</div><textarea class="ad-inp" data-af="nB" maxlength="600" placeholder="Mida mängijad peaksid teadma?">${esc(AF.nB)}</textarea>
    <div class="ad-q">Liik</div><div class="ad-chips">${Object.entries(GN_KIND).map(([k, v]) => `<button type="button" class="ad-chip ${AF.nK === k ? 'on' : ''}" data-adset="nK" data-v="${k}">${v[0]} ${v[1]}</button>`).join('')}</div>
    <div class="ad-q">Millal ilmub?</div>${adTimeChips('nIn', 'nAt', true)}
    <div class="ad-q">Kui kaua näha on?</div><div class="ad-chips">${[[1, '1 tund'], [6, '6 tundi'], [24, '1 päev'], [72, '3 päeva'], [168, '1 nädal'], [0, 'Kuni lõpetan']].map(([v, l]) => `<button type="button" class="ad-chip ${+AF.nH === v ? 'on' : ''}" data-adset="nH" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="ad-prev"><small>👀 Nii näevad mängijad seda ekraani ülaosas:</small><div id="adNPrev">${gnNoticeCard({ title: AF.nT, body: AF.nB, kind: AF.nK, personal: !!AF.nOne }, true)}</div></div>
    <div class="ad-sum"><span>${AF.nOne && !AF.nTo ? 'Vali mängija' : isNaN(st) ? 'Vali aeg' : (AF.nIn === 0 || AF.nIn === '0' ? 'Ilmub kohe ' : 'Ilmub ' + adWhen(st) + ' ') + (AF.nTo ? 'mängijale ' + esc(AF.nTo.name) : 'kõigile')}</span><button class="btn" type="button" data-ad="nadd" ${GN.busy || isNaN(st) || (AF.nOne && !AF.nTo) ? 'disabled' : ''}>📣 Saada teade</button></div></div>
    <div class="fv-card"><h2>Saadetud teated</h2>${(A.notices || []).map(n => { const on = !n.ends_at || Date.parse(n.ends_at) > Date.now(), K = GN_KIND[n.kind] || GN_KIND.info;
      return `<div class="ad-li"><div><b>${K[0]} ${esc(n.title)}</b>${adStatus(n.starts_at, n.ends_at)}${n.target ? `<span class="ad-pill to">👤 ${esc(n.who || '?')}</span>` : ''}<small>${esc(n.body || '')}</small><small>${on ? (n.ends_at ? 'Näha kuni ' + adWhen(Date.parse(n.ends_at)) : 'Näha kuni lõpetad') : 'Lõppes ' + adWhen(Date.parse(n.ends_at))}</small></div>
        <div class="ad-act">${on ? `<button class="btn sm ghost" type="button" data-ad="nend" data-arg="${n.id}">⏹ Lõpeta</button>` : ''}<button class="btn sm ghost" type="button" data-ad="ndel" data-arg="${n.id}">🗑</button></div></div>` }).join('') || '<p class="lead">Teateid pole veel saadetud.</p>'}</div>`;
}
const AD_GRP = [['b1', '🪱', 'Söödad'], ['b0', '🎣', 'Landid'], ['i', '💎', 'Aarded'], ['mat', '🐟', 'Töökoja materjalid'], ['prod', '🏺', 'Töökoja tooted'], ['spice', '🧂', 'Vürtsid'], ['fuel', '🪵', 'Küttepuud']];
function adCat() { const C = (GN.ad && GN.ad.cat) || {}, L = [];
  (C.baits || []).filter(b => b.id !== 'leib').forEach(b => L.push({ key: 'b:' + b.id, g: b.c ? 'b1' : 'b0', name: b.name, one: !b.c }));
  (C.items || []).forEach(i => L.push({ key: 'i:' + i.id, g: 'i', name: i.name }));
  (C.mats || []).forEach(m => L.push({ key: 'm:' + m.id, g: m.kind, name: m.name }));
  return L }
function adThing(key) { const t = adCat().find(x => x.key === key), G = t && AD_GRP.find(x => x[0] === t.g); return { ic: G ? G[1] : '📦', name: t ? t.name : key.slice(2), one: t && t.one } }
function adGift() { const baits = {}, items = {}, mats = {}, res = {}, things = [];
  for (const [k, q] of Object.entries(AF.gX)) { const n = Math.round(+q); if (!(n > 0)) continue; const id = k.slice(2), T = adThing(k);
    (k[0] === 'b' ? baits : k[0] === 'i' ? items : mats)[id] = n; things.push({ ic: T.ic, name: T.name, qty: n }) }
  for (const [k, q] of Object.entries(AF.gR)) if (+q > 0) res[k] = Math.round(+q);
  return { title: AF.gT, msg: AF.gM, gold: Math.round(+AF.gG || 0), baits, items, mats, res, things, personal: !!AF.gOne } }
function adThingsHtml() { const cat = adCat(), sel = AF.gSel, T = sel ? adThing(sel) : null;
  return `<div class="ad-q">Esemed (söödad, landid, aarded, töökoja asjad)</div>
    <div class="ad-addrow"><select class="ad-inp" data-af="gSel"><option value="">— vali ese —</option>${AD_GRP.map(([g, ic, l]) => { const xs = cat.filter(x => x.g === g); return xs.length ? `<optgroup label="${ic} ${l}">${xs.map(x => `<option value="${x.key}" ${sel === x.key ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>` : '' }).join('')}</select>
      <input class="ad-inp" type="number" inputmode="numeric" min="1" max="100000" data-af="gSelQ" value="${T && T.one ? 1 : AF.gSelQ}" ${T && T.one ? 'disabled' : ''} aria-label="Kogus">
      <button class="btn" type="button" data-ad="xadd" ${sel ? '' : 'disabled'}>➕ Lisa</button></div>
    <div class="ad-chips" style="margin-top:8px"><button type="button" class="ad-chip" data-ad="xall" data-arg="i">💎 Kõik aarded × 1</button><button type="button" class="ad-chip" data-ad="xall" data-arg="spice">🧂 Kõik vürtsid × 5</button><button type="button" class="ad-chip" data-ad="xall" data-arg="fuel">🪵 Kõik küttepuud × 10</button></div>
    ${Object.keys(AF.gX).length ? `<div class="ad-xs">${Object.entries(AF.gX).map(([k, q]) => { const t = adThing(k); return `<span class="ad-x">${t.ic} ${esc(t.name)} <b>× ${fmt(+q)}</b><button type="button" data-ad="xdel" data-arg="${k}" aria-label="Eemalda ${esc(t.name)}">✕</button></span>` }).join('')}</div>` : ''}` }
function adGHtml(A) {
  const st = adStart('gIn', 'gAt'), g = adGift(), empty = !g.gold && !g.things.length && !Object.keys(g.res).length;
  return `<div class="fv-card"><h2>🎁 Uus kingitus</h2>
    <div class="ad-q">Valmis kingitused</div><div class="ad-chips">${AD_G_TPL.map((x, i) => `<button type="button" class="ad-chip" data-adtpl="g${i}">${x[0]}</button>`).join('')}</div>
    ${adWho('g')}
    <div class="ad-q">Pealkiri</div><input class="ad-inp" data-af="gT" maxlength="80" value="${esc(AF.gT)}" placeholder="nt Häid jõule!">
    <div class="ad-q">Sõnum</div><input class="ad-inp" data-af="gM" maxlength="400" value="${esc(AF.gM)}" placeholder="Aitäh, et mängite!">
    <div class="ad-q">Kuld ja kuningriigi varud</div><div class="ad-grid">
      <label>🪙 Kalastaja kuld<input class="ad-inp" type="number" inputmode="numeric" min="0" max="1000000" data-af="gG" value="${AF.gG}"></label>
      ${GN_RES.map(([k, n]) => `<label>📦 ${n}<input class="ad-inp" type="number" inputmode="numeric" min="0" max="100000" data-af="gR.${k}" value="${AF.gR[k] || 0}"></label>`).join('')}</div>
    ${adThingsHtml()}
    <div class="ad-q">Millal saab kätte?</div>${adTimeChips('gIn', 'gAt', true)}
    <div class="ad-q">Kui kaua saab vastu võtta?</div><div class="ad-chips">${[[24, '1 päev'], [72, '3 päeva'], [168, '1 nädal'], [0, 'Kuni lõpetan']].map(([v, l]) => `<button type="button" class="ad-chip ${+AF.gH === v ? 'on' : ''}" data-adset="gH" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="ad-prev"><small>👀 Nii näevad mängijad kingitust:</small><div id="adGPrev">${gnGiftCard(g, true)}</div></div>
    ${AF.gOk ? `<div class="ad-ok"><p>Saadan kingituse ${AF.gTo ? `mängijale <b>${esc(AF.gTo.name)}</b>` : `<b>${fmt(A.players)} kalurile</b>`}${AF.gIn === 0 || AF.gIn === '0' ? '' : ' (' + adWhen(st) + ')'}. ${AF.gTo ? '' : 'Iga mängija saab selle ühe korra. '}Kas saadan?</p><div><button class="btn" type="button" data-ad="gadd" ${GN.busy ? 'disabled' : ''}>✅ Jah, saada</button><button class="btn ghost" type="button" data-adset="gOk" data-v="">Tagasi</button></div></div>`
      : `<div class="ad-sum"><span>${AF.gOne && !AF.gTo ? 'Vali mängija' : empty ? 'Lisa kingitusse kulda, esemeid või varusid' : isNaN(st) ? 'Vali aeg' : (AF.gTo ? esc(AF.gTo.name) + ' saab ' : 'Kõik saavad ') + (AF.gIn === 0 || AF.gIn === '0' ? 'kohe vastu võtta' : 'vastu võtta ' + adWhen(st))}</span><button class="btn" type="button" data-adset="gOk" data-v="1" ${empty || isNaN(st) || !AF.gT.trim() || (AF.gOne && !AF.gTo) ? 'disabled' : ''}>🎁 Saada kingitus</button></div>`}</div>
    <div class="fv-card"><h2>Saadetud kingitused</h2>${(A.gifts || []).map(x => { const on = !x.ends_at || Date.parse(x.ends_at) > Date.now();
      return `<div class="ad-li"><div><b>🎁 ${esc(x.title)}</b>${adStatus(x.starts_at, x.ends_at)}${x.target ? `<span class="ad-pill to">👤 ${esc(x.who || '?')}</span>` : ''}<small>${gnRewards(x).join(' · ')}</small><small>${x.target ? (x.claims ? '✅ vastu võetud' : '⏳ ootab vastuvõtmist') : `✅ ${fmt(x.claims)} / ${fmt(A.players)} mängijat võttis vastu`} · ${on ? (x.ends_at ? 'kuni ' + adWhen(Date.parse(x.ends_at)) : 'kuni lõpetad') : 'lõppenud'}</small></div>
        <div class="ad-act">${on ? `<button class="btn sm ghost" type="button" data-ad="gend" data-arg="${x.id}">⏹ Lõpeta</button>` : ''}<button class="btn sm ghost" type="button" data-ad="gdel" data-arg="${x.id}">🗑</button></div></div>` }).join('') || '<p class="lead">Kingitusi pole veel saadetud.</p>'}</div>`;
}
function adTab() {
  const A = GN.ad;
  if (!A || Date.now() - (A._at || 0) > 120000) { if (!GN.adLoading) { GN.adLoading = true; adLoad().finally(() => GN.adLoading = false) } if (!A) return '<div class="fv-card"><p class="lead">Laen haldust…</p></div>' }
  if (A.err) return `<div class="fv-card"><p class="lead">${esc(A.err)}</p></div>`;
  const t = Date.now(), nEv = (A.events || []).filter(e => e.kind !== 'none').length, live = x => Date.parse(x.starts_at) > t || !x.ends_at || Date.parse(x.ends_at) > t;
  const seg = [['ev', '📅', 'Sündmused', nEv], ['n', '📣', 'Teated', (A.notices || []).filter(live).length], ['g', '🎁', 'Kingitused', (A.gifts || []).filter(live).length]];
  return `<div class="fv-card"><h2>👑 Mängu haldus</h2><div class="ad-stat" style="margin-bottom:10px"><span>👥 ${fmt(A.players)} kalurit</span><span>🎣 ${fmt(A.active)} aktiivset (7 päeva)</span></div>${adNowHtml(A)}</div>
    <div class="ad-seg" role="tablist">${seg.map(([k, ic, l, n]) => `<button type="button" role="tab" aria-selected="${AF.sec === k}" class="${AF.sec === k ? 'on' : ''}" data-adset="sec" data-v="${k}">${ic} ${l}${n ? `<i>${n}</i>` : ''}</button>`).join('')}</div>
    ${AF.sec === 'n' ? adNHtml(A) : AF.sec === 'g' ? adGHtml(A) : adEvHtml(A)}`;
}
function adPreview() {
  const n = document.getElementById('adNPrev'); if (n) n.innerHTML = gnNoticeCard({ title: AF.nT, body: AF.nB, kind: AF.nK, personal: !!AF.nOne }, true);
  const g = document.getElementById('adGPrev'); if (g) g.innerHTML = gnGiftCard(adGift(), true);
}
let adQT = 0;
async function adSearch() { const q = AF.q.trim(); try { const r = await rpc('admin_players', { p_q: q }); if (AF.q.trim() === q) GN.pl = r } catch (e) { GN.pl = [] } const el = document.getElementById('adPl'); if (el) el.innerHTML = adPlList() }
document.addEventListener('input', e => { const el = e.target.closest('[data-adq]'); if (!el) return; AF.q = el.value; clearTimeout(adQT); adQT = setTimeout(adSearch, 300) });
document.addEventListener('focusin', e => { if (e.target.closest('[data-adq]')) { FV.busyUI = 'ad'; if (!GN.pl) adSearch() } });
document.addEventListener('focusout', e => { if (e.target.closest('[data-adq]') && FV.busyUI === 'ad') FV.busyUI = false });
document.addEventListener('click', e => {
  const p = e.target.closest('[data-adpick]'); if (p) { const pl = (GN.pl || []).find(x => x.id === p.dataset.adpick); if (pl) { AF[AF.sec + 'To'] = { id: pl.id, name: pl.name }; AF.gOk = false; FV.busyUI = false; renderFV(true) } return }
  const u = e.target.closest('[data-adunpick]'); if (u) { AF[u.dataset.adunpick + 'To'] = null; renderFV(true) } });
// sisestus: kirjutamine uuendab ainult eelvaadet (fookus ei kao)
document.addEventListener('input', e => { const el = e.target.closest('[data-af]'); if (!el) return; const k = el.dataset.af;
  if (k.startsWith('gR.')) AF.gR[k.slice(3)] = el.value; else AF[k] = el.value; AF.gOk = false; adPreview() });
document.addEventListener('change', e => { const el = e.target.closest('[data-af]'); if (el && ['evAt', 'nAt', 'gAt', 'gSel'].includes(el.dataset.af)) renderFV(true) });
document.addEventListener('focusin', e => { if (e.target.closest('[data-af]')) FV.busyUI = 'ad' });
document.addEventListener('focusout', e => { if (e.target.closest('[data-af]') && FV.busyUI === 'ad') FV.busyUI = false });
document.addEventListener('click', e => {
  const s = e.target.closest('[data-adset]');
  if (s) { const k = s.dataset.adset, v = s.dataset.v;
    AF[k] = ['evIn', 'nIn', 'gIn', 'nH', 'gH'].includes(k) && v !== 'oma' ? +v : v;
    if (k === 'gOk') AF.gOk = !!v;
    if (k === 'nOne' || k === 'gOne') { AF.gOk = false; if (v && !GN.pl) adSearch() }
    if (/In$/.test(k) && v === 'oma') { const at = k.replace('In', 'At'); if (!AF[at]) AF[at] = adLocalIso(Date.now() + 36e5) }
    renderFV(true); return }
  const t = e.target.closest('[data-adtpl]');
  if (t) { const id = t.dataset.adtpl, tp = (id[0] === 'n' ? AD_N_TPL : AD_G_TPL)[+id.slice(1)][1]; Object.assign(AF, JSON.parse(JSON.stringify(tp)), { gOk: false });
    renderFV(true); return }
  const b = e.target.closest('[data-ad]'); if (b && !b.disabled) adAct(b.dataset.ad, b.dataset.arg);
});
async function adAct(a, arg) {
  if (GN.busy) return; let fn, args, done;
  if (a === 'evcancel') { AF.edit = null; renderFV(true); return }
  if (a === 'xadd') { if (!AF.gSel) return; const T = adThing(AF.gSel), q = T.one ? 1 : Math.max(1, Math.round(+AF.gSelQ || 1)); AF.gX[AF.gSel] = T.one ? 1 : (+AF.gX[AF.gSel] || 0) + q; AF.gSel = ''; AF.gSelQ = 1; AF.gOk = false; renderFV(true); return }
  if (a === 'xdel') { delete AF.gX[arg]; AF.gOk = false; renderFV(true); return }
  if (a === 'xall') { const q = { i: 1, spice: 5, fuel: 10 }[arg] || 1; adCat().filter(x => x.g === arg).forEach(x => AF.gX[x.key] = (+AF.gX[x.key] || 0) + q); AF.gOk = false; renderFV(true); return }
  if (a === 'evedit') { const e = (GN.ad.events || []).find(x => String(x.slot) === String(arg)); if (!e) return;
    Object.assign(AF, { edit: e.slot, evKind: e.kind, evIn: 'oma', evAt: adLocalIso(Math.max(Date.parse(e.start), Date.now() + 6e4)), evDur: e.dur ? String(e.dur / 60) : '', evSpot: e.spot || '' });
    renderFV(true); const fv = document.getElementById('fishView'), c = document.querySelector('.ad-seg'); if (fv && c) fv.scrollTop = Math.max(0, c.offsetTop - 10); return }
  if (a === 'evadd') { const st = adStart('evIn', 'evAt'), warn = ['onn', 'valitseja', 'torm'].includes(AF.evKind);
    fn = 'admin_event_set'; args = { p_slot: AF.edit, p_kind: AF.evKind, p_start: new Date(Math.max(st, Date.now() + (warn ? 125e3 : 5e3))).toISOString(), p_spot: AF.evKind === 'parv' ? (AF.evSpot || Object.keys(FD.spot)[0]) : null, p_min: AF.evDur ? +AF.evDur : null };
    done = () => { toast(AF.edit != null ? '💾 Sündmus muudetud' : `${GN_EV[AF.evKind][0]} ${GN_EV[AF.evKind][1]} lisatud ajakavasse`, 'good'); AF.edit = null } }
  else if (a === 'evdel') { fn = 'admin_event_set'; args = { p_slot: +arg, p_kind: 'none' }; done = () => toast('Sündmus eemaldatud', 'good') }
  else if (a === 'evauto') { fn = 'admin_event_set'; args = { p_slot: +arg, p_kind: 'auto' }; done = () => toast('Automaatne sündmus taastatud', 'good') }
  else if (a === 'nadd') { if (!AF.nT.trim()) return toast('Kirjuta teatele pealkiri', 'bad'); const st = adStart('nIn', 'nAt');
    fn = 'admin_notice_add'; args = { p_title: AF.nT, p_body: AF.nB, p_kind: AF.nK, p_hours: +AF.nH, p_start: +AF.nIn === 0 && AF.nIn !== 'oma' ? null : new Date(st).toISOString(), p_target: AF.nOne && AF.nTo ? AF.nTo.id : null };
    done = () => { toast(args.p_start ? '📣 Teade planeeritud' : AF.nTo && args.p_target ? `📣 Teade saadetud: ${AF.nTo.name}` : '📣 Teade saadetud kõigile', 'good'); Object.assign(AF, { nT: '', nB: '' }) } }
  else if (a === 'gadd') { const st = adStart('gIn', 'gAt'), g = adGift();
    fn = 'admin_gift_add'; args = { p_title: g.title, p_msg: g.msg, p_gold: g.gold, p_baits: g.baits, p_res: g.res, p_items: g.items, p_mats: g.mats, p_hours: +AF.gH, p_start: +AF.gIn === 0 && AF.gIn !== 'oma' ? null : new Date(st).toISOString(), p_target: AF.gOne && AF.gTo ? AF.gTo.id : null };
    done = () => { toast(args.p_start ? '🎁 Kingitus planeeritud' : AF.gTo && args.p_target ? `🎁 Kingitus saadetud: ${AF.gTo.name}` : '🎁 Kingitus saadetud kõigile', 'gold'); Object.assign(AF, { gT: '', gM: '', gG: 0, gX: {}, gSel: '', gSelQ: 1, gR: {}, gOk: false }) } }
  else if (a === 'nend' || a === 'gend') { fn = 'admin_end'; args = { p_what: a === 'nend' ? 'notice' : 'gift', p_id: +arg }; done = () => toast(a === 'nend' ? 'Teade lõpetatud' : 'Kingitus lõpetatud', 'good') }
  else if (a === 'ndel') { fn = 'admin_notice_del'; args = { p_id: +arg }; done = () => toast('Teade kustutatud', 'good') }
  else if (a === 'gdel') { fn = 'admin_gift_del'; args = { p_id: +arg }; done = () => toast('Kingitus kustutatud', 'good') }
  if (!fn) return;
  GN.busy = true; renderFV(true);
  try { GN.ad = await rpc(fn, args); GN.ad._at = Date.now(); done(); gnLoad() } catch (e) { toast(e.message, 'bad') }
  GN.busy = false; renderFV(true);
}
FTAB_FN.haldus = adTab;
if (typeof FT_SVG !== 'undefined') FT_SVG.haldus = '<path d="M3 18h18l-1.5-10-4.5 4-3-7-3 7-4.5-4z"/><path d="M3 20.5h18"/>';
