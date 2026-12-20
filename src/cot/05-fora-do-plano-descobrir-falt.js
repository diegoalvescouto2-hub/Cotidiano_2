/* ---------- fora do plano / descobrir / falta ---------- */
const horaRef = () => {
  const h = +new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" }).format(
    new Date(),
  );
  return h < 10 ? "Café da manhã" : h < 14 ? "Almoço" : h < 17 ? "Lanche" : h < 21 ? "Jantar" : "Ceia";
};
const nz = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function buscaHTML(acao, pre) {
  return `<label>Alimento<input type="search" id="bq" data-q="${acao}" placeholder="Buscar na base" autocomplete="off" value="${esc(pre || "")}"></label><div id="bl">${buscaLista("", acao)}</div>`;
}
function buscaLista(q, acao) {
  const t = nz(q.trim()),
    L = SEED.foods.filter((x) => !t || nz(x[0]).includes(t)).slice(0, 30);
  return (
    L.map(
      (x) =>
        `<button class="sr" data-a="${acao}" data-n="${esc(x[0])}"><b>${esc(x[0])}</b><small>${esc(x[1])} · ${f(x[3][NI("Kcal")])} kcal/100 g</small></button>`,
    ).join("") || "<p><small>Nada encontrado.</small></p>"
  );
}
function abreFora(n) {
  sheet(
    `<h2>Comi algo fora do plano</h2>${n ? `<div class="c" style="background:var(--sf)"><b>${esc(n)}</b><div class="f"><label>Gramas<input id="fg" inputmode="decimal" value="${porc(n)}"></label><label>Refeição<select id="fr">${MEALS.map((x) => `<option ${x == horaRef() ? "selected" : ""}>${x}</option>`).join("")}</select></label></div><button class="p mt" style="width:100%" data-a="forasalva" data-n="${esc(n)}">Anotar</button></div>` : buscaHTML("forapick")}<button data-a="fecha" class="mt" style="width:100%">Fechar</button>`,
  );
}
function abreDescobrir(n) {
  if (!n)
    return sheet(
      `<h2>Descobrir alternativas</h2><small>Escolha um alimento e as gramas.</small>${buscaHTML("descpick")}<button data-a="fecha" class="mt" style="width:100%">Fechar</button>`,
    );
  sheet(
    `<h2>${esc(n)}</h2><label>Gramas<input id="dg" inputmode="decimal" value="${porc(n)}"></label><button class="p mt" style="width:100%" data-a="descgo" data-n="${esc(n)}">Ver alternativas</button>`,
  );
}
function abreFalta() {
  const { X, c } = progresso(),
    L = faltas(X, c.itens).slice(0, 12);
  sheet(
    `<h2>O que falta hoje?</h2><small>Só conta o que você marcou como comido. Toque num alimento para anotar a porção.</small>${L.map((x) => `<h2 style="font-size:16px;margin-top:12px">${esc(x.nome)} · ${f(x.pc * 100)}%</h2><small>Faltam ${f(x.goal - x.t, 1)} ${esc(x.un)}${x.part ? " · dado parcial: a falta real pode ser menor" : ""}</small>${x.top.map((t) => `<button class="sr" data-a="forapick" data-n="${esc(t.n)}"><b>${esc(t.n)} · ${t.g} g</b><small>+${f(t.pct)}% da meta · ${f(t.kcal)} kcal · ${R(t.c)}</small></button>`).join("") || "<small>Nenhum alimento da base informa este nutriente.</small>"}`).join("") || "<p>Todos os nutrientes estão cobertos por hoje. 🎉</p>"}<button data-a="fecha" class="mt" style="width:100%">Fechar</button>`,
  );
}
