/* app.js – Regelmaskinen. Mönster och deras allmänna regel (Lgr22 MA.7-9.2.4:
   mönster i talföljder och geometriska mönster – hur de beskrivs och uttrycks
   generellt). Allt ritas i kod, ingen bildfil, ingen talsyntes – bara
   förinspelade mp3-filer. */
(function () {
'use strict';
const D = window.BL;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 0, i: 0, stjarnor: [0, 0, 0], fel: 0,
  klar: false, ljud: true, samling: 0, steg: 0
};
let ACC = [];          /* blandade brickor för uppgiften just nu */
let duckTimer = null;

function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}

function skicka(ev, extra) {
  if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, extra);
}

/* ---------- Kotten: no figure in years 7–9 (Skolappar's own Kotten sits in the corner) ---------- */
function kotten() { return ''; }

/* ---------- canvas: mönstret ritas i kod ---------- */
const farg = (namn, fallback) => getComputedStyle(document.documentElement)
  .getPropertyValue(namn).trim() || fallback;

let duk, ctx, scen;

function layout() {
  const r = scen.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  duk.width = Math.round(r.width * dpr);
  duk.height = Math.round(r.height * dpr);
  duk.style.width = r.width + 'px';
  duk.style.height = r.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  rita(r.width, r.height);
}

/* Figure n of the rule a·n + b: a rows of n squares, then b squares in a row of their own
   (a negative b takes squares off the last row). Every figure grows the same way – one more
   square in each of the a rows – which is what the rule says. */
function figurForm(a, b, k) {
  const rader = [];
  for (let r = 0; r < a; r += 1) rader.push(k);
  if (b > 0) rader.push(b);
  let ta = -Math.min(0, b);
  for (let r = rader.length - 1; r >= 0 && ta > 0; r -= 1) {
    const d = Math.min(ta, rader[r]); rader[r] -= d; ta -= d;
  }
  return rader.filter(function (x) { return x > 0; });
}

function ritaRutor(cx, cy, rader, cell, papper, gron) {
  const kol = Math.max.apply(null, rader.concat([1]));
  const bw = kol * cell, bh = rader.length * cell;
  const x0 = cx - bw / 2, y0 = cy - bh / 2;
  rader.forEach(function (antal, j) {
    for (let i = 0; i < antal; i += 1) {
      const x = x0 + i * cell, y = y0 + j * cell;
      ctx.fillStyle = gron;
      ctx.fillRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
      ctx.fillStyle = papper;
      ctx.fillRect(x + cell * 0.32, y + cell * 0.32, cell * 0.36, cell * 0.36);
    }
  });
  return { bw: bw, bh: bh };
}

function rita(w, h) {
  ctx.clearRect(0, 0, w, h);
  const papper = farg('--papper', '#FBF7EF');
  const ink = farg('--ink', '#2C2A26');
  const gron = farg('--accent', '#2E7D4F');
  const kant = farg('--kant', '#E3D9C7');
  const guld = farg('--guld', '#E8B94A');
  const damp = farg('--damp', '#6E6758');
  ctx.fillStyle = farg('--papper', '#FBF7EF');
  ctx.fillStyle = papper;
  ctx.fillRect(0, 0, w, h);

  const n = niva(), u = uppgift();

  if (n.typ === 'uttryck') {
    /* regel-lappen: linjerat block med uttrycket stort och platsfrågan bredvid */
    const lw = Math.min(w * 0.82, 620), lh = Math.min(h * 0.6, 220);
    const x0 = Math.round((w - lw) / 2), y0 = Math.round((h - lh) / 2);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = kant; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x0, y0, lw, lh, 20);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = gron;
    ctx.fillRect(x0 + 18, y0 + 18, lw - 36, 4);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 ' + Math.max(30, Math.min(72, lw / 6)) + 'px system-ui, sans-serif';
    ctx.fillText(u.regel, x0 + lw / 2, y0 + lh * 0.46);
    ctx.fillStyle = damp;
    ctx.font = '700 ' + Math.max(15, Math.min(26, lw / 22)) + 'px system-ui, sans-serif';
    ctx.fillText('n = ' + u.p + '  →  ?', x0 + lw / 2, y0 + lh * 0.78);
    ctx.fillStyle = guld;
    ctx.beginPath(); ctx.arc(x0 + 14, y0 + lh - 14, 8, 0, Math.PI * 2); ctx.fill();
    return;
  }

  /* talföljd / geometriskt mönster: visat antal bilder, med samma rutstorlek i alla
     så att tillväxten syns; på en smal skärm två och två */
  const visat = n.visat;
  const margX = Math.max(16, w * 0.04), margTop = 16, etikett = 50;
  const former = [];
  for (let k = 1; k <= visat; k += 1) former.push(figurForm(u.a, u.b, k));
  const maxKol = Math.max.apply(null, former.map(function (f) { return Math.max.apply(null, f); }));
  const maxRad = Math.max.apply(null, former.map(function (f) { return f.length; }));
  let bast = null;
  for (let c = 1; c <= visat; c += 1) {
    const rg = Math.ceil(visat / c);
    const bw = (w - 2 * margX) / c, bh = (h - margTop) / rg - etikett;
    const cell = Math.min((bw - 18) / maxKol, (bh - 12) / maxRad, 58);
    if (!bast || cell > bast.cell + 0.5) bast = { c: c, rg: rg, bw: bw, bh: bh, cell: cell };
  }
  const L = bast;
  const radH = L.bh + etikett;
  const y0 = Math.max(0, (h - L.rg * radH - margTop) / 2) + margTop;
  for (let k = 1; k <= visat; k += 1) {
    const antal = u.a * k + u.b;
    const col = (k - 1) % L.c, row = Math.floor((k - 1) / L.c);
    const iRad = Math.min(L.c, visat - row * L.c);
    const cx = w / 2 + (col - (iRad - 1) / 2) * L.bw;
    const top = y0 + row * radH;
    ritaRutor(cx, top + L.bh / 2, former[k - 1], L.cell, papper, gron);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = '700 ' + Math.max(15, Math.min(20, L.bw / 7)) + 'px system-ui, sans-serif';
    ctx.fillText(String(antal), cx, top + L.bh + 22);
    ctx.fillStyle = damp;
    ctx.font = '600 ' + Math.max(12, Math.min(15, L.bw / 9)) + 'px system-ui, sans-serif';
    ctx.fillText('n = ' + k, cx, top + L.bh + 42);
  }
}

/* ---------- uppgiftsflöde ---------- */
function niva() { return D.nivaer[S.niva]; }
function uppgift() { return niva().uppgifter[S.i]; }

function blanda(u, nv) {
  const a = D.alternativ(u, nv).slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  /* garantra att ordningen varierar mot "rätt först" när det går */
  if (a.length === 3 && a[0].ratt && a[1].t === D.alternativ(u, nv)[1].t) {
    a.push(a.shift());
  }
  return a;
}

function visaPrickar() {
  const p = $('#prickar');
  p.innerHTML = '';
  niva().uppgifter.forEach(function (_, k) {
    const i = document.createElement('i');
    if (k < S.i) i.className = 'gjord';
    if (k === S.i) i.className = 'nu';
    p.appendChild(i);
  });
}

function byggSvar() {
  const wrap = $('#svar');
  wrap.innerHTML = '';
  ACC = blanda(uppgift(), niva());
  ACC.forEach(function (alt, idx) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'svarKnapp';
    b.textContent = alt.t;
    b.setAttribute('aria-label', 'Svar ' + alt.t);
    b.dataset.idx = String(idx);
    b.addEventListener('click', function () { svara(idx); });
    wrap.appendChild(b);
  });
}

function startaBild(tyst) {
  S.klar = false;
  S.fel = 0;
  clearTimeout(duckTimer);
  if (duckTimer) duckTimer = null;
  const u = uppgift();
  /* L3: visa alltid läget före frågan – regel-kortet ritas i canvas */
  $('#fragText').textContent = D.fraga(u, niva());
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  $('#kotte').innerHTML = kotten('tanker');
  $('#kotte').className = 'hopp';
  setTimeout(function () { const k = $('#kotte'); if (k) k.className = ''; }, 300);
  visaPrickar();
  byggSvar();
  layout();
  if (!tyst) tala(D.fraga(u, niva()));
}

function startaNiva(nr, tyst) {
  S.niva = nr;
  S.i = 0;
  skicka('level', nr + 1);
  $('#nivaKnapp').textContent = niva().namn;
  $('#ruta').hidden = true;
  $('#stjarnText').textContent = S.stjarnor[nr];
  startaBild(tyst);
  if (!tyst) tala(niva().intro);
}

function svara(idx) {
  if (S.klar) return;
  const alt = ACC[idx];
  const btn = $('#svar').children[idx];
  if (alt.ratt) {
    S.klar = true;
    if (S.fel === 0) {
      S.stjarnor[S.niva] += 1;
      S.samling += 1;
      $('#stjarnText').textContent = S.stjarnor[S.niva];
    }
    const txt = D.bra(uppgift(), niva());
    $('#svarText').textContent = txt;
    $('#svarText').className = 'ratt';
    btn.classList.add('ratt');
    $('#kotte').innerHTML = kotten('firar');
    $('#kotte').className = 'hopp';
    tala(txt);
    skicka('round_done', Math.round((S.samling / (D.nivaer.length * D.FIGURER)) * 100));
    visaPrickar();
    stegaVidare(1500);
    return;
  }
  S.fel += 1;
  if (btn) btn.classList.add('felval');
  if (S.fel === 1) {
    const txt = D.fel1(niva());
    $('#svarText').textContent = txt;
    $('#svarText').className = '';
    tala(txt);
    return;
  }
  /* andra felet: visa rätt svar, pulsera rätt bricka, gå vidare utan förlust */
  S.klar = true;
  const txt = D.fel2(uppgift(), niva());
  $('#svarText').textContent = txt;
  $('#svarText').className = '';
  tala(txt);
  skicka('hint');
  ACC.forEach(function (a, i2) {
    const b = $('#svar').children[i2];
    if (!b) return;
    b.disabled = true;
    if (a.ratt) b.classList.add('pulse');
  });
  stegaVidare(1800);
}

function stegaVidare(extra) {
  duckTimer = setTimeout(function () {
    if ($('#spel').hidden || !S.klar) return;
    S.i += 1;
    if (S.i >= niva().uppgifter.length) return klartNiva();
    startaBild();
  }, extra);
}

function klartNiva() {
  const sista = S.niva === D.nivaer.length - 1;
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? D.FRASER.klar : D.FRASER.klarniva;
  $('#rutaSiffra').textContent =
    'Du har ' + S.stjarnor.reduce(function (a, b) { return a + b; }, 0) + ' av ' +
    (D.nivaer.length * D.FIGURER) + ' stjärnor.';
  $('#rutaKnapp').textContent = sista ? '↺' : '▶';
  tala(sista ? D.FRASER.klar : D.FRASER.klarniva);
}

/* ---------- start ---------- */
function starta() {
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  $('#kotte').innerHTML = kotten('glad');
  startaNiva(0);
  layout();
  tala(D.FRASER.start);
  skicka('round_start');
}

function init() {
  duk = $('#duk');
  ctx = duk.getContext('2d');
  scen = $('#scen');
  $('#kotte').innerHTML = kotten('glad');
  $('#startkotte').innerHTML = kotten('glad');

  $('#spela').addEventListener('click', starta);

  $('#nivaKnapp').addEventListener('click', function () {
    startaNiva((S.niva + 1) % D.nivaer.length, true);
  });

  $('#rutaKnapp').addEventListener('click', function () {
    const n2 = S.niva + 1;
    if (n2 >= D.nivaer.length) {
      S.stjarnor = [0, 0, 0];
      S.samling = 0;
      startaNiva(0, true);
    } else {
      startaNiva(n2, true);
    }
  });

  $('#ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', String(S.ljud));
    this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) {
      if (window.__rostStopp) window.__rostStopp();
      skicka('sound_off');
    }
  });

  document.addEventListener('keydown', function (ev) {
    if ($('#spel').hidden) return;
    if (ev.key >= '1' && ev.key <= '3') {
      const b = $('#svar').children[Number(ev.key) - 1];
      if (b && !b.disabled) b.click();
      ev.preventDefault();
    }
    if (ev.key === 'Enter' && !$('#ruta').hidden) { $('#rutaKnapp').click(); ev.preventDefault(); }
  });

  window.addEventListener('resize', function () { if (!$('#spel').hidden) layout(); });

  window.__game = {
    S: S, starta: starta, startaNiva: startaNiva, niva: niva,
    uppgift: uppgift, svara: svara, ACC: function () { return ACC; },
    kotten: kotten, talord: D.talord
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();