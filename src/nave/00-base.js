/* ===== NAVE-MÃE ===== */
const KEY = "nave-mae-v1",
  $ = (s) => HQ(s),
  D = $("#d_nave");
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
const TABS = [
  ["visao", "Visão", '<path d="M4 13h4v7H4zM10 4h4v16h-4zM16 9h4v11h-4z"/>'],
  [
    "dieta",
    "Dieta",
    '<path d="M12 21c-5 0-8-4-8-8 0-3 2-5 4-5 1.500 0 2.500.8 4 .8S14.500 8 16 8c2 0 4 2 4 5 0 4-3 8-8 8ZM12 8c0-2 1-4 3-5"/>',
  ],
  [
    "compras",
    "Compras",
    '<path d="M5 7h14l-1.500 11a2 2 0 0 1-2 1.700H8.500a2 2 0 0 1-2-1.700ZM9 7a3 3 0 0 1 6 0"/>',
  ],
  [
    "dinheiro",
    "Dinheiro",
    '<circle cx="12" cy="12" r="9"/><path d="M12 6v12M9 9.500c0-1 1.200-1.500 3-1.500s3 .7 3 2-1.200 1.700-3 2-3 .8-3 2 1.200 2 3 2 3-.6 3-1.500"/>',
  ],
  [
    "metas",
    "Metas",
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  ],
  [
    "dados",
    "Dados",
    '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.700 3 3 7 3s7-1.300 7-3V6M5 12c0 1.700 3 3 7 3s7-1.300 7-3"/>',
  ],
];
let CARD = null,
  MODO = lsGet("nave-modo") == "prev" ? "prev" : "real",
  NS,
  stored = true,
  locked = false,
  P = lsGet("nave-perfil") == "c" ? "c" : +lsGet("nave-perfil") || 0,
  PERIODO = lsGet("nave-per") || "30",
  tab = lsGet("nave-aba") || "visao",
  novo = true,
  pend = null,
  CXS = {},
  PROD = null,
  NUTK = "Proteina",
  NUTSRC = "Proteina";
function carrega() {
  let o = null;
  try {
    const s = localStorage.getItem(KEY);
    if (s) o = JSON.parse(s);
  } catch (e) {
    stored = false;
  }
  if (o && (o.ver || 1) > 1) {
    locked = true;
    o = null;
  }
  NS = o || { ver: 1, snap: JSON.parse(JSON.stringify(DEFAULT_SNAP)), eventos: [], importados: [] };
  NS.importados = NS.importados || [];
  if (!TABS.some((t) => t[0] == tab)) tab = "visao";
}
function save() {
  CXS = {};
  if (!locked)
    try {
      localStorage.setItem(KEY, JSON.stringify(NS));
    } catch (e) {
      stored = false;
    }
  SYNC.dirty();
  render();
}
const nomes = () => NS.snap.names,
  nomeP = (i) => nomes()[i] || ["Diego", "Tamires"][i],
  ps = () => (P == "c" ? [0, 1] : [P]),
  EV = () => ativos(NS.eventos);
const J = () => {
  const ds = NS.eventos
      .map((e) => e.d)
      .filter((d) => d <= hoje())
      .sort(),
    fim = ds.length ? ds[ds.length - 1] : hoje(),
    ini = PERIODO == "all" ? ds[0] || fim : addD(fim, -(+PERIODO - 1));
  return { ini, fim, dados: ds.length > 0 };
};
const XI = (i) => CXS["x" + i] || (CXS["x" + i] = buildX(NS.snap, NS.eventos, i, J().fim));
const dias = (a, b) => {
  const o = [];
  for (let d = a; d <= b; d = addD(d, 1)) o.push(d);
  return o;
};
const dn = (d) => Date.parse(d) / 864e5,
  dfn = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
function dadosDieta(i) {
  if (CXS["d" + i]) return CXS["d" + i];
  const X = XI(i),
    { ini, fim } = J(),
    ev = EV(),
    out = [];
  for (const d of dias(ini, fim)) {
    const c = itensComidos(ev, i, d);
    if (!c.L.length) continue;
    const meals = new Set(menuDia(NS.snap, ev, i, d).map((x) => x[2])),
      s = sum(X, c.itens);
    out.push({
      d,
      s,
      G: goals(X, d),
      c,
      feitas: [...meals].filter((m) => c.refs.has(m)).length,
      plan: meals.size,
      nut: totaisNutr(X, c.itens),
    });
  }
  return (CXS["d" + i] = out);
}
