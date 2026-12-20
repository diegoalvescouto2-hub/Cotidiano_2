/* ---------- DADOS ---------- */
function bake() {
  const now = agoraISO(),
    X0 = buildX(NS.snap, NS.eventos, 0, hoje()),
    s = JSON.parse(JSON.stringify(NS.snap)),
    ev = ativos(NS.eventos);
  s.menu0 = X0.menus[0].map((x) => [...x]);
  s.menu1 = X0.menus[1].map((x) => [...x]);
  s.prices = X0.prices;
  s.house = X0.house;
  for (const [k] of MET) if (s.orc.meta[k]) s.orc.meta[k][0] = +saldoMeta(X0, NS.eventos, k).toFixed(2);
  s.est = { stock: X0.stock, hb: X0.hb, bought: X0.bought, db: X0.db, t: now };
  s.t = now;
  s.formato = "painel-config";
  s.versao = 1;
  s.ver = 1;
  return s;
}
const baixa = (n, o) => {
  const b = new Blob([JSON.stringify(o)], { type: "application/json" }),
    a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = n;
  document.body.append(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(a.href);
  }, 500);
};
function V_dados() {
  const ev = NS.eventos,
    n = (t) => ev.filter((e) => e.tipo == t).length,
    pp = (i) => ev.filter((e) => e.perfil === i).length,
    ds = ev.map((e) => e.d).sort();
  return `<div class="grade"><div class="c"><h2>Importar</h2><button class="p" style="width:100%;min-height:56px" data-a="impreg">Importar registros (um ou vários .json)</button><small>Pode importar de vários aparelhos. Registros repetidos são ignorados, então importar o mesmo arquivo duas vezes não duplica nada.</small><button class="mt" style="width:100%" data-a="impold">Importar backup do painel antigo</button><input type="file" id="arq" multiple accept=".json,application/json"><div id="res"></div></div>
<div class="c"><h2>Situação</h2><div class="r"><span>Registros</span><b>${ev.length}</b></div><div class="r"><span>${esc(nomeP(0))}</span><b>${pp(0)}</b></div><div class="r"><span>${esc(nomeP(1))}</span><b>${pp(1)}</b></div><div class="r"><span>Casal</span><b>${pp("casal")}</b></div><div class="r"><span>Período</span><b>${ds.length ? br(ds[0]) + " a " + br(ds[ds.length - 1]) : "—"}</b></div><div class="r"><span>Refeições · compras · lançamentos</span><b>${n("refeicao")} · ${n("compra")} · ${["gasto", "entrada", "aporte", "pagou"].reduce((s, t) => s + n(t), 0)}</b></div></div>
${SYNC.card()}<div class="c"><h2>Exportar</h2><button class="p" style="width:100%" data-a="cfg">Configuração para o cotidiano</button><small>Cardápios, preços, lista da casa, metas e orçamento, já com o estoque e os saldos de hoje.</small><div class="f mt"><button data-a="bkp">Backup do Resumo</button><button data-a="rest">Restaurar</button></div><button class="mt" style="width:100%" data-a="xlsx">Relatório do mês (.xlsx)</button></div>
<div class="c"><h2>Apagar dados</h2><button data-a="limpa" style="width:100%">Apagar registros desta nave</button><small>A configuração é mantida.</small></div></div>${locked ? '<p class="al">Há dados de uma versão mais nova do app neste navegador. Nada será sobrescrito.</p>' : ""}${stored ? "" : '<p class="al">Este navegador não permite salvar. Exporte um backup antes de fechar.</p>'}`;
}
function lerArqs(files) {
  const out = [];
  let i = 0;
  const prox = () => {
    if (i >= files.length) {
      fimImp(out);
      return;
    }
    const f_ = files[i++],
      r = new FileReader();
    r.onload = () => {
      try {
        out.push(trata(JSON.parse(r.result), f_.name));
      } catch (e) {
        out.push({ nome: f_.name, erro: "não é um .json válido" });
      }
      prox();
    };
    r.onerror = () => {
      out.push({ nome: f_.name, erro: "não consegui ler" });
      prox();
    };
    r.readAsText(f_);
  };
  prox();
}
function trata(o, nome) {
  if (!o || typeof o != "object") return { nome, erro: "formato não reconhecido" };
  const v = o.versao || o.ver || 1;
  if (o.formato == "nave-backup") {
    if (v > 1) return { nome, erro: "versão do backup mais nova que este app" };
    pend = { k: "bkp", o };
    return { nome, msg: "backup da nave: confirme abaixo para restaurar", pend: 1 };
  }
  if (o.formato == FORMATO) {
    if (v > VERSAO) return { nome, erro: "versão do formato mais nova que este app. Atualize o Resumo." };
    const m = mescla(NS.eventos, Array.isArray(o.eventos) ? o.eventos : []);
    NS.eventos = m.eventos;
    const rep = (Array.isArray(o.eventos) ? o.eventos.length : 0) - m.novos;
    let extra = "";
    if (o.snapshot && validaSnap(o.snapshot) && (o.snapshot.t || "") > (NS.snap.t || "")) {
      NS.snap = { ...o.snapshot, names: o.snapshot.names || o.perfis || NS.snap.names };
      extra = " · configuração mais recente adotada";
    }
    return { nome, msg: `${m.novos} novos, ${rep} repetidos${extra}` };
  }
  if (o.orc && o.p2 && Array.isArray(o.menu)) {
    NS.snap = snapDeBackup(o);
    const m = mescla(NS.eventos, eventosDePeso(NS.snap, hoje()));
    NS.eventos = m.eventos;
    return { nome, msg: `backup do painel antigo: configuração aproveitada e ${m.novos} pesagens` };
  }
  const s = o.snapshot || o;
  if (validaSnap(s)) {
    NS.snap = s;
    return { nome, msg: "configuração importada" };
  }
  return { nome, erro: "formato não reconhecido" };
}
function fimImp(L) {
  CXS = {};
  save();
  $("#res").innerHTML =
    `<div class="c" style="background:var(--sf)">${L.map((x) => `<p>${esc(x.nome)}<br><small class="${x.erro ? "negc" : ""}">${x.erro ? "Erro: " + esc(x.erro) : esc(x.msg)}</small></p>`).join("")}${pend ? '<button class="p" data-a="okbkp">Restaurar backup</button>' : ""}</div>`;
}
function xlsx() {
  if (!window.XLSX)
    return aviso(
      "A biblioteca de planilhas não carregou (precisa de internet na primeira abertura). Os demais recursos funcionam offline.",
    );
  const ev = EV(),
    mes = mesDe(J().fim),
    wb = XLSX.utils.book_new();
  const dd = [];
  for (const i of [0, 1])
    for (const x of dadosDieta(i).filter((x) => mesDe(x.d) == mes))
      dd.push({
        Data: x.d,
        Perfil: nomeP(i),
        Kcal: Math.round(x.s.kcal),
        "Proteína (g)": +x.s.prot.toFixed(1),
        "Custo (R$)": +x.s.c.toFixed(2),
        "Meta kcal": Math.round(x.G.day),
        "Meta prot (g)": +x.G.prot.toFixed(1),
      });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dd.length ? dd : [{}]), "Dieta");
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      ev
        .filter((e) => e.tipo == "compra" && mesDe(e.d) == mes)
        .flatMap((e) =>
          (e.v.itens || []).map((i) => ({ Data: e.d, Item: i.nome, Qtd: i.qtd, "Pago (R$)": i.valorPago })),
        )
        .concat([{}])
        .slice(0, 5000),
    ),
    "Compras",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      ev
        .filter((e) => ["gasto", "entrada", "aporte", "pagou"].includes(e.tipo) && mesDe(e.d) == mes)
        .map((e) => ({
          Data: e.d,
          Tipo: e.tipo,
          Detalhe: e.v.descricao || e.v.fonte || e.v.meta || e.v.nome || "",
          Valor: e.v.valor,
        })),
    ),
    "Dinheiro",
  );
  XLSX.writeFile(wb, "relatorio-" + mes + ".xlsx");
}
const aviso = (t) => {
  D.innerHTML = `<p>${esc(t)}</p><button class="p" data-a="fecha">Ok</button>`;
  D.showModal();
};
