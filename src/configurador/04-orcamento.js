/* ---------- ORÇAMENTO ---------- */
function V_orc() {
  const s = SN(),
    o = s.orc,
    N = s.names,
    ent = (k) =>
      o.ent
        .map((x, i) => [...x, i])
        .filter((x) => x[0] == k)
        .map((x) => rowB("oent", x[3], esc(x[1]), R(x[2])))
        .join("");
  return (
    `<div class="c"><h2>Planejar o orçamento</h2><div data-live="orc">${LIVE.orc()}</div></div>` +
    det(
      "ent",
      "Entradas (renda)",
      `<h2>${esc(N[0])}</h2>${ent("D") || "<small>Nenhuma.</small>"}<h2>${esc(N[1])}</h2>${ent("T") || "<small>Nenhuma.</small>"}<button data-a="oent" data-i="-1" style="margin-top:8px">+ Entrada</button>`,
    ) +
    det(
      "pct",
      "Percentuais e juros",
      `<div class="f">${PL.map(([k, l]) => inp(l, o.p[k], "op", `data-k="${k}"`)).join("")}${inp("Juros ao mês (%)", o.juros, "oj")}</div><small>Riqueza = o que sobra de Educação e Objetivos. Casa nova, Aposentadoria e Lazer D/T também são o que sobra dos grupos.</small>`,
    ) +
    det(
      "fix",
      "Contas e gastos fixos",
      `<div class="f">${Object.entries(FIXL)
        .map(([k, l]) => inp(l, o.fix[k] ?? 0, "of", `data-k="${k}"`))
        .join(
          "",
        )}</div><small>Mercado (calculado dos cardápios e da lista da casa): ${R0(mercado(XX()).total)} por mês.</small><h2>Outros gastos fixos</h2>${(o.extra || []).map((x, i) => rowB("oext", i, esc(x[0]), R(x[1]))).join("")}<button data-a="oext" data-i="-1" style="margin-top:8px">+ Gasto fixo</button>`,
    ) +
    det(
      "ass",
      "Assinaturas",
      `${o.ass.map((x, i) => rowB("oass", i, esc(x[0]), `${R(x[1])} ${x[2] == "anual" ? "por ano" : "por mês"}${x[3] ? " · dia " + f(x[3]) : ""}`)).join("") || "<small>Nenhuma assinatura.</small>"}<button data-a="oass" data-i="-1" style="margin-top:8px">+ Assinatura</button>`,
    ) +
    det(
      "div",
      "Dívidas",
      `${o.div.map((x, i) => rowB("odiv", i, esc(x[0]), `${R(x[1])} por mês${x[2] != null ? " · faltam " + f(x[2]) : ""}`)).join("") || "<small>Nenhuma dívida.</small>"}<button data-a="odiv" data-i="-1" style="margin-top:8px">+ Dívida</button>`,
    ) +
    det(
      "met",
      "Metas financeiras",
      MET.map(([k, nm]) => {
        const [pv, an] = o.meta[k];
        return `<h2>${nm}</h2><div class="f">${inp("Saldo hoje (R$)", pv, "om", `data-k="${k}" data-j="0"`)}${inp("Prazo (anos)", an, "om", `data-k="${k}" data-j="1"`)}${inp("Quero juntar (R$)", s.alvos[k], "alvo", `data-k="${k}" placeholder="opcional"`)}</div><small data-live="meta" data-k="${k}">${LIVE.meta({ k })}</small>`;
      }).join(""),
    )
  );
}
const forma = (t, i, cmp, html, rm) => {
  cur = { i };
  sheet(
    `<h2>${t}</h2>${html}<div class="f mt"><button class="p" data-a="${cmp}">Salvar</button>${i >= 0 ? `<button data-a="${rm}">Remover</button>` : '<button data-a="fecha">Cancelar</button>'}</div>`,
  );
};
const entForm = (i) => {
    const x = SN().orc.ent[i] || ["T", "", null],
      N = SN().names;
    forma(
      "Entrada",
      i,
      "okent",
      `<label>Quem recebe<select id="e0"><option value="T" ${x[0] == "T" ? "selected" : ""}>${esc(N[1])}</option><option value="D" ${x[0] == "D" ? "selected" : ""}>${esc(N[0])}</option></select></label><label>Fonte<input id="e1" value="${esc(x[1])}"></label>${inp("Valor por mês (R$)", x[2], "x", 'id="e2"')}`,
      "dent",
    );
  },
  extForm = (i) => {
    const x = (SN().orc.extra || [])[i] || ["", null];
    forma(
      "Gasto fixo",
      i,
      "okext",
      `<label>Nome<input id="x0" value="${esc(x[0])}"></label>${inp("Valor por mês (R$)", x[1], "x", 'id="x1"')}`,
      "dext",
    );
  },
  assForm = (i) => {
    const x = SN().orc.ass[i] || ["", null, "mensal", null];
    forma(
      "Assinatura",
      i,
      "okass",
      `<label>Nome<input id="a0" value="${esc(x[0])}"></label>${inp("Valor (R$)", x[1], "x", 'id="a1"')}<label>Cobrança<select id="a2"><option value="mensal" ${x[2] != "anual" ? "selected" : ""}>mensal</option><option value="anual" ${x[2] == "anual" ? "selected" : ""}>anual</option></select></label>${inp("Dia do vencimento (opcional)", x[3], "x", 'id="a3"')}`,
      "dass",
    );
  },
  divForm = (i) => {
    const x = SN().orc.div[i] || ["", null, null];
    forma(
      "Dívida",
      i,
      "okdiv",
      `<label>Nome<input id="v0" value="${esc(x[0])}"></label>${inp("Parcela por mês (R$)", x[1], "x", 'id="v1"')}${inp("Parcelas restantes (vazio = sem prazo)", x[2], "x", 'id="v2"')}`,
      "ddiv",
    );
  };
