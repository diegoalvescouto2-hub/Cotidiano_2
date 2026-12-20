/* ---------- COMPRAS ---------- */
function V_compras() {
  const X = XX(),
    [Ad, B] = today_list(X),
    L = [...Ad, ...B],
    tk = ST.tick;
  const g = {};
  for (const x of L) (g[secao(x)] = g[secao(x)] || []).push(x);
  const sel = L.filter((x) => tk[x.k]),
    tot = sel.reduce((s, x) => s + (tk[x.k].paid ?? x.c ?? 0), 0);
  const totPrev = L.reduce((s, x) => s + (x.c || 0), 0),
    semPreco = L.filter((x) => x.c == null).length,
    pesoG = L.reduce((s, x) => s + (x.w || 0), 0),
    semPeso = L.filter((x) => !x.w).length,
    kg = (g) => (g >= 1000 ? f(g / 1000, 2) + " kg" : f(g) + " g");
  return `<header class="hero"><h1>Compras de hoje</h1><b class="big">${L.length ? R(totPrev) : "Tudo em dia"}</b><small>${L.length ? "valor previsto" + (semPreco ? ` · ${semPreco} ${semPreco > 1 ? "itens" : "item"} sem preço` : "") : "Nada para comprar hoje"}</small>${L.length ? stats2(["Itens", String(L.length)], ["Peso", (pesoG ? kg(pesoG) : "—") + (semPeso ? ` <small>(${semPeso} sem peso)</small>` : "")]) : ""}</header>
${Object.keys(g)
  .sort()
  .map(
    (i) =>
      `<div class="c"><h2>${SEC[i]}</h2>${g[i]
        .map((x) => {
          const on = !!tk[x.k];
          return `<label class="r"><span>${esc(x.n)}<br><small>${esc(x.info)}${x.w && x.k[0] == "h" ? " · " + kg(x.w) : ""}${x.c != null ? " · previsto " + R(x.c) : ""}</small></span><input type="checkbox" data-c="tick" data-k="${esc(x.k)}" ${on ? "checked" : ""}></label>${on ? `<div class="paid"><small>Pagou quanto?</small><input inputmode="decimal" id="pg${esc(x.k)}" data-c="paid" data-k="${esc(x.k)}" value="${esc(String(tk[x.k].paid ?? (x.c != null ? x.c.toFixed(2) : "")).replace(".", ","))}" aria-label="Valor pago por ${esc(x.n)}"><button data-a="okpaid" data-k="${esc(x.k)}">Ok</button></div>` : ""}`;
        })
        .join("")}</div>`,
  )
  .join("")}
${L.length ? `<button class="p comi" data-a="fin">Finalizar compra${sel.length ? ` · ${R(tot)}` : ""}</button>` : ""}`;
}
const stats2 = (...a) =>
  `<div class="stats">${a.map(([l, v]) => `<div><small>${l}</small><b>${v}</b></div>`).join("")}</div>`;
function fin() {
  const X = XX(),
    [a, b] = today_list(X),
    L = [...a, ...b].filter((x) => ST.tick[x.k]);
  if (!L.length) return aviso("Marque primeiro o que você comprou.");
  const itens = L.map((x) => ({
      nome: x.n,
      qtd: x.q,
      valorPago:
        ST.tick[x.k].paid != null ? +(+ST.tick[x.k].paid).toFixed(2) : x.c != null ? +x.c.toFixed(2) : null,
      k: x.k,
      o: x.o || null,
      un: x.k[0] == "d" ? "g" : "un",
    })),
    total = +itens.reduce((s, i) => s + (i.valorPago || 0), 0).toFixed(2);
  const e = add("compra", "casal", {
    itens,
    total,
    orcamento: +((mercado(X).total * (X.days || 7)) / 30).toFixed(2),
  });
  ST.tick = {};
  desfazer(e.id, "Compra registrada");
  save();
  festa("Compras concluídas");
  if (total > 0 && total <= (mercado(X).total * (X.days || 7)) / 30) confete();
}
