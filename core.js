/* ===== NÚCLEO COMPARTILHADO (funções puras; copiadas do painel original quando possível) ===== */
const MEALS = ["Café da manhã", "Almoço", "Lanche", "Jantar", "Ceia"],
  PER = { semanal: 7, quinzenal: 15, mensal: 30, bimestral: 60, trimestral: 90, semestral: 180, anual: 360 },
  GR = [
    "Carne",
    "Peixe",
    "Ovo",
    "Laticínio",
    "Leguminosa",
    "Cereal",
    "Vegetal",
    "Fruta",
    "Óleo",
    "Semente",
    "Oleaginosa",
  ];
const TZ = "America/Sao_Paulo",
  FORMATO = "painel-registros",
  VERSAO = 1;
const FIXL = {
  agua: "Água",
  internet: "Internet",
  remedio: "Remédio Diego",
  passagem: "Passagem",
  roupas: "Roupas novas",
  aluguel: "Aluguel",
};
const MET = [
  ["casa", "Casa nova", "ncasa"],
  ["viagem", "Viagem", "viag"],
  ["casam", "Casamento", "casam"],
  ["oport", "Oportunidades", "oport"],
  ["apoio", "Apoio de objetivos", "apoio"],
  ["apos", "Aposentadoria", "apos"],
];
const PORC = {
  Carne: 100,
  Peixe: 100,
  Ovo: 100,
  Laticínio: 170,
  Leguminosa: 100,
  Cereal: 50,
  Vegetal: 80,
  Fruta: 100,
  Óleo: 8,
  Semente: 15,
  Oleaginosa: 15,
};
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const num = (v) => {
  const n = parseFloat(String(v).replace(",", "."));
  return isFinite(n) && n >= 0 ? n : null;
};
const f = (n, d = 0) =>
  n == null || !isFinite(n)
    ? "—"
    : n.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
const R = (n) => (n == null || !isFinite(n) ? "sem preço" : "R$ " + f(n, 2));
const R0 = (n) => (n == null || !isFinite(n) || (n && Math.abs(n) < 1) ? R(n) : "R$ " + f(n, 0));
const lerValor = (t) => {
  t = String(t).replace(/R\$|\s/g, "");
  if (/^\d{1,3}(\.\d{3})+(,\d*)?$/.test(t)) t = t.replace(/\./g, "");
  return num(t);
};
/* datas: sempre locais em America/Sao_Paulo */
const hoje = () => new Date().toLocaleDateString("sv", { timeZone: TZ });
const agoraISO = () =>
  new Intl.DateTimeFormat("sv", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  })
    .format(new Date())
    .replace(" ", "T") + "-03:00";
const addD = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10),
  br = (d) => (d ? d.slice(8, 10) + "/" + d.slice(5, 7) : "—");
const dow = (d) => new Date(Date.parse(d)).getUTCDay(),
  segunda = (d) => addD(d, -((dow(d) + 6) % 7)),
  mesDe = (d) => d.slice(0, 7);
const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const FOOD = Object.fromEntries(SEED.foods.map((x) => [x[0], { g: x[1], base: x[2], v: x[3] }]));
const NI = (k) => SEED.nk.indexOf(k);
const n0 = (v) => +v || 0,
  assM = (x) => (x[2] == "anual" ? n0(x[1]) / 12 : n0(x[1])),
  divOn = (x) => x[2] == null || x[2] > 0;
const porc = (n) => (n == "Castanha-do-Brasil" ? 5 : PORC[FOOD[n]?.g] || 100);
/* ---------- contexto X: tudo que as funções precisam (equivale ao S do original) ---------- */
const weight = (X) =>
  X.log
    .filter((x) => x.p)
    .sort((a, b) => a.w - b.w)
    .pop()?.p ?? X.prof.peso;
function pace(X) {
  const l = X.log.filter((x) => x.p && x.w > 0).sort((a, b) => a.w - b.w),
    P = X.prof,
    n = l.length ? l[l.length - 1].w : 0;
  if (!n) return { n };
  const real = (P.inicial - l[l.length - 1].p) / n,
    dif = real - P.perda;
  let adj = null;
  if (n >= 3)
    adj = Math.abs(dif) <= 0.15 ? 0 : Math.max(-300, Math.min(300, Math.round((dif * 7700) / 70) * 10));
  const all = [P.inicial, ...l.map((x) => x.p)],
    k = all.length;
  return { n, real, dif, adj, stall: k > 2 && all[k - 1] >= all[k - 2] && all[k - 2] >= all[k - 3] };
}
function goals(X, date) {
  const P = X.prof,
    w = weight(X),
    tmb = 10 * w + 6.25 * P.altura - 5 * P.idade + 5,
    base = (tmb - (P.sexo == "F" ? 166 : 0)) * P.fator,
    def = (P.perda * 7700) / 7,
    ex = (m, min) => (min ? ((m - 1) * w * min) / 60 : 0),
    tr = P.treino.reduce((s, t) => s + t[1] * ex(t[3], t[2]), 0);
  const avg = Math.round(base + tr / 7 - def),
    dd = date ? dow(date) : new Date().getDay(),
    d = P.semana[(dd + 6) % 7];
  return {
    w,
    avg,
    day: base + ex(d[2], d[1]) - def + (P.ajuste || 0),
    tr: d[0],
    prot: w * X.metas.find((m) => m[0] == "Proteina")[5],
  };
}
function price(X, n) {
  let q = X.prices[n] || {};
  if (!q.o && q.p == null) q = SEED.prices[n] || q;
  const p = q,
    h = p.o && X.house.find((x) => x[0] == p.o),
    v = p.o ? h?.[2] : p.p;
  return { ...p, v, src: p.o ? "Sua lista" : "Estimado", ok: v != null && p.e > 0 && p.r > 0 };
}
const cost = (X, n, g) => {
  const p = price(X, n);
  return p.ok ? ((g / p.r) * p.v) / p.e : null;
};
const val = (n, g, k) => {
  const v = FOOD[n]?.v[NI(k)];
  return v == null ? null : (v * g) / 100;
};
function sum(X, items) {
  const t = { kcal: 0, prot: 0, c: 0, est: 0, sem: 0, miss: false };
  for (const [n, g] of items) {
    const k = val(n, g, "Kcal"),
      p = val(n, g, "Proteina"),
      c = cost(X, n, g);
    if (k == null || p == null) t.miss = true;
    t.kcal += k || 0;
    t.prot += p || 0;
    if (c == null) t.sem++;
    else {
      t.c += c;
      if (price(X, n).src == "Estimado") t.est += c;
    }
  }
  return t;
}
const metaGoal = (X, m, w) => m[4] ?? (m[5] != null ? m[5] * (w ?? weight(X)) : null);
function cover(X, menu) {
  const w = weight(X),
    out = [];
  for (const m of X.metas) {
    const [k, nome, , un] = m;
    if (k == "Kcal" || k == "Fibra") continue;
    const goal = metaGoal(X, m, w);
    if (!goal) continue;
    let t = 0,
      part = false;
    for (const [n, g] of menu) {
      const v = val(n, g, k);
      if (v == null) part = true;
      else t += v;
    }
    out.push({ k, nome, un, t, goal, part, pc: t / goal });
  }
  return { out, idx: out.length ? out.reduce((s, x) => s + Math.min(1, x.pc), 0) / out.length : 0 };
}
const casaMenu = (X) => X.menus.flatMap((m, i) => m.map(([n, g, mm]) => [n, g * (X.freq[i] ?? 1), mm]));
function need(X) {
  const o = {};
  for (const [n, g] of casaMenu(X)) o[n] = (o[n] || 0) + g;
  return Object.entries(o);
}
const per = (x) => PER[String(x[4]).toLowerCase()] || 30,
  due = (X, x) => {
    const b = X.hb[x[0]] ?? X.bought;
    return b ? addD(b, per(x)) : null;
  },
  houseL = (X) => X.house.filter((x) => x[3] > 0);
const SEC = [
  "🥬 Hortifruti",
  "🥩 Carnes e ovos",
  "🥛 Laticínios",
  "🛒 Mercearia",
  "🧴 Higiene",
  "🧽 Limpeza",
  "📦 Outros",
];
const secao = (x) => {
  if (x.k[0] == "d") return { Vegetal: 0, Fruta: 0, Carne: 1, Peixe: 1, Ovo: 1, Laticínio: 2 }[x.g] ?? 3;
  const c = String(x.cat || "").toLowerCase();
  return c.startsWith("hort")
    ? 0
    : c.startsWith("prote")
      ? 1
      : c.startsWith("lat")
        ? 2
        : c == "mercearia"
          ? 3
          : c == "higiene"
            ? 4
            : c == "limpeza"
              ? 5
              : 6;
};
const hw = (X, x) => {
  if (x[5] > 0 && x[3] > 0) return x[5] * x[3];
  const q = x[3] || 0,
    fn = Object.keys(X.prices).find((n) => X.prices[n] && X.prices[n].o == x[0] && X.prices[n].e > 0);
  let e = fn ? X.prices[fn].e : null;
  if (e == null) {
    const m = String(x[0]).match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)\b/i);
    if (m) {
      const v = parseFloat(m[1].replace(",", ".")),
        u = m[2].toLowerCase();
      e = u == "kg" || u == "l" ? v * 1000 : v;
    }
  }
  return e && q ? e * q : null;
};
function today_list(X, t = hoje()) {
  const days = X.days || 7,
    A = [];
  for (const [n, g] of need(X)) {
    const p = price(X, n),
      r = p.r > 0 ? p.r : 1,
      b = X.db[n] ?? X.bought,
      q = Math.round(Math.max(0, (g * days) / r - (X.stock[n] || 0)));
    if (q && (!b || t >= addD(b, days - 1)))
      A.push({ k: "d|" + n, n, q, g: FOOD[n]?.g, o: p.o, info: f(q) + " g", w: q, c: cost(X, n, q * r) });
  }
  const B = houseL(X)
    .filter((x) => {
      const v = due(X, x);
      return (!v || t >= addD(v, -1)) && !A.some((a) => a.o == x[0]);
    })
    .map((x) => ({
      k: "h|" + x[0],
      n: x[0],
      q: x[3],
      info: f(x[3]) + " un.",
      w: hw(X, x),
      cat: x[1],
      c: x[2] != null ? x[2] * x[3] : null,
    }));
  return [A, B];
}
function mercado(X) {
  const H = houseL(X),
    casa = H.reduce((s, x) => s + ((n0(x[2]) * n0(x[3])) / (PER[String(x[4]).toLowerCase()] || 30)) * 30, 0);
  let diet = 0,
    sem = 0;
  for (const [nm, g] of need(X)) {
    const p = price(X, nm);
    if (p.o && H.some((x) => x[0] == p.o)) continue;
    const c = cost(X, nm, g);
    if (c == null) sem++;
    else diet += c * 30;
  }
  return { casa, diet, sem, total: casa + diet };
}
function orc(X) {
  const o = X.orc,
    p = o.p,
    pc = (k) => n0(p[k]) / 100,
    sm = (a) => a.reduce((s, x) => s + n0(x), 0),
    r = {};
  r.eT = sm(o.ent.filter((x) => x[0] == "T").map((x) => x[2]));
  r.eD = sm(o.ent.filter((x) => x[0] == "D").map((x) => x[2]));
  r.E = r.eT + r.eD;
  const sT = r.E ? r.eT / r.E : 0,
    sD = r.E ? r.eD / r.E : 0;
  r.merT = pc("merito") * r.E * sT;
  r.merD = pc("merito") * r.E * sD;
  r.res = pc("reserva") * r.E;
  r.sau = pc("saude") * r.E;
  r.l1 = r.E - (r.merT + r.merD + r.res + r.sau);
  r.ass = sm(o.ass.map(assM));
  r.div = sm(o.div.filter(divOn).map((x) => n0(x[1])));
  r.merc = mercado(X).total;
  for (const k in FIXL) r[k] = n0(o.fix[k]);
  r.ext = sm((o.extra || []).map((x) => x[1]));
  r.obr = r.ass + r.div + r.merc + r.ext + sm(Object.keys(FIXL).map((k) => r[k]));
  r.l2 = r.l1 - r.obr;
  r.impP = r.l2 > 0 ? pc("imprev") : 1;
  r.imp = r.impP * r.l2;
  r.l3 = r.imp < 0 ? 0 : r.l2 - r.imp;
  const inv = pc("invest") * r.l3,
    edu = inv * pc("edu"),
    obj = inv * pc("obj"),
    riq = inv * (1 - pc("edu") - pc("obj"));
  r.eduT = edu * pc("eduT");
  r.eduD = edu * (1 - pc("eduT"));
  r.viag = obj * pc("viagem");
  r.casam = obj * pc("casam");
  r.ncasa = obj * (1 - pc("viagem") - pc("casam"));
  r.oport = riq * pc("oport");
  r.apoio = riq * pc("apoio");
  r.apos = riq * (1 - pc("oport") - pc("apoio"));
  r.inv = edu + obj + riq;
  r.l4 = r.l3 - r.inv;
  r.ldt = r.l4 * pc("lazer");
  r.ld = (r.l4 * (1 - pc("lazer"))) / 2;
  r.lt = r.ld;
  r.bad =
    pc("edu") + pc("obj") > 1 ||
    pc("viagem") + pc("casam") > 1 ||
    pc("oport") + pc("apoio") > 1 ||
    pc("lazer") > 1 ||
    pc("eduT") > 1;
  return r;
}
const proj = (pv, anos, pmt, juros) => {
  const i = n0(juros) / 100,
    N = n0(anos) * 12;
  return i ? n0(pv) * (1 + i) ** N + (pmt * ((1 + i) ** N - 1)) / i : n0(pv) + pmt * N;
};
/* meses até atingir o alvo com aporte mensal (usa a mesma fórmula de proj); null = não chega em 100 anos */
function mesesAte(pv, alvo, pmt, juros) {
  if (!alvo) return null;
  if (pv >= alvo) return 0;
  for (let m = 1; m <= 1200; m++) if (proj(pv, m / 12, pmt, juros) >= alvo - 1e-9) return m;
  return null;
}
/* ---------- eventos ---------- */
const rnd = () => Math.random().toString(36).slice(2, 8),
  newId = () => Date.now().toString(36) + "-" + rnd();
const porT = (a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : a.id < b.id ? -1 : 1);
function ev(perfil, tipo, v, d) {
  const t = agoraISO();
  return { id: newId(), t, d: d || t.slice(0, 10), perfil, tipo, v };
}
function ativos(evs) {
  const an = new Set(evs.filter((e) => e.tipo == "anula").map((e) => e.v && e.v.ref));
  return evs.filter((e) => e.tipo != "anula" && !an.has(e.id));
}
function mescla(a, b) {
  const m = new Map(a.map((e) => [e.id, e]));
  let novos = 0;
  for (const e of b || [])
    if (e && typeof e.id == "string" && e.tipo && e.d && !m.has(e.id)) {
      m.set(e.id, e);
      novos++;
    }
  return { eventos: [...m.values()].sort(porT), novos };
}
/* ---------- snapshot + eventos → contexto ---------- */
function menuDia(snap, evs, perfil, d, soPadrao) {
  let m = (snap["menu" + perfil] || []).map((x) => [...x]);
  const L = evs
    .filter(
      (e) =>
        e.tipo == "subst" &&
        e.perfil == perfil &&
        e.v.escopo != "comi" &&
        (e.v.escopo == "padrao" ? e.d <= d && e.t > (snap.t || "") : !soPadrao && e.d == d),
    )
    .sort(porT);
  for (const e of L) {
    const [dn, dg] = e.v.de,
      mm = e.v.refeicao;
    let i = m.findIndex((x) => x[0] == dn && x[2] == mm && Math.abs(x[1] - dg) < 1e-6);
    if (i < 0) i = m.findIndex((x) => x[0] == dn && x[2] == mm);
    if (i >= 0) m[i] = [e.v.para[0], e.v.para[1], mm];
  }
  if (!soPadrao)
    for (const e of ativos(evs)
      .filter((e) => e.tipo == "exclui" && e.perfil == perfil && e.d == d)
      .sort(porT)) {
      const [dn, dg] = e.v.de,
        mm = e.v.refeicao;
      let i = m.findIndex((x) => x[0] == dn && x[2] == mm && Math.abs(x[1] - dg) < 1e-6);
      if (i < 0) i = m.findIndex((x) => x[0] == dn && x[2] == mm);
      if (i >= 0) m.splice(i, 1);
    }
  return m;
}
function logPeso(snap, evs, perfil) {
  const m = new Map();
  ((snap.log || [])[perfil] || []).forEach((x) => m.set(x.w, { ...x }));
  for (const e of evs.filter((e) => e.tipo == "peso" && e.perfil == perfil).sort(porT)) {
    const o = m.get(e.v.semana) || { w: e.v.semana };
    m.set(e.v.semana, { ...o, w: e.v.semana, p: e.v.kg || o.p, cm: e.v.cintura || o.cm, d: e.d });
  }
  return [...m.values()].sort((a, b) => a.w - b.w);
}
/* preços reais (compra/preco) sobrepõem o cadastro */
function aplicaPrecos(prices, house, evs, t0) {
  for (const e of evs
    .filter((e) => (e.tipo == "preco" || e.tipo == "compra") && e.t > (t0 || ""))
    .sort(porT)) {
    if (e.tipo == "preco") {
      const o = prices[e.v.alimento] || {};
      if (e.v.preco > 0 && e.v.embalagemG > 0)
        prices[e.v.alimento] = { ...o, o: null, p: e.v.preco, e: e.v.embalagemG, r: o.r || 1 };
    } else
      for (const it of e.v.itens || []) {
        if (!(it.valorPago > 0 && it.qtd > 0)) continue;
        const nm = it.nome;
        if (String(it.k || "")[0] == "h") {
          const h = house.find((x) => x[0] == nm);
          if (h) h[2] = +(it.valorPago / it.qtd).toFixed(4);
        } else {
          const o = prices[nm] || {},
            em = o.e > 0 ? o.e : 1000;
          prices[nm] = { ...o, o: null, p: +((it.valorPago / it.qtd) * em).toFixed(4), e: em, r: o.r || 1 };
        }
      }
  }
}
/* estoque e prazos: reproduz fin() e o consumo de estoque ao marcar "Comi", só com eventos posteriores ao snapshot.est.t */
function estoque(X, snap, evs) {
  const E = JSON.parse(JSON.stringify(snap.est || {})),
    t0 = E.t || "";
  E.stock = E.stock || {};
  E.hb = E.hb || {};
  E.db = E.db || {};
  E.bought = E.bought ?? null;
  const Y = { ...X, stock: E.stock, hb: E.hb, db: E.db, bought: E.bought };
  const fora = new Set(evs.filter((e) => e.tipo == "fora").map((e) => e.perfil + "|" + e.d));
  for (const e of evs.filter((e) => (e.tipo == "compra" || e.tipo == "refeicao") && e.t > t0).sort(porT)) {
    if (e.tipo == "refeicao" && fora.has(e.perfil + "|" + e.d)) continue; /* comeu fora de casa: não baixa o estoque */
    if (e.tipo == "compra") {
      const old = Y.bought;
      for (const [n] of need(Y)) Y.db[n] = Y.db[n] ?? old;
      for (const x of houseL(Y)) Y.hb[x[0]] = Y.hb[x[0]] ?? old;
      for (const it of e.v.itens || []) {
        if (String(it.k || "")[0] == "h") Y.hb[it.nome] = e.d;
        else {
          Y.stock[it.nome] = (Y.stock[it.nome] || 0) + (it.qtd || 0);
          Y.db[it.nome] = e.d;
          if (it.o) Y.hb[it.o] = e.d;
        }
      }
      Y.bought = e.d;
    } else
      for (const [n, g] of e.v.itens || []) {
        if (!Y.stock[n]) continue;
        const r = price(Y, n).r,
          q = Math.min(Y.stock[n], Math.round(g / (r > 0 ? r : 1)));
        Y.stock[n] -= q;
        if (Y.stock[n] < 0.01) delete Y.stock[n];
      }
  }
  return { stock: Y.stock, hb: Y.hb, db: Y.db, bought: Y.bought };
}
function buildX(snap, eventos, perfil, date) {
  const evs = ativos(eventos),
    d = date || hoje(),
    prices = JSON.parse(JSON.stringify(snap.prices)),
    house = JSON.parse(JSON.stringify(snap.house));
  aplicaPrecos(prices, house, evs, snap.t);
  const menus = [0, 1].map((i) => menuDia(snap, evs, i, d, true)),
    pi = perfil === 0 || perfil === 1 ? perfil : 0;
  const X = {
    perfil: pi,
    names: snap.names,
    prices,
    house,
    metas: snap.metas[pi],
    prof: snap["prof" + pi],
    log: logPeso(snap, evs, pi),
    menu: menuDia(snap, evs, pi, d),
    menus,
    freq: snap.freq || [1, 0.5],
    orc: snap.orc,
    days: snap.days || 7,
    alvos: snap.alvos || {},
    stock: {},
    hb: {},
    db: {},
    bought: null,
    snap,
  };
  Object.assign(X, estoque(X, snap, evs));
  return X;
}
/* contexto de outro perfil (mesmos preços/casa/orçamento) */
const outroX = (X, perfil) => ({
  ...X,
  perfil,
  metas: X.snap.metas[perfil],
  prof: X.snap["prof" + perfil],
  log: logPeso(X.snap, [], perfil),
  menu: X.menus[perfil],
});
function saldoMeta(X, evs, k) {
  const t0 = X.snap.t || "",
    pv = n0(X.orc.meta[k]?.[0]);
  return (
    pv +
    ativos(evs)
      .filter((e) => e.tipo == "aporte" && e.v.meta == k && e.t > t0)
      .reduce((s, e) => s + n0(e.v.valor), 0)
  );
}
/* ---------- dia: itens comidos, totais e nutrientes ---------- */
function itensComidos(evs, perfil, d) {
  const L = ativos(evs).filter((e) => e.tipo == "refeicao" && e.perfil == perfil && e.d == d);
  return {
    L,
    itens: L.flatMap((e) => e.v.itens.map((x) => [x[0], x[1], e.v.refeicao])),
    refs: new Set(L.filter((e) => !e.v.parcial).map((e) => e.v.refeicao)),
  };
}
function totaisNutr(X, itens) {
  const w = weight(X),
    o = {};
  for (const m of X.metas) {
    const g = metaGoal(X, m, w);
    let t = 0,
      part = false;
    for (const [n, gr] of itens) {
      const v = val(n, gr, m[0]);
      if (v == null) part = true;
      else t += v;
    }
    o[m[0]] = { t, goal: g, part };
  }
  return o;
}
function diasRegistrados(evs, perfil) {
  return [
    ...new Set(
      ativos(evs)
        .filter((e) => e.tipo == "refeicao" && e.perfil == perfil)
        .map((e) => e.d),
    ),
  ].sort();
}
/* ---------- SUBSTITUIDOR ---------- */
const GRUPOS_PROT = ["Carne", "Peixe", "Ovo", "Laticínio", "Leguminosa"];
const critPadrao = (n) => (GRUPOS_PROT.includes(FOOD[n]?.g) ? "Proteina" : "Kcal");
function perfilNut(X, n, g) {
  const w = weight(X),
    o = {};
  for (const m of X.metas) {
    const k = m[0];
    if (k == "Kcal" || k == "Fibra") continue;
    const goal = metaGoal(X, m, w);
    if (!goal) continue;
    const v = val(n, g, k);
    o[k] = { v, goal, pc: v == null ? null : v / goal, nome: m[1] };
  }
  return o;
}
/* gramas do substituto para igualar o critério; null se não der */
function gramasEquiv(gO, vO100, vC100, cap) {
  if (!vO100 || !vC100) return null;
  const g = (gO * vO100) / vC100;
  if (!isFinite(g) || g < gO * 0.2 || g > gO * 3 || g > cap) return null;
  return g;
}
function substitutos(X, orig, crit, opt) {
  const o = { mesmo: 1, preco: 0, semComido: 0, comidos: [], modo: "nutriente", mostrarTodos: 0, ...opt },
    [n0_, g0] = orig,
    F0 = FOOD[n0_];
  if (!F0) return { lista: [], ocultos: 0, erro: "Alimento fora da base." };
  const vO = F0.v[NI(crit)];
  if (!vO)
    return { lista: [], ocultos: 0, erro: "O alimento original não tem esse dado: escolha outro critério." };
  const cap = Math.max(porc(n0_) * 3, g0),
    PO = perfilNut(X, n0_, g0),
    kO = val(n0_, g0, "Kcal"),
    pO = val(n0_, g0, "Proteina"),
    cO = cost(X, n0_, g0);
  const chaves = Object.entries(PO)
    .filter(([, x]) => x.pc != null && x.pc >= 0.05)
    .sort((a, b) => b[1].pc - a[1].pc)
    .slice(0, 10)
    .map((x) => x[0]);
  let lista = [],
    ocultos = 0;
  for (const [n, grp, , v] of SEED.foods) {
    if (n == n0_) continue;
    if (o.mesmo && grp != F0.g) continue;
    if (o.semComido && o.comidos.includes(n)) continue;
    const g = gramasEquiv(g0, vO, v[NI(crit)], cap);
    if (g == null) continue;
    const c = cost(X, n, g);
    if (o.preco && c == null) continue;
    if (o.modo == "preco" && c == null) continue;
    const PC = perfilNut(X, n, g),
      kC = val(n, g, "Kcal"),
      pC = val(n, g, "Proteina"),
      dn = [],
      av = [];
    let perda = 0,
      desc = 0;
    for (const k of chaves) {
      const a = PO[k],
        b = PC[k];
      if (!b || b.v == null) {
        desc++;
        dn.push({ k, nome: a.nome, dpp: null });
        continue;
      }
      const dpp = (b.pc - a.pc) * 100;
      dn.push({ k, nome: a.nome, dpp });
      if (dpp < 0) perda += dpp;
      if (a.pc >= 0.1 && b.v <= a.v * 0.7) av.push({ k, nome: a.nome, perda: (a.v - b.v) / a.v });
    }
    av.sort((x, y) => y.perda - x.perda);
    const eco = cO != null && c != null ? cO - c : null;
    const it = {
      n,
      g,
      grp,
      kcal: kC,
      prot: pC,
      c,
      dKcal: kC != null && kO != null ? kC - kO : null,
      dProt: pC != null && pO != null ? pC - pO : null,
      dC: cO != null && c != null ? c - cO : null,
      dn,
      perda,
      desc,
      avisos: av,
      eco,
      ecoDia: eco,
      ecoMes: eco != null ? eco * 30 : null,
    };
    lista.push(it);
  }
  if (o.modo == "preco") {
    const t = lista.length;
    if (!o.mostrarTodos) lista = lista.filter((x) => !x.avisos.length);
    ocultos = t - lista.length;
    lista.sort((a, b) => a.c - b.c || a.perda - b.perda);
  } else
    lista.sort(
      (a, b) => b.perda - a.perda || a.desc - b.desc || Math.abs(a.dKcal ?? 1e9) - Math.abs(b.dKcal ?? 1e9),
    );
  return { lista, ocultos, original: { n: n0_, g: g0, kcal: kO, prot: pO, c: cO }, crit };
}
/* "Combinar": após trocar por proteína, fecha calorias com 1 ajuste da base (azeite / corte de cereal ou óleo do cardápio) */
function combinar(X, orig, cand, refeicao) {
  if (cand.dKcal == null || Math.abs(cand.dKcal) < 40) return null;
  if (cand.dKcal < 0) {
    const k = FOOD["Azeite de oliva"].v[NI("Kcal")] / 100,
      g = Math.max(5, Math.round(-cand.dKcal / k / 5) * 5);
    return {
      tipo: "add",
      nome: "Azeite de oliva",
      g,
      texto: `+${g} g de azeite fecha as calorias (≈ ${f(g * k)} kcal)`,
    };
  }
  const it = (X.menu || []).find(
    (x) => x[2] == refeicao && ["Cereal", "Tubérculo", "Óleo"].includes(FOOD[x[0]]?.g),
  );
  if (!it)
    return {
      tipo: "info",
      texto: `Sobram ≈ ${f(cand.dKcal)} kcal: reduza um pouco o cereal ou o óleo desta refeição`,
    };
  const k = FOOD[it[0]].v[NI("Kcal")] / 100,
    g = Math.min(it[1], Math.max(5, Math.round(cand.dKcal / k / 5) * 5));
  return {
    tipo: "cut",
    nome: it[0],
    g,
    texto: `−${g} g de ${it[0].toLowerCase()} fecha as calorias (≈ ${f(g * k)} kcal)`,
  };
}
/* "O que falta hoje?": alimentos que mais fecham os nutrientes em falta (como gaps() do original) */
function faltas(X, itens) {
  const C = cover(X, itens);
  return C.out
    .filter((x) => x.pc < 1 && x.nome != "Sódio" && x.nome != "Cloreto")
    .sort((a, b) => a.pc - b.pc)
    .map((x) => ({
      ...x,
      top: SEED.foods
        .map(([n]) => [n, val(n, porc(n), x.k) || 0])
        .filter((a) => a[1] > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([n, v]) => ({
          n,
          g: porc(n),
          pct: (v / x.goal) * 100,
          kcal: val(n, porc(n), "Kcal"),
          c: cost(X, n, porc(n)),
        })),
    }));
}
/* nutrientes em falta no cardápio de 1 dia: o que tem × o ideal (sem Kcal, Sódio e Cloreto). sd = nenhum alimento do cardápio tem esse dado na base (não dá para saber se falta) */
function lacunas(X, menu) {
  const w = weight(X),
    out = [];
  for (const m of X.metas) {
    const [k, nome, , un] = m;
    if (k == "Kcal" || k == "Sodio" || k == "Cloreto") continue;
    const goal = metaGoal(X, m, w);
    if (!goal) continue;
    let t = 0,
      part = false;
    for (const [n, g] of menu) {
      const v = val(n, g, k);
      if (v == null) part = true;
      else t += v;
    }
    if (t < goal) out.push({ k, nome, un, t, goal, falta: goal - t, pc: t / goal, part, sd: part && t == 0 });
  }
  return out.sort((a, b) => a.pc - b.pc);
}
/* alimentos (porção padrão) que preenchem as faltas. k = um nutriente ou null (todas as faltas juntas).
   modo: barato (menor preço da porção) | custo (menor R$ para cobrir a falta) | qtd (maior quantidade) | kcal (mais por caloria) */
function sugestoes(X, menu, gaps, k, modo) {
  const sel = k ? gaps.filter((x) => x.k == k) : gaps,
    no = new Set(menu.map((x) => x[0]));
  if (!sel.length) return { lista: [], semPreco: 0 };
  const precoModo = modo == "barato" || modo == "custo";
  let lista = [],
    semPreco = 0;
  for (const [n, grp] of SEED.foods) {
    const g = porc(n),
      ct = val(n, g, "Kcal"),
      c = cost(X, n, g),
      cs = [];
    let fr = 0;
    for (const x of sel) {
      const v = val(n, g, x.k) || 0;
      if (!v) continue;
      cs.push({ k: x.k, nome: x.nome, un: x.un, v, pi: (v / x.goal) * 100, pf: (v / x.falta) * 100 });
      fr += k ? v / x.falta : Math.min(1, v / x.falta) / sel.length;
    }
    if (!cs.length) continue;
    if (k ? cs[0].v / sel[0].goal < 0.03 : fr < 0.03) continue;
    if (precoModo && c == null) {
      semPreco++;
      continue;
    }
    cs.sort((a, b) => b.pf - a.pf);
    const kk = Math.max(ct || 0, 1),
      gFill = k ? (g * sel[0].falta) / cs[0].v : null;
    lista.push({
      n,
      grp,
      g,
      kcal: ct,
      c,
      fr,
      ben: fr * 100,
      cs,
      nj: cs.filter((x) => x.pf >= 10).length,
      cFill: c != null && fr > 0 ? c / fr : null,
      kb: (fr * 100 * 100) / kk,
      gFill: gFill != null && gFill <= g * 4 ? gFill : null,
      cG: gFill != null && gFill <= g * 4 && c != null ? (c * gFill) / g : null,
      ja: no.has(n),
    });
  }
  const O = {
    barato: (a, b) => a.c - b.c || b.fr - a.fr,
    custo: (a, b) => a.cFill - b.cFill || b.fr - a.fr,
    qtd: (a, b) => b.fr - a.fr,
    kcal: (a, b) => b.kb - a.kb,
  };
  lista.sort(O[modo] || O.custo);
  return { lista, semPreco };
}
/* ---------- incentivos ---------- */
function resumoDia(X, evs, perfil, d) {
  const it = itensComidos(evs, perfil, d),
    menu = menuDia(X.snap, evs, perfil, d),
    menuMeals = new Set(menu.map((x) => x[2])),
    prot = sum(X, it.itens).prot,
    meta = goals(X, d).prot,
    todas = [...menuMeals].every((m) => it.refs.has(m)) && menuMeals.size > 0;
  return { d, refs: it.refs, algo: it.itens.length > 0, prot, meta, ok: todas && prot >= 0.9 * meta, todas };
}
/* sequência: dias OK seguidos; 1 dia de folga por semana (seg–dom) não quebra */
function sequencia(X, evs, perfil, ate) {
  ate = ate || hoje();
  let n = 0,
    folgas = {},
    d = ate,
    melhor = 0,
    corr = 0;
  const ini = diasRegistrados(evs, perfil)[0];
  if (!ini) return { atual: 0, melhor: 0, folga: false };
  const ok = (x) => resumoDia(X, evs, perfil, x).ok;
  let primeiro = true,
    atual = null;
  while (d >= ini) {
    const s = ok(d);
    if (s) {
      corr++;
      n++;
    } else if (primeiro && d == ate) {
      /* hoje ainda em andamento não quebra */
    } else {
      const w = segunda(d);
      if (!folgas[w]) {
        folgas[w] = 1;
      } else {
        if (atual === null) atual = n;
        corr = 0;
        n = n;
        break;
      }
    }
    primeiro = false;
    d = addD(d, -1);
  }
  if (atual === null) atual = n;
  /* melhor sequência histórica (mesma regra, percorrendo do início) */
  let c = 0,
    fo = {};
  for (let x = ini; x <= ate; x = addD(x, 1)) {
    if (ok(x)) {
      c++;
      melhor = Math.max(melhor, c);
    } else if (x == ate) {
    } else {
      const w = segunda(x);
      if (!fo[w]) fo[w] = 1;
      else c = 0;
    }
  }
  return { atual, melhor: Math.max(melhor, atual), folga: !!folgas[segunda(ate)] };
}
function limiteLazer(X) {
  const r = orc(X);
  return { D: r.ld + r.merD, T: r.lt + r.merT, J: r.ldt };
}
function lazerMes(X, evs, mes) {
  const L = limiteLazer(X),
    g = { D: 0, T: 0, J: 0 };
  for (const e of ativos(evs))
    if (e.tipo == "gasto" && mesDe(e.d) == mes) g[e.v.quem] = (g[e.v.quem] || 0) + n0(e.v.valor);
  return { D: { lim: L.D, gasto: g.D }, T: { lim: L.T, gasto: g.T }, J: { lim: L.J, gasto: g.J } };
}
function conquistas(X, evs, perfil) {
  const A = ativos(evs),
    mine = A.filter((e) => e.perfil == perfil || e.perfil == "casal"),
    B = [],
    add = (id, t, d, ok) => B.push({ id, t, d, ok: !!ok }),
    sq = sequencia(X, evs, perfil);
  const dias = diasRegistrados(evs, perfil),
    sem = {};
  for (const d of dias) {
    const w = segunda(d);
    (sem[w] = sem[w] || new Set()).add(d);
  }
  add(
    "sem1",
    "1ª semana completa",
    "Registrou algo em todos os dias de uma semana (seg–dom)",
    Object.values(sem).some((s) => s.size >= 7),
  );
  add("seq7", "7 dias seguidos", "Sequência de 7 dias com refeições e proteína em dia", sq.melhor >= 7);
  add("seq30", "30 dias seguidos", "Um mês inteiro de constância", sq.melhor >= 30);
  add(
    "peso4",
    "4 semanas de peso",
    "Peso registrado em 4 semanas",
    new Set(mine.filter((e) => e.tipo == "peso" && e.perfil == perfil).map((e) => e.v.semana)).size >= 4,
  );
  add(
    "eco5",
    "1ª troca que economiza",
    "Uma troca que economiza ≥ R$ 5 por mês",
    mine.some((e) => e.tipo == "subst" && e.perfil == perfil && (e.v.economia || 0) * 30 >= 5),
  );
  const bud = (mercado(X).total * (X.days || 7)) / 30;
  add(
    "comp",
    "1ª compra no orçamento",
    "Compra fechada dentro do orçamento de mercado do período",
    A.some((e) => e.tipo == "compra" && e.v.total <= bud && e.v.total > 0),
  );
  for (const [k, nm] of MET)
    add(
      "ap_" + k,
      "1º aporte · " + nm,
      "Primeiro dinheiro guardado nesta meta",
      A.some((e) => e.tipo == "aporte" && e.v.meta == k),
    );
  const ms = [...new Set(A.filter((e) => e.tipo == "gasto").map((e) => mesDe(e.d)))],
    mh = mesDe(hoje()),
    q = (quem) => (quem == 0 ? "D" : "T");
  add(
    "lazer",
    "Lazer abaixo do limite",
    "Um mês com o seu lazer dentro do limite",
    ms.some((m) => {
      if (m == mh && hoje().slice(8) < "25") return false;
      const z = lazerMes(X, evs, m)[q(perfil)];
      return z.gasto > 0 && z.gasto <= z.lim;
    }),
  );
  return { lista: B, seq: sq };
}
function mensagemDomingo(X, evs, perfil, ate) {
  const ini = segunda(ate || hoje()),
    dias = [0, 1, 2, 3, 4, 5, 6].map((i) => addD(ini, i)).filter((d) => d <= hoje()),
    R_ = dias.map((d) => resumoDia(X, evs, perfil, d)),
    reg = R_.filter((x) => x.algo).length,
    prot = R_.filter((x) => x.prot >= 0.9 * x.meta && x.algo).length,
    eco = ativos(evs)
      .filter((e) => e.tipo == "subst" && e.perfil == perfil && e.d >= ini)
      .reduce((s, e) => s + (e.v.economia || 0) * 30, 0),
    ap = ativos(evs)
      .filter((e) => e.tipo == "aporte" && e.d >= ini)
      .reduce((s, e) => s + n0(e.v.valor), 0),
    L = [];
  L.push(
    reg
      ? `Você registrou ${reg} de ${dias.length} dias — cada registro conta.`
      : "Semana tranquila: amanhã é um novo cartão.",
  );
  L.push(
    prot
      ? `A proteína chegou perto da meta em ${prot} ${prot > 1 ? "dias" : "dia"}.`
      : "Pequenos passos: uma refeição marcada já é um bom começo.",
  );
  L.push(
    ap > 0
      ? `Você guardou ${R0(ap)} esta semana.`
      : eco > 0
        ? `Suas trocas podem render ${R0(eco)} por mês.`
        : "Bom descanso: o resto da semana começa do zero.",
  );
  return L;
}
/* ---------- importação de backup do painel original → snapshot ---------- */
function snapDeBackup(o) {
  const p2 = o.p2 || {},
    s = {
      formato: "painel-config",
      names: [o.name || "Diego", p2.name || "Tamires"],
      menu0: o.menu,
      menu1: p2.menu || [],
      prices: o.prices,
      house: o.house,
      metas: [o.metas, p2.metas || o.metas],
      prof0: o.prof,
      prof1: p2.prof || o.prof,
      orc: o.orc,
      alvos: o.alvos || {},
      freq: [o.freq ?? 1, p2.freq ?? 0.5],
      days: o.days || 7,
      log: [o.log || [], p2.log || []],
      est: { stock: o.stock || {}, hb: o.hb || {}, bought: o.bought || null, db: o.db || {}, t: agoraISO() },
      t: agoraISO(),
      ver: 1,
    };
  return s;
}
function validaSnap(s) {
  return (
    s &&
    Array.isArray(s.menu0) &&
    Array.isArray(s.menu1) &&
    s.prices &&
    Array.isArray(s.house) &&
    Array.isArray(s.metas) &&
    s.prof0 &&
    s.prof1 &&
    s.orc &&
    Array.isArray(s.orc.ent)
  );
}
/* histórico de peso do backup vira eventos de peso (ids estáveis → idempotente) */
function eventosDePeso(snap, base) {
  const out = [];
  for (const pi of [0, 1]) {
    const L = (snap.log || [])[pi] || [],
      mx = Math.max(0, ...L.map((x) => x.w));
    for (const x of L) {
      if (!(x.p || x.cm)) continue;
      const d = addD(base || hoje(), -(mx - x.w) * 7);
      out.push({
        id: "bkp-p" + pi + "-w" + x.w,
        t: d + "T08:00:00-03:00",
        d,
        perfil: pi,
        tipo: "peso",
        v: { semana: x.w, kg: x.p || null, cintura: x.cm || null },
      });
    }
  }
  return out;
}
/* revisão semanal (7 dias até 'fim') cruzando dieta e dinheiro. XI(perfil) devolve o X daquele perfil; quem = chaves de lazer ('D','T','J') */
function revisaoSemana(XI, evs, fim, perfis, quem) {
  const ini = addD(fim, -6),
    dias = [0, 1, 2, 3, 4, 5, 6].map((i) => addD(ini, i)),
    A = ativos(evs),
    X0 = XI(perfis[0] ?? 0),
    noP = (e) => e.d >= ini && e.d <= fim,
    soma = (t, g) =>
      A.filter((e) => e.tipo == t && noP(e) && (!g || g(e))).reduce(
        (s, e) => s + n0(t == "compra" ? e.v.total : e.v.valor),
        0,
      );
  const dieta = perfis.map((p) => {
    const X = XI(p),
      R_ = dias.map((d) => resumoDia(X, evs, p, d));
    return {
      perfil: p,
      reg: R_.filter((x) => x.algo).length,
      prot: R_.filter((x) => x.algo && x.prot >= 0.9 * x.meta).length,
    };
  });
  const nC = A.filter((e) => e.tipo == "compra" && noP(e)).length,
    mer = { gasto: soma("compra"), orc: (mercado(X0).total * 7) / 30, n: nC },
    L = limiteLazer(X0),
    laz = {
      gasto: soma("gasto", (e) => quem.includes(e.v.quem)),
      lim: (quem.reduce((s, k) => s + n0(L[k]), 0) * 7) / 30,
    },
    ap = soma("aporte");
  const regT = dieta.reduce((s, x) => s + x.reg, 0),
    prT = dieta.reduce((s, x) => s + x.prot, 0),
    dOk = regT > 0 && prT / (7 * dieta.length) >= 0.5,
    mTem = mer.n > 0 && mer.orc > 0,
    mOk = mTem && mer.gasto <= mer.orc * 1.05;
  let t;
  if (!regT && !mTem)
    t = "Ainda há pouco registrado nesta semana. Conforme os dias entram, o resumo aparece aqui.";
  else if (dOk && mOk) t = "Semana redonda: a proteína ficou perto da meta e o mercado coube no orçamento.";
  else if (dOk && mTem)
    t = `A alimentação foi bem, mas o mercado passou ${R0(mer.gasto - mer.orc)} do previsto para a semana.`;
  else if (dOk) t = "A alimentação foi bem na semana. Ainda não houve compra registrada.";
  else if (mOk)
    t = "O mercado coube no orçamento; faltou marcar as refeições ou chegar na proteína em mais dias.";
  else if (mTem)
    t = `Semana puxada: poucos dias perto da meta de proteína e o mercado passou ${R0(mer.gasto - mer.orc)} do previsto. Uma compra enxuta e marcar as refeições ajudam.`;
  else t = "Poucos dias perto da meta de proteína. Marcar as refeições no dia deixa o resumo mais fiel.";
  if (ap > 0) t += ` Vocês guardaram ${R0(ap)}.`;
  return { ini, fim, dieta, mercado: mer, lazer: laz, aporte: ap, texto: t };
}
const CORE_API = {
  revisaoSemana,
  FOOD,
  SEED,
  NI,
  PER,
  MEALS,
  GR,
  PORC,
  FIXL,
  MET,
  esc,
  num,
  f,
  R,
  R0,
  hoje,
  agoraISO,
  addD,
  br,
  dow,
  segunda,
  mesDe,
  diasEntre,
  weight,
  pace,
  goals,
  price,
  cost,
  val,
  sum,
  metaGoal,
  cover,
  casaMenu,
  need,
  due,
  houseL,
  today_list,
  hw,
  mercado,
  orc,
  proj,
  mesesAte,
  ev,
  newId,
  ativos,
  mescla,
  menuDia,
  logPeso,
  aplicaPrecos,
  estoque,
  buildX,
  outroX,
  saldoMeta,
  itensComidos,
  totaisNutr,
  diasRegistrados,
  critPadrao,
  perfilNut,
  gramasEquiv,
  substitutos,
  combinar,
  faltas,
  lacunas,
  sugestoes,
  resumoDia,
  sequencia,
  limiteLazer,
  lazerMes,
  conquistas,
  mensagemDomingo,
  snapDeBackup,
  validaSnap,
  eventosDePeso,
  porc,
  secao,
  SEC,
  lerValor,
};
if (typeof module !== "undefined") module.exports = CORE_API;
