/* ---------- COMPRAS E CUSTO ---------- */
function histPrecos() {
  const h = {};
  const add = (n, d, p, un) => {
    (h[n] = h[n] || { un, pts: [] }).pts.push([d, p]);
  };
  for (const e of EV().sort(porT)) {
    if (e.tipo == "compra")
      for (const it of e.v.itens || [])
        if (it.valorPago > 0 && it.qtd > 0) {
          const kg = String(it.k || "")[0] != "h";
          add(
            it.nome,
            e.d,
            kg ? (it.valorPago / it.qtd) * 1000 : it.valorPago / it.qtd,
            kg ? "R$/kg" : "R$/un.",
          );
        } else if (e.tipo == "preco");
    if (e.tipo == "preco" && e.v.preco > 0 && e.v.embalagemG > 0)
      add(e.v.alimento, e.d, (e.v.preco / e.v.embalagemG) * 1000, "R$/kg");
  }
  return h;
}
function V_compras_prev() {
  const X = XI(ps()[0]),
    m = mercado(X),
    L = [];
  for (const [n, g] of need(X)) {
    const p = price(X, n);
    if (p.o && houseL(X).some((x) => x[0] == p.o)) continue;
    const c = cost(X, n, g);
    if (c != null) L.push({ l: n, v: c * 30 });
  }
  for (const x of houseL(X)) L.push({ l: x[0], v: ((n0(x[2]) * n0(x[3])) / per(x)) * 30 });
  L.sort((a, b) => b.v - a.v);
  return `<p><small>Previsto: custo mensal estimado pelo cardápio e pela lista da casa, sem usar compras reais.</small></p><div class="grade">${card("Mercado por mês", `<div class="r"><span>Lista da casa</span><b>${R0(m.casa)}</b></div><div class="r"><span>Alimentos da dieta</span><b>${R0(m.diet)}</b></div><div class="r tot"><b>Total</b><b>${R0(m.total)}</b></div><small>≈ ${R0((m.total / 30) * 7)} por semana${m.sem ? ` · ${m.sem} alimento(s) sem preço` : ""}.</small>`)}${card("Itens mais caros do mês (estimado)", barras("Itens mais caros previstos", L.slice(0, 10), { fmt: R }))}</div>`;
}
function V_compras() {
  if (MODO == "prev") return V_compras_prev();
  const { ini, fim } = J(),
    ev = EV(),
    X = XI(ps()[0]),
    cs = ev.filter((e) => e.tipo == "compra" && e.d >= ini && e.d <= fim);
  if (!ev.some((e) => e.tipo == "compra" || e.tipo == "preco"))
    return card("Compras e custo", vazio("compras"));
  const meses = [...new Set(ev.filter((e) => e.tipo == "compra").map((e) => mesDe(e.d)))].sort(),
    est = mercado(X).total,
    mer = meses.map((m) => ({
      l: m.slice(5) + "/" + m.slice(2, 4),
      plan: est,
      real: ev.filter((e) => e.tipo == "compra" && mesDe(e.d) == m).reduce((s, e) => s + n0(e.v.total), 0),
      over: 1,
    }));
  const H = histPrecos(),
    prods = Object.keys(H).filter((n) => H[n].pts.length >= 2);
  if (!PROD || !H[PROD] || H[PROD].pts.length < 2) PROD = prods[0] || null;
  const gasto = {};
  for (const e of cs)
    for (const it of e.v.itens || []) gasto[it.nome] = (gasto[it.nome] || 0) + n0(it.valorPago);
  const rank = Object.entries(gasto)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([l, v]) => ({ l, v }));
  const sob = Object.entries(H)
    .map(([n, o]) => {
      const a = o.pts[0][1],
        b = o.pts[o.pts.length - 1][1];
      return { n, un: o.un, a, b, v: o.pts.length > 1 && a > 0 ? (b - a) / a : 0 };
    })
    .filter((x) => x.v > 0.0001)
    .sort((a, b) => b.v - a.v)
    .slice(0, 8);
  const nec = cs.map((e) => ({ l: br(e.d), plan: n0(e.v.orcamento), real: n0(e.v.total), over: 1 }));
  return `<div class="grade">${card("Gasto real × estimado por mês", dupla("Gasto de mercado por mês", mer) + `<small>Estimado = orçamento de mercado mensal (${R0(est)}).</small>`)}
${card("Evolução de preço", prods.length ? `<label>Produto<select data-c="prod">${prods.map((n) => `<option ${n == PROD ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>${linhas("Preço de " + PROD, [{ nome: H[PROD].un, cor: "var(--k1)", pts: H[PROD].pts.map((p) => [dn(p[0]), p[1]]) }], { fmt: (v) => f(v, 2) })}` : "<small>Precisa de ao menos dois preços do mesmo produto (compras ou atualizações).</small>")}
${card("Itens que mais pesaram", barras("Itens mais caros no período", rank, { fmt: R }))}
${card("Itens que subiram de preço", sob.map((x) => `<div class="r"><span>${esc(x.n)}<br><small>${R(x.a)} → ${R(x.b)} ${x.un}</small></span><b class="negc">+${f(x.v * 100)}%</b></div>`).join("") || "<small>Nenhum item subiu de preço.</small>")}
${card("Compra real × necessidade", dupla("Compras: real × necessidade", nec) + "<small>Necessidade = orçamento da compra, calculado pelo cardápio e pela lista da casa.</small>")}</div>`;
}
