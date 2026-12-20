/* ---------- VISÃO GERAL ---------- */
const notaSem = (i, fim) => {
  const X = XI(i),
    ev = EV();
  let alg = 0;
  const sc = dias(addD(fim, -6), fim).map((d) => {
    const c = itensComidos(ev, i, d);
    if (!c.L.length) return 0;
    alg++;
    const meals = new Set(menuDia(NS.snap, ev, i, d).map((x) => x[2])),
      feitas = [...meals].filter((m) => c.refs.has(m)).length,
      pr = sum(X, c.itens).prot,
      G = goals(X, d);
    return 0.5 * (meals.size ? feitas / meals.size : 0) + 0.5 * Math.min(1, pr / G.prot);
  });
  return alg ? Math.round((sc.reduce((a, b) => a + b, 0) / 7) * 100) : null;
};
const nota7 = (i) => notaSem(i, J().fim);
const mavg = (a) => {
  a = a.filter((x) => x != null);
  return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
};
const dl = (v, fm, bomSobe, un) => {
  if (v == null || Math.abs(v) < (un || 1)) return null;
  const up = v > 0,
    ok = up == bomSobe;
  return { t: (up ? "▲ " : "▼ ") + fm(Math.abs(v)), c: ok ? "ok" : "wn" };
};
const dlH = (d) => (d ? `<span class="dl ${d.c}">${esc(d.t)} vs sem. anterior</span>` : "");
const somaEv = (t, ini, fim) =>
  EV()
    .filter((e) => e.tipo == t && e.d >= ini && e.d <= fim)
    .reduce((a, e) => a + (+(t == "compra" ? e.v.total : e.v.valor) || 0), 0);
const dinSem = (fim) => {
  const ini = addD(fim, -6),
    e = somaEv("entrada", ini, fim),
    sd = somaEv("pagou", ini, fim) + somaEv("gasto", ini, fim) + somaEv("compra", ini, fim),
    g = somaEv("aporte", ini, fim);
  return { e, s: sd, g, any: e + sd + g > 0 };
};
const anel = (p, cls, txt) => {
  p = Math.max(0, Math.min(1, p || 0));
  return `<svg class="an" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--bd)" stroke-width="5"/><circle class="${cls}" cx="21" cy="21" r="15.9155" fill="none" stroke-width="5" pathLength="100" stroke-dasharray="${(p * 100).toFixed(1)} 100" transform="rotate(-90 21 21)"/><text x="21" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ti)">${txt}</text></svg>`;
};
const sem = (aba, tit, p, [cls, st], txt, d) =>
  `<button class="pan" data-a="aba" data-v="${aba}" aria-label="${esc(tit)}: ${esc(st)}. Abrir detalhes.">${anel(p, cls, txt)}<b>${esc(tit)}</b><span class="s${cls.slice(2)}">${esc(st)}</span>${dlH(d)}</button>`;
function V_visao() {
  if (MODO == "prev") return V_visao_prev();
  const { fim, dados } = J();
  if (!dados)
    return card(
      "Comece por aqui",
      '<p>Ainda não há registros. Anote uma refeição, um gasto ou uma compra e o panorama aparece aqui.</p><button class="p" data-a="aba" data-v="hoje">Ir para Hoje</button>',
    );
  const X0 = XI(0),
    Lz = lazerMes(X0, NS.eventos, mesDe(fim)),
    q = P == "c" ? ["D", "T", "J"] : [P == 0 ? "D" : "T"],
    S = revisaoSemana(XI, NS.eventos, fim, ps(), q),
    M0 = S.mercado,
    dias = [0, 1, 2, 3, 4, 5, 6].map((i) => addD(S.ini, i));
  const nA = Math.round(
      ps()
        .map(nota7)
        .reduce((a, b) => a + b, 0) / ps().length,
    ),
    fimP = addD(fim, -7),
    SP = revisaoSemana(XI, NS.eventos, fimP, ps(), q),
    nAp = mavg(ps().map((i) => notaSem(i, fimP))),
    dA = nAp == null ? null : dl(nA - nAp, (v) => f(v) + " pts", true),
    dM = SP.mercado.n && M0.n ? dl(M0.gasto - SP.mercado.gasto, (v) => R0(v), false, 1) : null,
    dLz =
      SP.lazer.gasto > 0 || S.lazer.gasto > 0
        ? dl(S.lazer.gasto - SP.lazer.gasto, (v) => R0(v), false, 1)
        : null,
    din = dinSem(fim),
    dinP = dinSem(fimP),
    dDin = ["e", "s", "g"].map((k) => (dinP.any ? dl(din[k] - dinP[k], (v) => R0(v), k != "s", 1) : null)),
    pesos = ps()
      .map((i) => {
        const L = logPeso(NS.snap, EV(), i).filter((x) => x.p);
        if (!L.length) return null;
        const u = L[L.length - 1],
          a = L[L.length - 2];
        return { n: nomeP(i), kg: u.p, d: u.d, dif: a ? +(u.p - a.p).toFixed(2) : null, cm: u.cm || null };
      })
      .filter(Boolean),
    stA =
      nA >= 70
        ? ["an-ok", "Em dia"]
        : nA >= 40
          ? ["an-wn", "Dá para melhorar"]
          : ["an-wn", "Hora de retomar"];
  const M = S.mercado,
    pM = M.orc > 0 ? M.gasto / M.orc : 0,
    stM = !M.n
      ? ["an-nt", "Sem compra na semana"]
      : M.gasto <= M.orc * 1.05
        ? ["an-ok", "Dentro do previsto"]
        : ["an-wn", "Passou do previsto"];
  const lm = q.reduce((a, k) => ({ g: a.g + Lz[k].gasto, l: a.l + Lz[k].lim }), { g: 0, l: 0 }),
    pL = lm.l > 0 ? lm.g / lm.l : 0,
    stL =
      lm.l <= 0
        ? ["an-nt", "Sem limite definido"]
        : pL < 0.85
          ? ["an-ok", "Com folga no mês"]
          : pL <= 1
            ? ["an-wn", "Perto do limite"]
            : ["an-wn", "Passou do limite"];
  const ms = MET.filter((m) => X0.alvos[m[0]]).map(([k]) =>
      Math.max(0, Math.min(1, saldoMeta(X0, NS.eventos, k) / X0.alvos[k])),
    ),
    pm = ms.length ? ms.reduce((a, b) => a + b, 0) / ms.length : 0,
    stm = ms.length
      ? ["an-nt", ms.length + (ms.length > 1 ? " metas com alvo" : " meta com alvo")]
      : ["an-nt", "Defina alvos nas Metas"];
  const tira = (i) => {
    const X = XI(i),
      R_ = dias.map((d) => resumoDia(X, NS.eventos, i, d)),
      r = R_.filter((x) => x.algo).length,
      pr = R_.filter((x) => x.algo && x.prot >= 0.9 * x.meta).length;
    return `<div class="tira" role="img" aria-label="${esc(nomeP(i))}: ${r} de 7 dias com registro, ${pr} com a proteína perto da meta"><span class="tn">${esc(nomeP(i))}</span>${R_.map((x, k) => `<span class="dia ${x.algo ? (x.prot >= 0.9 * x.meta ? "d2" : "d1") : "d0"}"><i></i>${"DSTQQSS"[dow(dias[k])]}</span>`).join("")}</div>`;
  };
  const dest = [];
  for (const i of ps()) {
    const sq = sequencia(XI(i), NS.eventos, i, fim);
    if (sq.atual >= 2) dest.push(`${nomeP(i)}: ${sq.atual} dias seguidos no plano`);
  }
  const sub = EV()
    .filter((e) => e.tipo == "subst" && e.v.economia > 0 && ps().includes(e.perfil))
    .sort((a, b) => b.v.economia - a.v.economia)[0];
  if (sub)
    dest.push(
      `Troca ${sub.v.de[0].split(",")[0]} → ${sub.v.para[0].split(",")[0]}: economiza ${R0(sub.v.economia * 30)} por mês`,
    );
  CARD = {
    din,
    dDin,
    dA,
    dM,
    dLz,
    pesos,
    S,
    nA,
    pM,
    M,
    pL,
    lm,
    pm,
    ms,
    stA,
    stM,
    stL,
    stm,
    dest,
    fim,
    dias,
    tiras: ps().map((i) => ({
      n: nomeP(i),
      r: dias.map((d) => {
        const x = resumoDia(XI(i), NS.eventos, i, d);
        return x.algo ? (x.prot >= 0.9 * x.meta ? 2 : 1) : 0;
      }),
    })),
  };
  return `<section class="c"><h2>Panorama da semana</h2><p class="lead">${esc(S.texto)}</p><small>${br(S.ini)} a ${br(S.fim)}. Toque em um quadro para ver os detalhes.</small></section>
<div class="sem4">${sem("dieta", "Alimentação", nA / 100, stA, nA + "%", dA)}${sem("compras", "Mercado", pM, stM, M.n ? f(pM * 100) + "%" : "—", dM)}${sem("dinheiro", "Lazer do mês", pL, stL, lm.l > 0 ? f(pL * 100) + "%" : "—", dLz)}${sem("metas", "Metas", pm, stm, ms.length ? f(pm * 100) + "%" : "—")}</div>
<section class="c"><h2>Dinheiro da semana</h2>${[
    ["Entrou", "e"],
    ["Saiu", "s"],
    ["Guardou", "g"],
  ]
    .map(([t, k], j) => `<div class="r"><span>${t}</span><b>${R0(din[k])} ${dlH(dDin[j])}</b></div>`)
    .join("")}</section>
${pesos.length ? `<section class="c"><h2>Peso</h2>${pesos.map((p) => `<div class="r"><span>${esc(p.n)}</span><b>${f(p.kg, 1)} kg ${p.dif != null ? `<span class="dl ${p.dif < 0 ? "ok" : p.dif > 0 ? "wn" : ""}">${p.dif < 0 ? "▼ " : p.dif > 0 ? "▲ " : ""}${f(Math.abs(p.dif), 1)} kg</span>` : ""}</b></div>`).join("")}<small>Último peso registrado e variação desde o anterior.</small></section>` : ""}
<section class="c"><h2>Dias da semana</h2>${ps().map(tira).join("")}<small>● proteína perto da meta · ◐ registrou · ○ sem registro</small></section>
${
  dest.length
    ? `<section class="c"><h2>Destaques</h2>${dest
        .slice(0, 3)
        .map((x) => `<p>★ ${esc(x)}</p>`)
        .join("")}</section>`
    : ""
}<button class="p" data-a="cartao" style="width:100%;min-height:52px">Gerar cartão para o WhatsApp</button><small>Dados até ${br(fim)}.</small>`;
}
function V_visao_prev() {
  const X0 = XI(0),
    r = orc(X0),
    cards = [];
  for (const i of ps()) {
    const X = XI(i),
      G = goals(X),
      m = X.menus[i],
      t = sum(X, m),
      C = cover(X, m),
      P_ = X.prof;
    cards.push(
      `<div class="c"><h2>${esc(nomeP(i))} · plano</h2><div class="r"><span>Meta diária</span><b>${f(G.day)} kcal · ${f(G.prot)} g prot</b></div><div class="r"><span>Cardápio padrão</span><b>${f(t.kcal)} kcal · ${f(t.prot)} g</b></div><div class="r"><span>Custo do cardápio</span><b>${R0(t.c)}/dia · ${R0(t.c * 30)}/mês</b></div><div class="r"><span>Cobertura de nutrientes</span><b>${f(C.idx * 100)}%</b></div><div class="r"><span>Peso</span><b>${f(P_.inicial, 1)} kg · −${f(P_.perda, 2)} kg/sem</b></div></div>`,
    );
  }
  return `<p><small>Previsto: o plano como se nada mudasse (cardápio, orçamento e metas configurados), sem usar os registros do cotidiano.</small></p><div class="grade">${cards.join("")}<div class="c"><h2>Dinheiro do mês · plano</h2><div class="r"><span>Renda</span><b>${R0(r.E)}</b></div><div class="r"><span>Gastos fixos</span><b>${R0(r.obr)}</b></div><div class="r"><span>Investimentos</span><b>${R0(r.inv)}</b></div><div class="r"><span>Lazer ${esc(nomeP(0))} · ${esc(nomeP(1))} · juntos</span><b>${R0(limiteLazer(X0).D)} · ${R0(limiteLazer(X0).T)} · ${R0(limiteLazer(X0).J)}</b></div></div></div>`;
}
