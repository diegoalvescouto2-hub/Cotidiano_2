/* ===== COTIDIANO ===== */
const KEY = "cotidiano-painel-v1",
  PK = "cotidiano-perfil",
  AK = "cotidiano-aba",
  $ = (s) => HQ(s),
  D = $("#d_cot");
const lsGet = (k) => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  lsSet = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  };
const NAV = [
  [
    "hoje",
    "Hoje",
    '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  ],
  [
    "compras",
    "Compras",
    '<path d="M5 7h14l-1.5 11a2 2 0 0 1-2 1.7H8.5a2 2 0 0 1-2-1.7ZM9 7a3 3 0 0 1 6 0"/>',
  ],
  [
    "dinheiro",
    "Dinheiro",
    '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5a2.5 2 0 0 0-2.5-1.5c-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2a2.5 2 0 0 1-2.5-1.500M12 6v2M12 16v2"/>',
  ],
  ["eu", "Eu", '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>'],
];
let ST,
  stored = true,
  locked = false,
  aba = lsGet(AK) || "hoje",
  perfil = +lsGet(PK) || 0,
  CX = null,
  UNDO = null,
  SB = null,
  pend = null,
  novo = true;
function carrega() {
  let o = null;
  try {
    const s = localStorage.getItem(KEY);
    if (s) o = JSON.parse(s);
  } catch (e) {
    stored = false;
  }
  if (o && (o.ver || 1) > VERSAO) {
    locked = true;
    o = null;
  }
  ST = o || {
    ver: 1,
    snap: JSON.parse(JSON.stringify(DEFAULT_SNAP)),
    eventos: [],
    ult: null,
    tema: "auto",
    tick: {},
    ini: hoje(),
  };
  ST.eventos = ST.eventos || [];
  ST.tick = ST.tick || {};
  if (!aba || !NAV.some((x) => x[0] == aba)) aba = "hoje";
}
const XX = () => CX || (CX = buildX(ST.snap, ST.eventos, perfil, hoje())),
  inv = () => {
    CX = null;
  };
function save() {
  inv();
  if (!locked)
    try {
      localStorage.setItem(KEY, JSON.stringify(ST));
    } catch (e) {
      stored = false;
    }
  SYNC.dirty();
  render();
}
const add = (tipo, pf, v, d) => {
    const e = ev(pf, tipo, v, d);
    ST.eventos.push(e);
    return e;
  },
  anula = (id) => add("anula", perfil, { ref: id });
const A = () => ativos(ST.eventos),
  nomes = () => ST.snap.names;
