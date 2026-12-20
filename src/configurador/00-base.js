/* ===== CONFIGURADOR (usa core.js + sync.js; gera o snapshot 'painel-config') ===== */
const KEY = "configurador-v1",
  AK = "configurador-aba",
  PK = "configurador-perfil",
  BK = "configurador-backup",
  $ = (s) => HQ(s),
  D = $("#d_conf");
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
const clone = (o) => JSON.parse(JSON.stringify(o));
const NAV = [
  ["cardapio", "Cardápio", '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.5 1.5-3.5 4.5-3.5 9H17"/>'],
  ["precos", "Preços", '<path d="M4 4h8l8 8-8 8-8-8Z"/><circle cx="8.5" cy="8.5" r="1.3"/>'],
  ["perfil", "Perfil", '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>'],
  [
    "orcamento",
    "Orçamento",
    '<path d="M4 7a2 2 0 0 1 2-2h11v3M4 7v10a2 2 0 0 0 2 2h14V8H6a2 2 0 0 1-2-1Z"/><path d="M16 13.5h.01"/>',
  ],
  [
    "ajustes",
    "Ajustes",
    '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
  ],
];
const PL = [
  ["merito", "Mérito (% da renda)"],
  ["reserva", "Reserva de emergência (% da renda)"],
  ["saude", "Saúde (% da renda)"],
  ["imprev", "Imprevistos (% do que sobra das obrigações)"],
  ["invest", "Parte da sobra que vai para investimentos (%)"],
  ["edu", "Educação (% do investimento)"],
  ["eduT", "Educação: parte da Tamires (%)"],
  ["obj", "Objetivos (% do investimento)"],
  ["viagem", "Viagem (% de Objetivos)"],
  ["casam", "Casamento (% de Objetivos)"],
  ["oport", "Oportunidades (% de Riqueza)"],
  ["apoio", "Apoio de objetivos (% de Riqueza)"],
  ["lazer", "Lazer do casal (% da sobra final)"],
];
const PFK = [
  ["peso", "Peso de referência (kg)"],
  ["inicial", "Peso inicial (kg)"],
  ["altura", "Altura (cm)"],
  ["idade", "Idade"],
  ["gordura", "% de gordura"],
  ["alvo", "% desejado"],
  ["perda", "Perda kg/semana"],
  ["fator", "Fator de atividade"],
  ["ajuste", "Ajuste de calorias (kcal)"],
];
const DIAS = "Seg Ter Qua Qui Sex Sáb Dom".split(" ");
let ST,
  stored = true,
  aba = lsGet(AK) || "cardapio",
  pf = +lsGet(PK) || 0,
  cur = {},
  pend = null,
  novo = true,
  OPEN = {};
const limpa = (o) =>
  Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => Number.isFinite(v) && v > 0));
/* completa campos que faltarem, para o snapshot sempre sair no formato do cfgObj */
function garante(s) {
  s.names = s.names || ["Diego", "Tamires"];
  s.freq = [s.freq?.[0] ?? 1, s.freq?.[1] ?? 0.5];
  s.days = s.days || 7;
  s.log = [s.log?.[0] || [], s.log?.[1] || []];
  s.alvos = limpa(s.alvos);
  const e = (s.est = s.est || {});
  e.stock = e.stock || {};
  e.hb = e.hb || {};
  e.db = e.db || {};
  e.bought = e.bought ?? null;
  const o = s.orc;
  o.ent = o.ent || [];
  o.ass = o.ass || [];
  o.div = o.div || [];
  o.fix = o.fix || {};
  o.p = o.p || {};
  o.meta = o.meta || {};
  o.juros = o.juros ?? 0;
  for (const [k] of MET) o.meta[k] = o.meta[k] || [0, 1];
  for (const i of [0, 1]) {
    const P = s["prof" + i];
    P.treino = P.treino || [];
    P.semana = P.semana || DIAS.map(() => ["Descanso", 0, 0]);
  }
  return s;
}
/* migração do painel antigo (localStorage "painel-*") */
function migra() {
  let S = null,
    alvos = null;
  for (const k of ["painel-nutri-v1", "painel-nutri-v1-backup"]) {
    try {
      const t = localStorage.getItem(k);
      if (t) {
        const o = JSON.parse(t);
        if (o && o.orc && Array.isArray(o.menu) && Array.isArray(o.house) && o.prices) {
          S = o;
          break;
        }
      }
    } catch (e) {}
  }
  if (!S) return null;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("painel-alvos-")) {
        alvos = JSON.parse(localStorage.getItem(k));
        break;
      }
    }
  } catch (e) {}
  try {
    const s = snapDeBackup({ ...S, alvos: alvos || S.alvos || DEFAULT_SNAP.alvos });
    s.alvos = limpa(s.alvos);
    return validaSnap(s) ? s : null;
  } catch (e) {
    return null;
  }
}
function carrega() {
  let o = null;
  try {
    const s = localStorage.getItem(KEY);
    if (s) o = JSON.parse(s);
  } catch (e) {
    stored = false;
  }
  if (!(o && validaSnap(o.snap))) {
    o = { ver: 1, snap: migra() || clone(DEFAULT_SNAP), tema: "auto" };
    try {
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {
      stored = false;
    }
  }
  ST = o;
  ST.tema = ST.tema || "auto";
  garante(ST.snap);
  if (!NAV.some((x) => x[0] == aba)) aba = "cardapio";
  if (pf != 0 && pf != 1) pf = 0;
}
const XX = () => buildX(ST.snap, [], pf, hoje()),
  SN = () => ST.snap,
  PR = () => ST.snap["prof" + pf],
  MN = () => ST.snap["menu" + pf];
/* snapshot que o cotidiano e a nave-mãe leem: mesmos campos do configurador antigo */
function cfgObj() {
  const s = ST.snap,
    t = agoraISO();
  return clone({
    formato: "painel-config",
    versao: 1,
    ver: 1,
    t,
    names: s.names,
    menu0: s.menu0,
    menu1: s.menu1,
    prices: s.prices,
    house: s.house,
    metas: s.metas,
    prof0: s.prof0,
    prof1: s.prof1,
    orc: s.orc,
    alvos: limpa(s.alvos),
    freq: s.freq,
    days: s.days,
    log: s.log,
    est: { stock: s.est.stock, hb: s.est.hb, bought: s.est.bought, db: s.est.db, t },
  });
}
function save(r = true) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ST));
  } catch (e) {
    stored = false;
  }
  SYNC.dirty();
  r ? render() : atualiza();
}
function festa(t) {
  document.querySelector(".festa")?.remove();
  const e = document.createElement("div");
  e.className = "festa";
  e.setAttribute("role", "status");
  e.innerHTML =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="m14 25 7 7 13-15"/></svg>' +
    esc(t);
  document.body.append(e);
  setTimeout(() => e.remove(), 2200);
}
function sheet(h) {
  D.innerHTML = h;
  if (!D.open) D.showModal();
}
const fecha = () => {
  if (D.open) D.close();
};
const aviso = (t) => sheet(`<p>${esc(t)}</p><button class="p" data-a="fecha">Ok</button>`);
const hero = (t, x = "") => `<header class="hero"><h1>${esc(t)}</h1>${x}</header>`;
const inp = (label, v, c, extra = "") =>
  `<label>${label}<input inputmode="decimal" value="${esc(v == null ? "" : String(v).replace(".", ","))}" data-c="${c}" ${extra}></label>`;
const det = (k, t, b) =>
  `<details class="c" data-k="${k}" ${OPEN[k] ? "open" : ""}><summary>${t}</summary>${b}</details>`;
const rowB = (a, i, l, s) =>
  `<button class="r" style="width:100%;text-align:left;margin-top:6px" data-a="${a}" data-i="${i}"><span>${l}</span><small>${s}</small></button>`;
/* partes que mudam enquanto se digita (sem refazer a tela) */
const LIVE = {
  perfil: () => {
    const X = XX(),
      G = goals(X),
      P = X.prof;
    return `<b class="big">${f(G.avg)} kcal</b><small>meta média por dia · proteína ${f(G.prot)} g · peso-alvo ${f((P.inicial * (1 - P.gordura / 100)) / (1 - P.alvo / 100), 1)} kg</small>`;
  },
  orc: () => {
    const r = orc(XX());
    return (
      (r.E > 0
        ? `<b class="big">${R0(r.l4)}</b><small>sobra por mês · renda de ${R0(r.E)}</small>`
        : "<small>Cadastre o que entra no mês.</small>") +
      (r.bad ? '<p class="al">Confira os percentuais: algum grupo passou de 100%.</p>' : "")
    );
  },
  meta: (d) => {
    const r = orc(XX()),
      o = SN().orc,
      [pv, an] = o.meta[d.k],
      rk = MET.find((x) => x[0] == d.k)[2];
    return `Aporte de ${R(r[rk])} por mês · em ${f(an)} ano(s): ${R(proj(pv, an, r[rk], o.juros))}`;
  },
};
const atualiza = () =>
  document.querySelectorAll("[data-live]").forEach((e) => {
    try {
      e.innerHTML = LIVE[e.dataset.live](e.dataset);
    } catch (x) {}
  });
