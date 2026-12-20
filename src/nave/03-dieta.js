/* ---------- DIETA ---------- */
function dietaDe(i) {
  const X = XI(i),
    { ini, fim } = J(),
    dd = dadosDieta(i),
    nome = nomeP(i);
  if (!dd.length) return card("Dieta · " + esc(nome), vazio("registros de dieta"));
  const serie = (fn, nm) => ({
      nome: nm,
      cor: P == "c" && i == 1 ? "var(--k3)" : "var(--k1)",
      pts: dd.map((x) => [dn(x.d), fn(x)]),
    }),
    metaS = (fn) => ({ nome: "meta", cor: "var(--go)", pts: dd.map((x) => [dn(x.d), fn(x)]) });
  const mapa = {};
  dd.forEach((x) => (mapa[x.d] = x.s.prot / x.G.prot));
  const grp = {};
  for (const m of X.metas) {
    if (["Kcal", "Fibra"].includes(m[0])) continue;
    (grp[m[2]] = grp[m[2]] || []).push(m);
  }
  const cobMed = (k) => {
    const v = dd.filter((x) => x.nut[k]?.goal).map((x) => Math.min(1, x.nut[k].t / x.nut[k].goal));
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const gb = Object.entries(grp).map(([g, L]) => {
    const v = L.map((m) => cobMed(m[0])).filter((x) => x != null);
    return { l: g, v: v.length ? (v.reduce((a, b) => a + b, 0) / v.length) * 100 : 0, L };
  });
  const meta = X.metas.find((m) => m[0] == NUTSRC) || X.metas[0],
    src = {};
  for (const x of dd)
    for (const [n, g] of x.c.itens) {
      const v = val(n, g, NUTSRC);
      if (v != null) {
        const k = FOOD[n]?.g || "?";
        src[k] = (src[k] || 0) + v;
      }
    }
  const srcL = Object.entries(src)
    .sort((a, b) => b[1] - a[1])
    .map(([l, v]) => ({ l, v: v / dd.length }));
  const lg = X.log.filter((x) => x.p),
    pc = pace(X),
    pl = lg.length ? [[X.log[0]?.w ?? 0, X.prof.inicial], ...lg.map((x) => [x.w, x.p])] : [],
    cint = X.log.filter((x) => x.cm);
  const sub = ativos(NS.eventos).filter(
    (e) => e.tipo == "subst" && e.perfil == i && e.v.motivo != "ajuste" && e.d >= ini && e.d <= fim,
  );
  const ecoAc = sub.reduce(
    (s, e) => s + (e.v.economia || 0) * (e.v.escopo == "padrao" ? diasEntre(e.d, fim) + 1 : 1),
    0,
  );
  const adjTxt =
    pc.adj == null
      ? pc.n
        ? "Registre ao menos 3 semanas para ver o ajuste sugerido."
        : "Sem pesagens ainda."
      : pc.adj == 0
        ? "Ritmo dentro do plano: mantenha as calorias."
        : `Ajuste sugerido: ${pc.adj > 0 ? "+" : ""}${pc.adj} kcal por dia.`;
  return `${P == "c" ? `<h1>${esc(nome)}</h1>` : ""}<div class="grade">${card("Calorias por dia", linhas("Calorias por dia", [serie((x) => x.s.kcal, "comido")], { meta: [metaS((x) => x.G.day)], fmt: (v) => f(v) }))}${card("Proteína por dia (g)", linhas("Proteína por dia", [serie((x) => x.s.prot, "comido")], { meta: [metaS((x) => x.G.prot)], fmt: (v) => f(v) }))}
${card("Calendário de proteína", calor("Proteína em relação à meta", mapa, ini, fim) + "<small>Quanto mais forte a cor, mais perto da meta de proteína do dia.</small>")}
${card(
  "Cobertura de nutrientes",
  barras(
    "Cobertura média por grupo",
    gb.map((x) => ({ l: x.l, v: x.v })),
    { max: 100, fmt: (v) => f(v) + "%" },
  ) +
    gb
      .map(
        (g) =>
          `<details><summary>${esc(g.l)}</summary>${g.L.map((m) => {
            const c = cobMed(m[0]);
            return c == null
              ? ""
              : `<div class="r"><span>${esc(m[1])}</span><b>${f(c * 100)}%</b></div><div class="bar"><i style="width:${c * 100}%"></i></div>`;
          }).join("")}</details>`,
      )
      .join(""),
)}
${card(
  "De onde vêm os nutrientes (média por dia)",
  `<label>Nutriente<select data-c="nsrc">${X.metas.map((m) => `<option value="${esc(m[0])}" ${m[0] == NUTSRC ? "selected" : ""}>${esc(m[1])}</option>`).join("")}</select></label>${barras(
    "Origem de " + meta[1],
    srcL.map((x) => ({ l: x.l, v: x.v })),
    { fmt: (v) => f(v, v < 10 ? 1 : 0) + " " + meta[3] },
  )}`,
)}
${card("Peso e cintura vs. plano", linhas("Peso (kg)", [{ nome: "peso", cor: "var(--k1)", pts: pl.map((p) => [p[0], p[1]]) }], { meta: [{ nome: "plano", cor: "var(--go)", pts: pl.map((p) => [p[0], X.prof.inicial - X.prof.perda * p[0]]) }], fmt: (v) => f(v, 1), xfmt: (x) => "sem " + x }) + (cint.length ? linhas("Cintura (cm)", [{ nome: "cintura", cor: "var(--k3)", pts: cint.map((x) => [x.w, x.cm]) }], { fmt: (v) => f(v, 1), xfmt: (x) => "sem " + x }) : "") + `<small>Eixo: semana do plano. ${esc(adjTxt)}${pc.stall ? " Três pesagens sem queda: um platô é normal, vale rever o ajuste." : ""}</small>`)}
${card(
  "Trocas e economia",
  `<div class="r"><span>Economia acumulada no período</span><b class="pos">${R(ecoAc)}</b></div><small>Troca só de hoje conta 1 dia; troca no cardápio padrão conta os dias desde que foi feita.</small>${
    sub
      .slice(-8)
      .reverse()
      .map(
        (e) =>
          `<div class="r"><span>${esc(e.v.de[0].split(",")[0])} → ${esc(e.v.para[0].split(",")[0])}<br><small>${br(e.d)} · ${e.v.escopo}${e.v.motivo == "preco" ? " · por preço" : ""}</small></span><b class="${e.v.economia >= 0 ? "pos" : "negc"}">${e.v.economia ? R0(e.v.economia * 30) + "/mês" : "—"}</b></div>`,
      )
      .join("") || "<p><small>Nenhuma troca no período.</small></p>"
  }`,
)}</div>`;
}
function dietaPrev(i) {
  const X = XI(i),
    G = goals(X),
    m = X.menus[i],
    t = sum(X, m),
    C = cover(X, m),
    nome = nomeP(i),
    P_ = X.prof,
    grp = {};
  for (const x of C.out)
    (grp[X.metas.find((y) => y[0] == x.k)[2]] = grp[X.metas.find((y) => y[0] == x.k)[2]] || []).push(x);
  const gb = Object.entries(grp).map(([g, L]) => ({
      l: g,
      v: (L.reduce((a, x) => a + Math.min(1, x.pc), 0) / L.length) * 100,
      L,
    })),
    refs = MEALS.filter((k) => m.some((x) => x[2] == k)).map((k) => {
      const q = sum(
        X,
        m.filter((x) => x[2] == k),
      );
      return { l: k, v: q.kcal, p: q.prot, c: q.c };
    });
  const mag = P_.inicial * (1 - P_.gordura / 100),
    alvoP = mag / (1 - P_.alvo / 100),
    sem = P_.perda > 0 ? Math.ceil((P_.inicial - alvoP) / P_.perda) : null,
    N = Math.max(4, Math.min(sem || 16, 40)),
    pts = Array.from({ length: N + 1 }, (_, w) => [w, Math.max(alvoP, P_.inicial - P_.perda * w)]);
  const src = {};
  for (const [n, g] of m) {
    const v = val(n, g, NUTSRC);
    if (v != null) {
      const k = FOOD[n]?.g || "?";
      src[k] = (src[k] || 0) + v;
    }
  }
  const meta = X.metas.find((y) => y[0] == NUTSRC) || X.metas[0];
  return `${P == "c" ? `<h1>${esc(nome)}</h1>` : ""}<div class="grade">${card("Metas e cardápio padrão", `<div class="r"><span>Meta de calorias</span><b>${f(G.day)} kcal</b></div><div class="r"><span>Cardápio</span><b>${f(t.kcal)} kcal</b></div><div class="r"><span>Meta de proteína</span><b>${f(G.prot)} g</b></div><div class="r"><span>Cardápio</span><b>${f(t.prot, 1)} g</b></div><div class="r"><span>Custo</span><b>${R0(t.c)}/dia · ${R0(t.c * 30)}/mês</b></div>${t.sem ? `<small>${t.sem} item(ns) sem preço.</small>` : ""}`)}
${card(
  "Calorias por refeição",
  barras(
    "Calorias por refeição",
    refs.map((x) => ({ l: x.l, v: x.v })),
    { fmt: (v) => f(v) + " kcal" },
  ),
)}
${card(
  "Cobertura de nutrientes do cardápio",
  barras(
    "Cobertura por grupo",
    gb.map((x) => ({ l: x.l, v: x.v })),
    { max: 100, fmt: (v) => f(v) + "%" },
  ) +
    gb
      .map(
        (g) =>
          `<details><summary>${esc(g.l)}</summary>${g.L.map((x) => `<div class="r"><span>${esc(x.nome)}</span><b>${f(x.pc * 100)}%</b></div><div class="bar"><i style="width:${Math.min(100, x.pc * 100)}%"></i></div>`).join("")}</details>`,
      )
      .join(""),
)}
${card(
  "De onde vêm os nutrientes (cardápio)",
  `<label>Nutriente<select data-c="nsrc">${X.metas.map((y) => `<option value="${esc(y[0])}" ${y[0] == NUTSRC ? "selected" : ""}>${esc(y[1])}</option>`).join("")}</select></label>` +
    barras(
      "Origem",
      Object.entries(src)
        .sort((a, b) => b[1] - a[1])
        .map(([l, v]) => ({ l, v })),
      { fmt: (v) => f(v, v < 10 ? 1 : 0) + " " + meta[3] },
    ),
)}
${card("Peso previsto", linhas("Peso previsto (kg)", [{ nome: "plano", cor: "var(--k1)", pts }], { fmt: (v) => f(v, 1), xfmt: (x) => "sem " + x }) + `<small>Eixo: semana do plano. Alvo estimado ${f(alvoP, 1)} kg${sem ? `, em ~${sem} semanas` : ""}.</small>`)}</div>`;
}
const V_dieta = () =>
  MODO == "prev"
    ? ps().map(dietaPrev).join("")
    : J().dados
      ? ps().map(dietaDe).join("")
      : card("Dieta", vazio("Dieta"));
