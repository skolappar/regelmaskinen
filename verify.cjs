/* verify.cjs – kontrollerar Regelmaskinen mot EN HANDSKRIVEN facitlista.
   Skrivet för hand INNAN appens data lästes – appen får aldrig styra detta.
   Kör: node verify.cjs */
const fs = require('fs');
const path = require('path');

let fel = 0;
function ok(v, m) { if (!v) { fel++; console.log('FEL:', m); } }

/* ---------- facit, skrivet för hand från designen ----------
   Nivå 1: [a, b, regelsträng, [[trappa_a, trappa_b], ...]] för n = 1..4       */
const FACIT_L1 = [
  [2, 1, '2n + 1', [[2, -1], [1, 3]]],
  [3, 2, '3n + 2', [[3, 1], [2, 2]]],
  [1, 4, 'n + 4', [[1, 5], [2, 4]]],
  [4, 3, '4n + 3', [[4, 1], [2, 3]]],
  [2, 5, '2n + 5', [[2, 3], [1, 5]]]
];
/* Nivå 2: [a, b, plats, svar, [trappor]] */
const FACIT_L2 = [
  [2, 1, 12, 25, [24, 26]],
  [3, 2, 10, 32, [30, 34]],
  [4, 3, 8, 35, [32, 36]],
  [1, 4, 15, 19, [15, 20]],
  [2, 5, 13, 31, [26, 32]]
];
/* Nivå 3: [a, b, plats, svar, [trappor]] */
const FACIT_L3 = [
  [3, -1, 30, 89, [90, 86]],
  [4, 3, 25, 103, [100, 99]],
  [2, -3, 40, 77, [80, 75]],
  [1, 12, 50, 62, [50, 61]],
  [5, 2, 20, 102, [100, 97]]
];
/* Talorden för tal appen faktiskt säger – handskriven tabell */
const TALFACIT = {
  8: 'åtta', 10: 'tio', 12: 'tolv', 13: 'tretton', 15: 'femton',
  19: 'nitton', 20: 'tjugo', 25: 'tjugofem', 30: 'trettio', 31: 'trettioett',
  32: 'trettiotvå', 35: 'trettiofem', 40: 'fyrtio', 50: 'femtio',
  62: 'sextiotvå', 77: 'sjuttiosju', 89: 'åttionio',
  102: 'hundratvå', 103: 'hundratre'
};

require('./public/data.js');
const D = globalThis.BL;
ok(D, 'data.js laddade inte BL');

/* uttryck-strängen tolkad OBEROENDE: "2n + 1" -> (ka, kb) */
function parse(str) {
  const m = str.replace(/−/g, '-').match(/^(\d*)n\s*([+-])\s*(\d+)$/);
  if (!m) return null;
  const ka = m[1] === '' ? 1 : Number(m[1]);
  const kb = Number(m[3]) * (m[2] === '-' ? -1 : 1);
  return [ka, kb];
}

ok(D.nivaer.length === 3, 'ska vara 3 nivåer');
const [l1, l2, l3] = D.nivaer;
ok(l1.typ === 'regel' && l2.typ === 'plats' && l3.typ === 'uttryck', 'nivåernas typer');
[l1, l2, l3].forEach(nv => ok(nv.uppgifter.length === 5, nv.namn + ' ska ha 5 uppgifter'));

/* ---------- nivå 1 ---------- */
l1.uppgifter.forEach((u, i) => {
  const [a, b, regel, trappor] = FACIT_L1[i];
  ok(u.a === a && u.b === b, 'L1 uppgift ' + (i + 1) + ' a/b avviker från facit');
  ok(u.regel === regel, 'L1 uppgift ' + (i + 1) + ' regelsträng: ' + u.regel + ' ≠ ' + regel);
  const p = parse(regel);
  ok(p, 'L1 regel går inte att tolka: ' + regel);
  if (p) {
    for (let n = 1; n <= 4; n++) ok(p[0] * n + p[1] === a * n + b,
      'L1 regelsträng "' + regel + '" ger ej serien på n=' + n);
  }
  ok(u.fel.length === 2, 'L1 uppgift ' + (i + 1) + ' ska ha två trappor');
  u.fel.forEach((f, k) => {
    ok(f.a === trappor[k][0] && f.b === trappor[k][1],
      'L1 trappa ' + (k + 1) + ' avviker från facit');
    /* trappan får INTE fungera för alla fyra visade bilder */
    let matcharAlla = true;
    for (let n = 1; n <= 4; n++)
      if (f.a * n + f.b !== a * n + b) matcharAlla = false;
    ok(!matcharAlla, 'L1 trappa ' + f.t + ' matchar HELA serien – går inte att utesluta');
    ok(f.t !== u.regel, 'L1 trappa liknar regelsträngen: ' + f.t);
  });
  /* brickorna ska vara tre distinka texter */
  ok(new Set([u.regel, u.fel[0].t, u.fel[1].t]).size === 3, 'L1 brickorna är inte tre olika');
});

/* ---------- nivå 2 ---------- */
l2.uppgifter.forEach((u, i) => {
  const [a, b, pval, svar, trappor] = FACIT_L2[i];
  ok(u.a === a && u.b === b && u.p === pval, 'L2 uppgift ' + (i + 1) + ' avviker från facit');
  ok(u.svar === a * pval + b && u.svar === svar,
    'L2 uppgift ' + (i + 1) + ': appens svar ' + u.svar + ' ≠ facit ' + svar);
  ok(JSON.stringify([].concat(u.fel).sort((x, y) => x - y)) === JSON.stringify(trappor.slice().sort((x, y) => x - y)),
    'L2 uppgift ' + (i + 1) + ' trappor avviker från facit');
  ok(new Set([svar].concat(trappor)).size === 3, 'L2 svarsbrickorna är inte tre olika');
  ok(u.p > l2.visat, 'L2 platsen ' + u.p + ' syns i den ritade bilden (visat=' + l2.visat + ')');
  const syns = a * l2.visat + b;
  ok(svar !== syns && svar > syns, 'L2 svar sammanfaller med sista ritaade figuren');
  const fraga = D.fraga(u, l2);
  ok(fraga.indexOf(String(svar)) === -1, 'L2 frågan innehåller siffran i svaret: ' + fraga);
  ok(/\d/.test(fraga) === false, 'L2 frågan innehåller råa siffror (ska vara talord): ' + fraga);
  ok(D.bra(u, l2).indexOf(D.talord(svar)) !== -1, 'L2 bra-linjen saknar svaret talat');
  /* de tre synliga figurerna ska bestämma regeln entydigt: konstant steg a */
  const synliga = [1, 2, 3].map(n => a * n + b);
  ok(synliga[1] - synliga[0] === a && synliga[2] - synliga[1] === a && a !== 0,
    'L2 de synliga figurerna har inte konstant steg – regeln blir inte entydig');
  /* trapporna får inte gå att nå genom att bara räkna vidare i bilden */
  trappor.forEach(t => {
    for (let n = l2.visat + 1; n <= l2.visat + 3; n++)
      ok(t !== a * n + b, 'L2 trappan ' + t + ' är bara "nästa i raden" (n=' + n + ')');
  });
});

/* ---------- nivå 3 ---------- */
l3.uppgifter.forEach((u, i) => {
  const [a, b, pval, svar, trappor] = FACIT_L3[i];
  ok(u.a === a && u.b === b && u.p === pval, 'L3 uppgift ' + (i + 1) + ' avviker från facit');
  ok(u.svar === a * pval + b && u.svar === svar,
    'L3 uppgift ' + (i + 1) + ': appens svar ' + u.svar + ' ≠ facit ' + svar);
  ok(JSON.stringify([].concat(u.fel).sort((x, y) => x - y)) === JSON.stringify(trappor.slice().sort((x, y) => x - y)),
    'L3 uppgift ' + (i + 1) + ' trappor avviker från facit');
  ok(new Set([svar].concat(trappor)).size === 3, 'L3 svarsbrickorna är inte tre olika');
  const p = parse(u.regel);
  ok(p && p[0] === a && p[1] === b, 'L3 regelsträngen "' + u.regel + '" matchar inte a/b');
  const fraga = D.fraga(u, l3);
  ok(fraga.indexOf(String(svar)) === -1, 'L3 frågan innehåller siffran i svaret: ' + fraga);
  ok(fraga.indexOf(u.tal) !== -1, 'L3 frågan säger inte regeln talat: ' + fraga);
  ok(D.bra(u, l3).indexOf(D.talord(svar)) !== -1 || D.bra(u, l3).indexOf(D.talord(svar)) !== -1,
    'L3 bra-linjen saknar svaret talat');
});

/* nivå 3 får inte visa en bild som avslöjar svaret */
ok(l3.visat === 0, 'L3 ska inte rita några figurer (regeln ges bara)');

/* ---------- talorden – handskriven tabell ---------- */
Object.entries(TALFACIT).forEach(([n, v]) => {
  if (!v) return;
  ok(D.talord(Number(n)) === v, 'talord(' + n + ') = ' + D.talord(Number(n)) + ', facit ' + v);
});

/* ---------- all text appen säger ska finnas som mp3 ---------- */
const JS = `
require('./public/data.js');
const D = globalThis.BL;
const ut = Object.values(D.FRASER);
for (const nv of D.nivaer) {
  ut.push(nv.intro);
  ut.push(D.fel1(nv));
  for (const u of nv.uppgifter) {
    ut.push(D.fraga(u, nv));
    ut.push(D.bra(u, nv));
    ut.push(D.fel2(u, nv));
  }
}
console.log(JSON.stringify([...new Set(ut)]));`;
const lista = JSON.parse(require('child_process').execSync('node -e "' + JS.replace(/"/g, '\\"') + '"', { cwd: __dirname }));
ok(lista.length >= 30, 'för få meningar: ' + lista.length);

const linesPath = path.join(__dirname, 'public', 'ljud', 'lines.js');
const rost = {};
if (fs.existsSync(linesPath)) {
  const src = fs.readFileSync(linesPath, 'utf8').replace(/^window\.__ROST = /, '').replace(/;\s*$/, '');
  Object.assign(rost, JSON.parse(src));
} else { fel++; console.log('FEL: lines.js saknas'); }
lista.forEach(t => ok(Object.keys(rost).includes(t), 'mening saknar mp3-nyckel: ' + t.slice(0, 70)));
Object.entries(rost).forEach(([t, h]) =>
  ok(fs.existsSync(path.join(__dirname, 'public', 'ljud', h + '.mp3')), 'fil saknas för: ' + t.slice(0, 50)));

/* inget files talsyntes någonstans i appens kod */
const kallor = ['app.js', 'data.js', 'index.html', 'ljud/rosten.js', 'styles.css']
  .map(f => { try { return fs.readFileSync(path.join(__dirname, 'public', f), 'utf8'); } catch (e) { return ''; } }).join('\n');
ok(!/speechSynthesis/.test(kallor), 'talsyntes hittad i appens kod');
const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
ok(!/https?:\/\/(?!([a-z0-9-]+\.)?skolappar\.org)/.test(html), 'index.html laddar något utom skolappar.org');
ok(!/\bn(?:i)\b/.test(html.replace(/n\(?\)? ?\+/g, '')), 'granska: "ni"-form i texten?');

console.log(fel === 0 ? 'OK – 0 fel (' + lista.length + ' meningar)' : fel + ' FEL');
process.exit(fel === 0 ? 0 : 1);