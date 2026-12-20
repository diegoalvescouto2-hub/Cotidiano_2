/* ---------- HOJE ---------- */
const anel = (nome, v, meta, u, cor) =>
  `<div class="ring" role="img" aria-label="${esc(nome)}: ${f(v)} de ${f(meta)} ${u}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="#ffffff1a" stroke-width="11"/><circle cx="60" cy="60" r="52" fill="none" style="stroke:${cor}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${Math.max(0, Math.min(1, v / meta || 0)) * 326.7} 326.7"${v > 0 ? "" : ' opacity="0"'}/></svg><div><b>${f(v)}</b><small style="color:var(--hs)">de ${f(meta)} ${u}</small></div></div>`;
function frase(G, s, tem) {
  const fk = G.day - s.kcal,
    fp = G.prot - s.prot;
  if (!tem) return `Bom dia! A meta de hoje é ${f(G.day)} kcal e ${f(G.prot)} g de proteína.`;
  if (fk <= 0 && fp <= 0) return "Metas do dia fechadas. Que dia bom!";
  if (fk <= 0) return `Calorias completas; faltam ${f(fp)} g de proteína.`;
  if (fp <= 0) return `Proteína fechada; faltam ${f(fk)} kcal.`;
  return `Faltam ${f(fk)} kcal e ${f(fp)} g de proteína.`;
}
function itensRestantes(m) {
  const X = XX(),
    ann = A()
      .filter(
        (e) => e.tipo == "refeicao" && e.perfil == perfil && e.d == dia() && e.v.refeicao == m && e.v.trocaDe,
      )
      .map((e) => e.v.trocaDe),
    rest = [];
  for (const it of X.menu.map((x, i) => [...x, i]).filter((x) => x[2] == m)) {
    const j = ann.findIndex((a) => a[0] == it[0] && Math.abs(a[1] - it[1]) < 1e-6);
    if (j >= 0) ann.splice(j, 1);
    else rest.push(it);
  }
  return rest;
}
const forIt = (e, x) => {
  const on = e.tipo == "refeicao",
    nm = esc(x[0]);
  return `<div class="it fx ${on ? "" : "pend"}"><div class="fxi"><b>${nm}</b><span class="tag">fora do plano${on ? "" : " · a comer"}</span><small>${f(x[1])} g · ${f(val(x[0], x[1], "Kcal"))} kcal · ${f(val(x[0], x[1], "Proteina"), 1)} g prot${e.v.refeicao ? " · " + esc(e.v.refeicao) : ""}</small></div><button data-a="foracheck" data-id="${esc(e.id)}" role="checkbox" aria-checked="${on}" aria-label="${on ? "Desmarcar como comido: " : "Marcar como comido: "}${nm}">${on ? "✓" : ""}</button><button data-a="desfaz" data-id="${esc(e.id)}" aria-label="Remover ${nm}">×</button></div>`;
};
function V_hoje() {
  const { X, c, G, s } = progresso(),
    d = dia(),
    tem = c.itens.length > 0,
    fora = [
      ...c.L.filter((e) => e.v.planejado === false && !e.v.trocaDe),
      ...A().filter((e) => e.tipo == "foraplano" && e.perfil == perfil && e.d == d),
    ];
  const ult = ST.ult?.t?.slice(0, 10) || ST.ini,
    dd = diasEntre(ult, d),
    seq = sequencia(X, ST.eventos, perfil, d);
  const meals = MEALS.filter(
    (m) => (X.menus[perfil] || X.menu).some((x) => x[2] == m) || X.menu.some((x) => x[2] == m),
  );
  return `<header class="hero"><h1>Hoje · ${br(d)}</h1><div class="aneis">${anel("Calorias", s.kcal, G.day, "kcal", "var(--peach)")}${anel("Proteína", s.prot, G.prot, "g", "var(--yellow)")}</div><p class="frase">${esc(frase(G, s, tem))}</p><small>${seq.atual ? `Sequência: ${seq.atual} ${seq.atual > 1 ? "dias" : "dia"}${seq.folga ? " · folga da semana usada" : ""}` : "Uma refeição de cada vez."}</small></header>
${dd > 5 ? `<div class="bk2" role="status">Faz ${dd} dias desde a última exportação. <button data-a="exportar" style="min-height:36px;padding:2px 10px">Exportar</button></div>` : ""}
${
  dow(d) == 0
    ? `<div class="c"><h2>Resumo da semana</h2>${mensagemDomingo(X, ST.eventos, perfil, d)
        .map((t) => `<p>${esc(t)}</p>`)
        .join("")}</div>`
    : ""
}
${
  meals
    .map((m) => {
      const feito = c.refs.has(m),
        its = X.menu.map((x, i) => [...x, i]).filter((x) => x[2] == m),
        rest = itensRestantes(m).map((x) => x[3]),
        t = sum(
          X,
          its.filter((x) => rest.includes(x[3])),
        );
      const fM = fora.filter((e) => e.v.refeicao == m),
        exM = A().filter((e) => e.tipo == "exclui" && e.perfil == perfil && e.d == d && e.v.refeicao == m);
      return `<section class="c meal ${feito ? "feito" : ""}"><div class="r"><h2>${esc(m)}</h2><small>${f(t.kcal)} kcal · ${f(t.prot, 1)} g prot</small></div>${its
        .map((x) => {
          const ok = !rest.includes(x[3]);
          return `<div class="it ${ok ? "ok" : ""}"><button data-a="item" data-i="${x[3]}" ${ok ? "disabled" : ""}><b>${esc(x[0])}</b><small>${f(x[1])} g · ${f(val(x[0], x[1], "Kcal"))} kcal · ${f(val(x[0], x[1], "Proteina"), 1)} g prot${ok ? " · comido (trocado)" : ""}</small></button>${ok ? "" : `<button class="ic" data-a="trocar" data-i="${x[3]}" title="Trocar" aria-label="Trocar ${esc(x[0])}"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 7h11l-3-3M17 17H6l3 3\"/></svg></button><button class="ic" data-a="exclui" data-i="${x[3]}" title="Excluir de hoje" aria-label="Excluir ${esc(x[0])} de hoje"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13\"/></svg></button>`}</div>`;
        })
        .join(
          "",
        )}${its.length ? "" : "<small>Todos os itens foram excluídos de hoje.</small>"}${fM.flatMap((e) => e.v.itens.map((x) => forIt(e, x))).join("")}${exM.map((e) => `<div class="r exc"><small>Excluído hoje: ${esc(e.v.de[0])}</small><button data-a="desfaz" data-id="${esc(e.id)}" style="min-height:36px;padding:2px 10px">Desfazer</button></div>`).join("")}<button class="p comi" data-a="comi" data-m="${esc(m)}" aria-pressed="${feito}">${feito ? "✓ Comi (toque para desfazer)" : "Comi"}</button></section>`;
    })
    .join("") || '<div class="c"><p>Seu cardápio está vazio. Importe a configuração em “Eu”.</p></div>'
}
${
  fora.filter((e) => !meals.includes(e.v.refeicao)).length
    ? `<div class="c"><h2>Fora do plano</h2>${fora
        .filter((e) => !meals.includes(e.v.refeicao))
        .flatMap((e) => e.v.itens.map((x) => forIt(e, x)))
        .join("")}</div>`
    : ""
}
<div class="g2"><button data-a="fora">+ Comi algo fora do plano</button><button data-a="falta">O que falta hoje?</button></div>
<div class="g2 mt"><button data-a="descobrir">Descobrir alternativas</button>${(() => {
  const fe = A().find((e) => e.tipo == "fora" && e.perfil == perfil && e.d == d);
  return `<button data-a="foracasa" aria-pressed="${!!fe}">${fe ? "✓ Fora de casa hoje (desfazer)" : "Comi fora de casa hoje"}</button>`;
})()}</div>${A().some((e) => e.tipo == "fora" && e.perfil == perfil && e.d == d) ? "<small>Hoje não baixa o estoque da casa; as refeições contam normalmente na dieta.</small>" : ""}
<div class="c"><h2>Peso da semana</h2>${pesoCard(X)}</div>`;
}
function pesoCard(X) {
  const L = X.log.filter((x) => x.p),
    u = L[L.length - 1],
    w = semanaPeso(X);
  return `<small>${u ? `Último: ${f(u.p, 1)} kg${u.cm ? ` · cintura ${f(u.cm, 1)} cm` : ""} (semana ${u.w}${u.d ? ", " + br(u.d) : ""})` : "Ainda sem registros."} Agora: semana ${w}.</small><div class="f mt"><label>Peso (kg)<input id="pk" inputmode="decimal" placeholder="${u ? f(u.p, 1) : "0,0"}"></label><label>Cintura (cm, opcional)<input id="pc" inputmode="decimal"></label></div><button class="p mt" style="width:100%" data-a="peso">Registrar peso</button>`;
}
function semanaPeso(X) {
  const L = X.log.filter((x) => x.w >= 0 && x.p);
  if (!L.length) return 1;
  const u = L[L.length - 1];
  return u.d && diasEntre(u.d, dia()) < 6 ? u.w : u.w + 1;
}
function acaoComi(m) {
  const { c } = progresso(),
    a0 = progresso(),
    L = c.L.filter((e) => e.v.refeicao == m && !e.v.parcial);
  if (L.length) {
    for (const e of L) anula(e.id);
    save();
    return;
  }
  const it = itensRestantes(m).map((x) => [x[0], x[1]]);
  add("refeicao", perfil, { refeicao: m, itens: it, planejado: true });
  const b = a0,
    X = XX();
  save();
  checaMarcos(a0.s, m);
}
function checaMarcos(antes, m) {
  const { G, s, X } = progresso();
  let msg = null;
  if (antes.prot < G.prot && s.prot >= G.prot) msg = "Proteína do dia fechada! 💪";
  else if (antes.kcal < G.day && s.kcal >= G.day) msg = "Calorias do dia completas!";
  const meals = MEALS.filter((x) => X.menu.some((y) => y[2] == x)),
    c = comidoHoje();
  if (!msg && meals.length && meals.every((x) => c.refs.has(x))) msg = "Feito por hoje. Bom trabalho!";
  if (msg) {
    festa(msg);
    confete();
  }
}
