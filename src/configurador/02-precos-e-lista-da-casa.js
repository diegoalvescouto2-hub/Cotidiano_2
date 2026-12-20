/* ---------- PREÇOS E LISTA DA CASA ---------- */
function V_precos() {
  const X = XX(),
    s = SN(),
    us = [...new Set([...s.menu0, ...s.menu1].map((x) => x[0]))].sort((a, b) => a.localeCompare(b, "pt-BR")),
    m = mercado(X);
  return (
    `<h2 class="sec">Preços e lista da casa</h2><div class="c"><b>${R0(m.total)}</b> de mercado por mês<br><small>cardápios + lista da casa${m.sem ? " · " + m.sem + " sem preço" : ""}</small></div>` +
    `<div class="c"><h2>Alimentos dos cardápios</h2>${
      us
        .map((n) => {
          const p = price(X, n);
          return rowB(
            "preco",
            0,
            esc(n),
            p.ok ? `${R(p.v)} / ${f(p.e)} g · ${esc(p.src)}` : "sem preço",
          ).replace('data-i="0"', `data-n="${esc(n)}"`);
        })
        .join("") || "<small>Nenhum alimento nos cardápios.</small>"
    }
<label class="mt">Outro alimento<select data-c="pick" aria-label="Preço de outro alimento"><option value="">Escolha o alimento…</option>${SEED.foods.map((x) => `<option>${esc(x[0])}</option>`).join("")}</select></label></div>
<div class="c"><h2>Lista da casa</h2><button data-a="prod" data-i="-1">+ Produto</button>${s.house.map((x, i) => rowB("prod", i, esc(x[0]), `${f(x[3])} × ${R(x[2])} · ${esc(String(x[4] || "").toLowerCase())}`)).join("")}</div>`
  );
}
function precoForm(n) {
  const p = price(XX(), n);
  cur = { n };
  sheet(
    `<h2>${esc(n)}</h2><label>Produto da sua lista<select id="po"><option value="">Nenhum (preço estimado)</option>${SN()
      .house.map((x) => `<option ${x[0] == p.o ? "selected" : ""}>${esc(x[0])}</option>`)
      .join(
        "",
      )}</select></label>${inp("Preço da embalagem (R$)", p.v, "x", 'id="pv1"')}${inp("Embalagem (g)", p.e, "x", 'id="pe"')}${inp("Rendimento (prato ÷ compra)", p.r, "x", 'id="pr"')}<small>Ao trocar o produto, salve e reabra para ver o preço dele.</small><div class="f mt"><button class="p" data-a="okp">Salvar</button><button data-a="fecha">Cancelar</button></div>`,
  );
}
function prodForm(i) {
  const x = SN().house[i] || ["", "Mercearia", null, 1, "Mensal"];
  cur = { i };
  sheet(
    `<h2>Produto</h2><label>Nome<input id="h0" value="${esc(x[0])}"></label><label>Categoria<input id="h1" value="${esc(x[1])}"></label>${inp("Valor unitário (R$)", x[2], "x", 'id="h2"')}${inp("Quantidade", x[3], "x", 'id="h3"')}${inp("Peso por unidade (g, opcional)", x[5], "x", 'id="h5"')}<label>Período<select id="h4">${Object.keys(
      PER,
    )
      .map((k) => `<option value="${k}" ${k == String(x[4]).toLowerCase() ? "selected" : ""}>${k}</option>`)
      .join(
        "",
      )}</select></label><div class="f mt"><button class="p" data-a="okh">Salvar</button>${i >= 0 ? '<button data-a="delh">Remover</button>' : '<button data-a="fecha">Cancelar</button>'}</div>`,
  );
}
