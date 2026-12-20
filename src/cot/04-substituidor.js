/* ---------- SUBSTITUIDOR ---------- */
const comidosHoje = () => comidoHoje().itens.map((x) => x[0]);
function abreSub(orig, refeicao, idx) {
  const g = FOOD[orig[0]]?.g;
  SB = {
    orig,
    refeicao,
    idx,
    naMenu: idx != null,
    crit: critPadrao(orig[0]),
    modo: "nutriente",
    mesmo: 1,
    preco: 0,
    semComido: 0,
    mostrar: 0,
    sel: null,
    nutK: "Ferro",
    lista: [],
  };
  renderSub();
}
function renderSub() {
  const X = XX(),
    o = SB.orig;
  const crit = SB.crit == "nut" ? SB.nutK : SB.crit;
  const r = substitutos(X, o, crit, {
    mesmo: SB.mesmo,
    preco: SB.preco,
    semComido: SB.semComido,
    comidos: comidosHoje(),
    modo: SB.modo,
    mostrarTodos: SB.mostrar,
  });
  SB.lista = r.lista;
  const un = SEED.nk.map((k, i) => k).filter((k) => k != "Kcal" && k != "Proteina"),
    metaNome = (k) => X.metas.find((m) => m[0] == k)?.[1] || k;
  const ch = (a, t, on) =>
    `<button data-a="${a}" class="${on ? "on" : ""}" aria-pressed="${!!on}">${t}</button>`;
  const row = (x, i) => {
    const sel = SB.sel == i;
    return `<button class="sr ${sel ? "sel" : ""}" data-a="subsel" data-i="${i}"><span class="l1"><b>${esc(x.n)}</b><b>${f(x.g)} g</b></span><small>${f(x.kcal)} kcal · ${f(x.prot, 1)} g prot · ${R(x.c)}${x.dC != null ? ` · <span class="${x.dC <= 0 ? "pos" : "negc"}">${x.dC <= 0 ? "−" : "+"}${R(Math.abs(x.dC))}</span>` : ""}</small>${SB.modo == "preco" && x.ecoMes != null ? `<small class="pos">economiza ${R(x.ecoDia)}/dia · ${R(x.ecoMes)}/mês</small>` : ""}<span>${x.avisos
      .slice(0, 2)
      .map((a) => `<span class="warn">⚠ perde ${esc(a.nome.toLowerCase())}</span>`)
      .join("")}${x.desc ? `<span class="dim">${x.desc} nutriente(s) sem dado</span>` : ""}</span></button>`;
  };
  sheet(`<h2>Trocar ${esc(o[0])}</h2><small>${f(o[1])} g · ${f(r.original?.kcal)} kcal · ${f(r.original?.prot, 1)} g prot · ${R(r.original?.c)}</small>
<div class="seg" role="group" aria-label="Critério de equivalência">${ch('crit" data-v="Proteina', "Proteína", SB.crit == "Proteina")}${ch('crit" data-v="Kcal', "Calorias", SB.crit == "Kcal")}${ch('crit" data-v="nut', "Nutriente", SB.crit == "nut")}</div>
${
  SB.crit == "nut"
    ? `<label>Nutriente<select data-c="nutk">${SEED.nk
        .filter((k) => k != "Kcal")
        .map(
          (k) => `<option value="${esc(k)}" ${k == SB.nutK ? "selected" : ""}>${esc(metaNome(k))}</option>`,
        )
        .join("")}</select></label>`
    : ""
}
<div class="chips">${ch("f1", "Mesmo grupo", SB.mesmo)}${ch('f1" data-v="0', "Qualquer grupo", !SB.mesmo)}${ch("f2", "Só com preço", SB.preco)}${ch("f3", "Sem o que já comi hoje", SB.semComido)}</div>
<div class="tab-seg" role="group">${ch('modo" data-v="nutriente', "Por nutriente", SB.modo == "nutriente")}${ch('modo" data-v="preco', "Por preço", SB.modo == "preco")}</div>
${r.erro ? `<p class="al">${esc(r.erro)}</p>` : ""}${SB.modo == "preco" && r.ocultos ? `<small>${r.ocultos} opção(ões) escondida(s) por perderem ≥ 30% de um nutriente-chave. </small><button data-a="f4" style="min-height:36px;padding:2px 10px">${SB.mostrar ? "Esconder de novo" : "Mostrar mesmo assim"}</button>` : SB.modo == "preco" && SB.mostrar ? '<button data-a="f4" style="min-height:36px;padding:2px 10px">Esconder os que perdem nutriente</button>' : ""}
<div>${r.lista.slice(0, 25).map(row).join("") || (r.erro ? "" : "<p><small>Nenhum substituto com esses filtros. Tente “Qualquer grupo” ou outro critério.</small></p>")}</div>${confirma(r)}<button data-a="fecha" class="mt" style="width:100%">Fechar</button>`);
}
function confirma(r) {
  if (SB.sel == null || !SB.lista[SB.sel]) return "";
  const c = SB.lista[SB.sel],
    o = SB.orig,
    m = SB.refeicao;
  const cb = SB.crit == "Proteina" && SB.naMenu ? combinar(XX(), o, c, m) : null;
  const dn = c.dn
    .filter((x) => x.dpp != null && Math.abs(x.dpp) >= 3)
    .sort((a, b) => a.dpp - b.dpp)
    .slice(0, 3);
  return `<div class="c" id="conf" style="background:var(--sf)"><b>${esc(o[0])} → ${esc(c.n)} (${f(c.g)} g)</b><p><small>Δ ${f(c.dKcal)} kcal · Δ ${f(c.dProt, 1)} g prot${c.dC != null ? ` · Δ ${R(c.dC)}` : ""}</small>${c.eco != null ? `<br><b class="${c.eco >= 0 ? "pos" : "negc"}">${c.eco >= 0 ? "Economiza" : "Custa mais"} ${R(Math.abs(c.ecoDia))}/dia · ${R(Math.abs(c.ecoMes))}/mês</b>` : ""}${dn.length ? `<br><small>${dn.map((x) => `${esc(x.nome)} ${x.dpp > 0 ? "+" : ""}${f(x.dpp)} pp`).join(" · ")}</small>` : ""}${cb ? `<br><span class="warn" style="background:var(--esb);color:var(--es)">${esc(cb.texto)}</span>` : ""}</p>
<div class="sel-b">${SB.naMenu ? `<button class="p" data-a="aplica" data-e="hoje">Trocar só hoje</button><button data-a="aplica" data-e="padrao">Trocar no cardápio padrão</button><button data-a="aplica" data-e="comi">Anotar como comi</button>` : `<label>Refeição<select id="rf">${MEALS.map((x) => `<option ${x == SB.refeicao ? "selected" : ""}>${x}</option>`).join("")}</select></label><button class="p" data-a="aplica" data-e="fora">Anotar como comi</button>`}</div></div>`;
}
function aplicaSub(e) {
  const c = SB.lista[SB.sel],
    o = SB.orig;
  if (!c) return;
  const X = XX(),
    m = e == "fora" ? $("#rf")?.value || SB.refeicao : SB.refeicao,
    crit = SB.crit == "nut" ? SB.nutK : SB.crit,
    g = Math.round(c.g);
  const dn = {};
  for (const x of c.dn) if (x.dpp != null && Math.abs(x.dpp) >= 1) dn[x.k] = +x.dpp.toFixed(1);
  const v = {
    refeicao: m,
    de: [o[0], o[1]],
    para: [c.n, g],
    motivo: SB.modo == "preco" ? "preco" : "nutriente",
    economia: c.eco != null ? +c.eco.toFixed(3) : 0,
    economiaMes: c.eco != null ? +(c.eco * 30).toFixed(2) : 0,
    dNutriente: {
      kcal: c.dKcal != null ? +c.dKcal.toFixed(1) : null,
      prot: c.dProt != null ? +c.dProt.toFixed(1) : null,
      custo: c.dC != null ? +c.dC.toFixed(3) : null,
      ...dn,
    },
    escopo: e == "fora" ? "comi" : e,
    criterio: crit,
  };
  const a0 = progresso().s;
  add("subst", perfil, v);
  if (e == "comi" || e == "fora")
    add("refeicao", perfil, {
      refeicao: m,
      itens: [[c.n, g]],
      planejado: false,
      parcial: true,
      ...(e == "comi" ? { trocaDe: [o[0], o[1]] } : {}),
    });
  fecha();
  SB = null;
  save();
  festa(c.eco > 0 ? `Troca feita: economia de ${R0(c.eco * 30)}/mês` : "Troca feita");
  if (c.eco * 30 >= 5) confete();
  checaMarcos(a0, m);
}
