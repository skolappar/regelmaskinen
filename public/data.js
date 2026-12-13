/* Regelmaskinen – data och ALL text appen SÄGER, inklusive ihopsatta meningar.
   generate.py läser denna fil med node och plockar ut exakt samma strängar som
   appen kommer att tala, så varje mening får en mp3-fil. */
(function () {
  var G = (typeof window !== 'undefined') ? window : globalThis;

  var EN = ['noll', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio',
    'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton'];
  var TIA = ['', '', 'tjugo', 'trettio', 'fyrtio', 'femtio', 'sextio', 'sjuttio', 'åttio', 'nittio'];

  function talord(n) {
    n = Math.round(n);
    if (n < 0 || n > 999) return String(n);
    if (n < 20) return EN[n];
    if (n < 100) {
      var t = Math.floor(n / 10), e = n % 10;
      return TIA[t] + (e ? EN[e] : '');
    }
    var h = Math.floor(n / 100), r = n % 100;
    if (h === 1) return 'hundra' + (r ? talord(r) : '');
    return EN[h] + 'hundra' + (r ? talord(r) : '');
  }

  /* ------------------------------------------------------------------
     NIVÅ 1 – "Vilken regel gäller mönstret?"
     Mönstret ritas för n = 1..4. Tre regler som brickor, exakt en rätt.
     a och b är handskrivna i facit (verify.cjs) och matchar datat här.
     ------------------------------------------------------------------ */
  var niva1 = {
    nr: 1, namn: 'Nivå 1', typ: 'regel', visat: 4,
    intro: 'Nivå 1. Vilken regel gäller mönstret?',
    fragaText: 'Vilken regel gäller mönstret?',
    fel1: 'Inte den. Räkna hur mycket varje bild ökar.',
    uppgifter: [
      { a: 2, b: 1, regel: '2n + 1', tal: 'två gånger n plus ett',
        fel: [{ t: '2n − 1', tal: 'två gånger n minus ett', a: 2, b: -1 },
              { t: 'n + 3', tal: 'n plus tre', a: 1, b: 3 }] },
      { a: 3, b: 2, regel: '3n + 2', tal: 'tre gånger n plus två',
        fel: [{ t: '3n + 1', tal: 'tre gånger n plus ett', a: 3, b: 1 },
              { t: '2n + 2', tal: 'två gånger n plus två', a: 2, b: 2 }] },
      { a: 1, b: 4, regel: 'n + 4', tal: 'n plus fyra',
        fel: [{ t: 'n + 5', tal: 'n plus fem', a: 1, b: 5 },
              { t: '2n + 4', tal: 'två gånger n plus fyra', a: 2, b: 4 }] },
      { a: 4, b: 3, regel: '4n + 3', tal: 'fyra gånger n plus tre',
        fel: [{ t: '4n + 1', tal: 'fyra gånger n plus ett', a: 4, b: 1 },
              { t: '2n + 3', tal: 'två gånger n plus tre', a: 2, b: 3 }] },
      { a: 2, b: 5, regel: '2n + 5', tal: 'två gånger n plus fem',
        fel: [{ t: '2n + 3', tal: 'två gånger n plus tre', a: 2, b: 3 },
              { t: 'n + 5', tal: 'n plus fem', a: 1, b: 5 }] }
    ]
  };
  niva1.fraga = function () { return niva1.fragaText; };
  niva1.bra = function (u) { return 'Rätt! Regeln är ' + u.tal + '.'; };
  niva1.fel2 = function (u) { return 'Regeln är ' + u.tal + '.'; };

  /* ------------------------------------------------------------------
     NIVÅ 2 – "Hur många rutor har figur N?" (N ligger utanför bilden)
     Mönstret ritas för n = 1..3, frågan gäller plats p (8–20).
     ------------------------------------------------------------------ */
  var niva2 = {
    nr: 2, namn: 'Nivå 2', typ: 'plats', visat: 3,
    intro: 'Nivå 2. Använd regeln och räkna ut.',
    fragaText: 'Hur många rutor har figur N?',
    fel1: 'Inte den. Använd regeln, inte bilderna.',
    uppgifter: [
      { a: 2, b: 1, p: 12, fel: [24, 26] },
      { a: 3, b: 2, p: 10, fel: [30, 34] },
      { a: 4, b: 3, p: 8, fel: [32, 36] },
      { a: 1, b: 4, p: 15, fel: [15, 20] },
      { a: 2, b: 5, p: 13, fel: [26, 32] }
    ]
  };
  niva2.uppgifter.forEach(function (u) { u.svar = u.a * u.p + u.b; });
  niva2.fraga = function (u) {
    return 'Hur många rutor har figur ' + talord(u.p) + '?';
  };
  niva2.bra = function (u) {
    return 'Bra! Figur ' + talord(u.p) + ' har ' + talord(u.svar) + ' rutor.';
  };
  niva2.fel2 = function (u) { return 'Rätt svar är ' + talord(u.svar) + ' rutor.'; };

  /* ------------------------------------------------------------------
     NIVÅ 3 – regeln ges, utfallet gäller (långt fram, ingen att rita).
     ------------------------------------------------------------------ */
  var niva3 = {
    nr: 3, namn: 'Nivå 3', typ: 'uttryck', visat: 0,
    intro: 'Nivå 3. Använd regeln och räkna.',
    regelText: 'Regeln är R. Vad står på plats N?',
    fel1: 'Inte den. Sätt in platsens tal i regeln.',
    uppgifter: [
      { a: 3, b: -1, p: 30, regel: '3n − 1', tal: 'tre gånger n minus ett', fel: [90, 86] },
      { a: 4, b: 3, p: 25, regel: '4n + 3', tal: 'fyra gånger n plus tre', fel: [100, 99] },
      { a: 2, b: -3, p: 40, regel: '2n − 3', tal: 'två gånger n minus tre', fel: [80, 75] },
      { a: 1, b: 12, p: 50, regel: 'n + 12', tal: 'n plus tolv', fel: [50, 61] },
      { a: 5, b: 2, p: 20, regel: '5n + 2', tal: 'fem gånger n plus två', fel: [100, 97] }
    ]
  };
  niva3.uppgifter.forEach(function (u) { u.svar = u.a * u.p + u.b; });
  niva3.fraga = function (u) {
    return 'Regeln är ' + u.tal + '. Vad står på plats ' + talord(u.p) + '?';
  };
  niva3.bra = function (u) {
    return 'Bra! Plats ' + talord(u.p) + ' är ' + talord(u.svar) + '.';
  };
  niva3.fel2 = function (u) { return 'Rätt svar är ' + talord(u.svar) + '.'; };

  var nivaer = [niva1, niva2, niva3];

  /* Bygg alternativen (appen blandar ordningen per uppgift) */
  function alternativ(u, nv) {
    if (nv.typ === 'regel') {
      return [{ t: u.regel, tal: u.tal, ratt: true }]
        .concat(u.fel.map(function (f) { return { t: f.t, tal: f.tal, ratt: false }; }));
    }
    return [{ t: String(u.svar), tal: String(u.svar), ratt: true }]
      .concat(u.fel.map(function (v) { return { t: String(v), tal: String(v), ratt: false }; }));
  }

  var FRASER = {
    start: 'Välkommen! Se på mönstret och hitta regeln som styr det.',
    klarniva: 'Nivån är klar!',
    klar: 'Alla nivåer är klara! Du kan mönstrets regel!',
    saknasLjud: 'Ljudet är av. Du kan fortsätta tyst.'
  };

  G.BL = {
    talord: talord, nivaer: nivaer,
    fraga: function (u, nv) { return nv.fraga(u); },
    bra: function (u, nv) { return nv.bra(u); },
    fel1: function (nv) { return nv.fel1; },
    fel2: function (u, nv) { return nv.fel2(u); },
    alternativ: alternativ, FRASER: FRASER, FIGURER: 5
  };
})();