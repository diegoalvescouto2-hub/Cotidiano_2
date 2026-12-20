/* ---------- DINHEIRO ---------- */
function V_dinheiro() {
  const { fim } = J(),
    X = XI(0),
    r = orc(X),
    ev = EV(),
    mes = mesDe(fim),
    noMes = ev.filter((e) => mesDe(e.d) == mes);
  const rosc = [
    { l: "Gastos fixos", v: r.obr, cor: "var(--k1)" },
    { l: "Investimentos", v: r.inv, cor: "var(--k2)" },
    { l: "Lazer", v: r.l4, cor: "var(--k3)" },
    { l: "Mérito e segurança", v: r.merT + r.merD + r.res + r.sau, cor: "var(--k4)" },
    { l: "Imprevistos", v: r.imp, cor: "var(--k6)" },
  ];
  const casc = [
    { l: "Renda", v: r.E, cor: "var(--k1)" },
    { l: "Mérito e segurança", v: r.merT + r.merD + r.res + r.sau, cor: "var(--k4)" },
    { l: "Gastos fixos", v: r.obr, cor: "var(--k3)" },
    { l: "Imprevistos", v: r.imp, cor: "var(--k6)" },
    { l: "Investimentos", v: r.inv, cor: "var(--k2)" },
    { l: "Sobra: lazer", v: r.l4, cor: "var(--k4)", fim: 1 },
  ];
  const Lz = lazerMes(X, NS.eventos, mes),
    pg = (t) =>
      noMes.filter((e) => e.tipo == "pagou" && e.v.tipo == t).reduce((s, e) => s + n0(e.v.valor), 0),
    entr = noMes.filter((e) => e.tipo == "entrada").reduce((s, e) => s + n0(e.v.valor), 0);
  const pv = [
    { l: "Entradas", plan: r.E, real: entr },
    { l: nomeP(0) + " · lazer", plan: Lz.D.lim, real: Lz.D.gasto, over: 1 },
    { l: nomeP(1) + " · lazer", plan: Lz.T.lim, real: Lz.T.gasto, over: 1 },
    { l: "Lazer juntos", plan: Lz.J.lim, real: Lz.J.gasto, over: 1 },
    { l: "Assinaturas", plan: r.ass, real: pg("assinatura") },
    { l: "Dívidas", plan: r.div, real: pg("divida") },
    { l: "Fixos", plan: sumFix(r), real: pg("fixo") },
  ];
  const ap = MET.map(([k, nm, rk]) => ({
    l: nm,
    plan: r[rk],
    real: noMes.filter((e) => e.tipo == "aporte" && e.v.meta == k).reduce((s, e) => s + n0(e.v.valor), 0),
  }));
  const tem = ev.some((e) => ["gasto", "entrada", "aporte", "pagou"].includes(e.tipo));
  const compM = noMes.filter((e) => e.tipo == "compra").reduce((s, e) => s + n0(e.v.total), 0),
    pagT = pg("assinatura") + pg("divida") + pg("fixo"),
    lazT = Lz.D.gasto + Lz.T.gasto + Lz.J.gasto,
    apT = ap.reduce((s, x) => s + x.real, 0),
    sobra = entr - compM - pagT - lazT - apT;
  const rr = [
      { l: "Mercado", v: compM, cor: "var(--k1)" },
      { l: "Contas pagas", v: pagT, cor: "var(--k3)" },
      { l: "Lazer", v: lazT, cor: "var(--k4)" },
      { l: "Aportes", v: apT, cor: "var(--k2)" },
    ],
    cr = [
      { l: "Entradas", v: entr, cor: "var(--k1)" },
      { l: "Mercado", v: compM, cor: "var(--k3)" },
      { l: "Contas pagas", v: pagT, cor: "var(--k6)" },
      { l: "Lazer", v: lazT, cor: "var(--k4)" },
      { l: "Aportes", v: apT, cor: "var(--k2)" },
      { l: "Sobra", v: Math.max(0, sobra), cor: "var(--k4)", fim: 1 },
    ];
  if (MODO == "prev")
    return `<p><small>Previsto: a divisão da renda mensal configurada.</small></p><div class="grade">${card("Cascata da renda", cascata("Cascata da renda mensal", casc))}${card("Para onde vai a renda", rosca("Divisão da renda", rosc))}${card(
      "Aportes planejados por mês",
      barras(
        "Aportes planejados",
        ap.map((x) => ({ l: x.l, v: x.plan })),
        { fmt: R0 },
      ),
    )}${card("Contas do mês (plano)", pv.map((x) => `<div class="r"><span>${esc(x.l)}</span><b>${R0(x.plan)}</b></div>`).join(""))}</div>`;
  if (!tem) return card("Dinheiro (real)", vazio("lançamentos do cotidiano"));
  return `<div class="grade">${entr > 0 ? card("Cascata do mês (real)", cascata("Cascata real do mês", cr)) : ""}${card("Para onde foi o dinheiro (real)", rosca("Divisão real do mês", rr))}
${card("Planejado × realizado · " + mes.slice(5) + "/" + mes.slice(0, 4), tem ? dupla("Planejado × realizado do mês", pv) : vazio("realizado"))}
${card("Aportes realizados × planejados", tem ? dupla("Aportes do mês por meta", ap) : vazio("aportes"))}</div>`;
}
const sumFix = (r) => Object.keys(FIXL).reduce((s, k) => s + n0(r[k]), 0) + n0(r.ext);
