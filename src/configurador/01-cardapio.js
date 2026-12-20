/* ---------- CARDÁPIO ---------- */
function V_cardapio() {
  const X = XX(),
    m = MN(),
    t = sum(X, m),
    G = goals(X),
    o = SN().names[1 - pf];
  return (
    `<h2 class="sec">Cardápio</h2><div class="c"><b>${f(t.kcal)} kcal</b> por dia · ${f(t.prot, 1)} g de proteína · ${R0(t.c)}/dia${t.sem ? " · " + t.sem + " sem preço" : ""}<br><small>meta ${f(G.avg)} kcal</small></div>` +
    lacunasHTML() +
    MEALS.map((me) => {
      const L = m.map((x, i) => [...x, i]).filter((x) => x[2] == me);
      return `<div class="c"><h2>${me}</h2>${L.map((x) => rowB("edit", x[3], esc(x[0]), f(x[1]) + " g")).join("") || "<small>Nada neste horário.</small>"}<button data-a="add" data-m="${me}" style="margin-top:8px">+ Alimento</button></div>`;
    }).join("") +
    `<div class="c"><button data-a="copy" style="width:100%">Copiar o cardápio de ${esc(o)}</button></div>`
  );
}
const nz = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function foodForm() {
  const { n, g } = cur;
  sheet(
    `<h2>${cur.i == null ? "Adicionar" : "Editar"} · ${esc(cur.m)}</h2>${cur.esc ? "" : '<input id="q" placeholder="Buscar alimento" aria-label="Buscar alimento" data-q><div id="fl" style="max-height:30vh;overflow:auto"></div>'}<p><b>${esc(n || "Escolha um alimento")}</b><br><small>${esc(FOOD[n]?.base || "")}</small></p>${cur.esc ? `<label>Refeição<select id="fm">${MEALS.map((x) => `<option ${x == cur.m ? "selected" : ""}>${x}</option>`).join("")}</select></label>` : ""}${inp("Gramas", g, "g", 'id="gr"')}<p id="pv" role="status"></p><div class="f"><button class="p" data-a="ok">Salvar</button>${cur.i != null ? '<button data-a="del">Remover</button>' : '<button data-a="fecha">Cancelar</button>'}</div>`,
  );
  lista("");
  preview();
}
function lista(q) {
  const e = $("#fl");
  if (e)
    e.innerHTML = SEED.foods
      .filter((x) => nz(x[0]).includes(nz(q)))
      .slice(0, 120)
      .map(
        (x) =>
          `<button data-a="pickf" data-n="${esc(x[0])}" style="width:100%;text-align:left">${esc(x[0])}<br><small>${esc(x[2])}</small></button>`,
      )
      .join("");
}
function preview() {
  const g = lerValor($("#gr").value),
    e = $("#pv");
  if (!e) return;
  if (cur.n && g) {
    const t = sum(XX(), [[cur.n, g]]);
    const L = cur.k ? lacReais(MN().filter((_, j) => j !== cur.i)).find((x) => x.k == cur.k) : null,
      v = L ? val(cur.n, g, cur.k) : null;
    e.textContent = `${f(t.kcal)} kcal · ${f(t.prot, 1)} g prot · ${R0(t.c)}${t.miss ? " · parcial" : ""}${v ? ` · +${fq(v)} ${L.un} de ${L.nome} (${f((v / L.falta) * 100)}% da falta)` : ""}`;
  } else e.textContent = "";
}

/* ---------- NUTRIENTES EM FALTA + BUSCA DE ALIMENTOS ---------- */
const FMODOS = [
  ["custo", "Custo-benefício"],
  ["barato", "Mais barato"],
  ["qtd", "Maior quantidade"],
  ["kcal", "Menos calorias"],
];
const FSEL = { k: null, modo: FMODOS.some((x) => x[0] == lsGet("configurador-fmodo")) ? lsGet("configurador-fmodo") : "custo" };
const fq = (v) => f(v, v >= 100 ? 0 : v >= 1 ? 1 : v >= 0.1 ? 2 : 3);
function lacunaRow(x) {
  const p = Math.round(x.pc * 100);
  return `<button class="r gp" data-a="gfind" data-k="${esc(x.k)}" aria-label="${esc(x.nome)}: tem ${fq(x.t)} de ${fq(x.goal)} ${esc(x.un)}, faltam ${fq(x.falta)}. Buscar alimentos"><span class="gl"><b>${esc(x.nome)}</b><b class="negc">falta ${fq(x.falta)} ${esc(x.un)}</b></span><span class="bar" aria-hidden="true"><i style="width:${Math.max(2, Math.min(100, p))}%"></i></span><small>tem ${fq(x.t)} de ${fq(x.goal)} ${esc(x.un)} · ${p}% do ideal${x.part ? " · dado parcial" : ""}</small></button>`;
}
function lacunasHTML() {
  const m = MN();
  if (!m.length) return "";
  const A = lacunas(XX(), m),
    L = A.filter((x) => !x.sd),
    sd = A.filter((x) => x.sd),
    top = L.slice(0, 6),
    resto = L.slice(6);
  const semDado = sd.length
    ? `<details data-k="faltsd" ${OPEN.faltsd ? "open" : ""}><summary>Sem dados na base (${sd.length})</summary><small>A base de alimentos não informa estes nutrientes para o seu cardápio, então não dá para dizer se faltam: ${sd.map((x) => esc(x.nome)).join(", ")}.</small></details>`
    : "";
  if (!L.length)
    return `<div class="c"><h2>Nutrientes em falta</h2><p>Nenhum: o cardápio atinge o ideal de todos os nutrientes medidos. 🎉</p>${semDado}</div>`;
  return `<div class="c"><h2>Nutrientes em falta</h2><small>${L.length} abaixo do ideal diário · cardápio de 1 dia × meta de ${esc(SN().names[pf])}</small>${top.map(lacunaRow).join("")}${resto.length ? `<details data-k="faltmais" ${OPEN.faltmais ? "open" : ""}><summary>Ver mais ${resto.length}</summary>${resto.map(lacunaRow).join("")}</details>` : ""}<div class="g2 mt"><button data-a="gfind" style="grid-column:1/-1">Achar alimentos para preencher</button></div>${semDado}</div>`;
}
const lacReais = (m) => lacunas(XX(), m).filter((x) => !x.sd);
function abreFalta(k) {
  const L = lacReais(MN());
  FSEL.k = k && L.some((x) => x.k == k) ? k : null;
  if (!L.length) return aviso("Não há nutrientes em falta neste cardápio.");
  sheet(
    `<h2>Alimentos para preencher</h2><small>Porção padrão de cada alimento · ${L.length} nutriente(s) em falta</small><div id="fx">${fxHTML(L)}</div><button data-a="fecha" class="mt" style="width:100%">Fechar</button>`,
  );
}
function fxHTML(L) {
  const X = XX(),
    sel = L.find((x) => x.k == FSEL.k),
    { lista, semPreco } = sugestoes(X, MN(), L, FSEL.k, FSEL.modo),
    top = lista.slice(0, 15);
  return (
    `<label>Nutriente<select id="fk" aria-label="Nutriente a preencher"><option value="">Todas as faltas juntas</option>${L.map((x) => `<option value="${esc(x.k)}" ${x.k == FSEL.k ? "selected" : ""}>${esc(x.nome)} · faltam ${fq(x.falta)} ${esc(x.un)}</option>`).join("")}</select></label>` +
    `<div class="chips" role="group" aria-label="Ordenar por">${FMODOS.map(([v, t]) => `<button type="button" data-a="fmodo" data-v="${v}" class="${FSEL.modo == v ? "on" : ""}" aria-pressed="${FSEL.modo == v}">${t}</button>`).join("")}</div>` +
    (sel
      ? `<p class="mt"><b>${esc(sel.nome)}</b>: tem ${fq(sel.t)} de ${fq(sel.goal)} ${esc(sel.un)} · <b class="negc">faltam ${fq(sel.falta)} ${esc(sel.un)}</b></p>`
      : `<p class="mt"><small>Ordem pela média de quanto cada alimento preenche de todas as faltas.</small></p>`) +
    (top.map((x) => fxItem(x, sel)).join("") || "<p><small>Nenhum alimento da base preenche esta falta com preço conhecido.</small></p>") +
    (semPreco ? `<small>${semPreco} alimento(s) sem preço ficam de fora desta ordem.</small>` : "")
  );
}
function fxItem(x, sel) {
  const m = FSEL.modo,
    dest =
      m == "barato"
        ? R(x.c)
        : m == "custo"
          ? `${R(x.cFill)} <small>p/ cobrir</small>`
          : m == "qtd"
            ? `${f(x.ben)}% <small>da falta</small>`
            : `${f(x.kb)}% <small>/ 100 kcal</small>`,
    c0 = x.cs[0],
    info = sel
      ? `+${fq(c0.v)} ${esc(c0.un)} · ${f(c0.pi)}% do ideal · ${f(x.kcal)} kcal · ${R(x.c)}`
      : `Preenche: ${x.cs
          .slice(0, 3)
          .map((y) => `${esc(y.nome)} +${f(y.pi)}%`)
          .join(", ")}${x.cs.length > 3 ? ` e mais ${x.cs.length - 3}` : ""} · ${f(x.kcal)} kcal · ${R(x.c)}`;
  return `<button class="sr" data-a="fpick" data-n="${esc(x.n)}"><span class="l1"><b>${esc(x.n)} · ${f(x.g)} g</b><span>${dest}</span></span><small>${info}</small>${sel && x.gFill ? `<small>Para fechar a falta: ${f(x.gFill)} g${x.cG != null ? " · " + R(x.cG) : ""}</small>` : ""}${x.ja ? '<small><span class="dim">já está no cardápio</span></small>' : ""}</button>`;
}
function fxAtualiza() {
  const e = $("#fx"),
    L = lacReais(MN());
  if (e && L.length) e.innerHTML = fxHTML(L);
}
