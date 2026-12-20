/* ---------- DINHEIRO ---------- */
const QN = { D: "Diego", T: "Tamires", J: "Juntos" };
function V_dinheiro() {
  const X = XX(),
    mes = mesDe(dia()),
    Lz = lazerMes(X, ST.eventos, mes),
    r = orc(X),
    ult = A()
      .filter((e) => ["gasto", "entrada", "aporte", "pagou"].includes(e.tipo))
      .slice(-5)
      .reverse();
  const nm = (k) => (k == "D" ? nomeP(0) : k == "T" ? nomeP(1) : "Juntos"),
    barra = (k) => {
      const z = Lz[k],
        rest = z.lim - z.gasto,
        pc = z.lim > 0 ? Math.min(100, (z.gasto / z.lim) * 100) : z.gasto > 0 ? 100 : 0;
      return `<div class="r"><span>${esc(nm(k))}</span><b class="${rest < 0 ? "neg" : ""}">${rest >= 0 ? "resta " + R0(rest) : "passou " + R0(-rest)}</b></div><div class="bar" role="progressbar" aria-label="Lazer ${esc(nm(k))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.floor(pc)}"><i style="width:${pc}%"></i></div><small>${R0(z.gasto)} de ${R0(z.lim)}</small>`;
    };
  const desc = (e) =>
    e.tipo == "gasto"
      ? [`${QN[e.v.quem] || ""} gastou`, e.v.descricao || e.v.categoria, -e.v.valor]
      : e.tipo == "entrada"
        ? ["Entrou", e.v.fonte, e.v.valor]
        : e.tipo == "aporte"
          ? ["Guardou", (MET.find((m) => m[0] == e.v.meta) || [, e.v.meta])[1], e.v.valor]
          : ["Pagou", e.v.nome, -e.v.valor];
  return `<header class="hero"><h1>Dinheiro</h1><b class="big">${R0(Math.max(0, r.l4 + r.merD + r.merT))}</b><small>para lazer e mérito no mês (planejado)</small></header>
<div class="g2 big4"><button class="p" data-a="gastei">+ Gastei</button><button data-a="entrou">+ Entrou</button><button data-a="guardei">+ Guardei</button><button data-a="paguei">Paguei</button></div>
<div class="c"><h2>Lazer de ${["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"][+mes.slice(5) - 1]}</h2>${barra("D")}${barra("T")}${barra("J")}</div>
<div class="c"><h2>Últimos lançamentos</h2><button data-a="pdflanc" style="width:100%;margin-bottom:8px">Gerar PDF de todos os lançamentos</button>${
    ult
      .map((e) => {
        const [a, b, v] = desc(e);
        return `<div class="r"><span>${esc(a)} · ${esc(b)}<br><small>${br(e.d)}</small></span><b class="${v < 0 ? "negc" : "pos"}">${R(Math.abs(v))}</b><button data-a="desfaz" data-id="${esc(e.id)}" aria-label="Desfazer lançamento">×</button></div>`;
      })
      .join("") || "<small>Nada lançado ainda. Comece pelo “+ Gastei”.</small>"
  }</div>`;
}
const segQ = (q) =>
  `<div class="seg" role="group" aria-label="Quem">${["D", "T", "J"].map((k) => `<button data-a="quem" data-v="${k}" class="${q == k ? "on" : ""}" aria-pressed="${q == k}">${k == "J" ? "Juntos" : esc(nomeP(k == "D" ? 0 : 1))}</button>`).join("")}</div>`;
let DQ = "D";
function abreGastei() {
  DQ = perfil == 0 ? "D" : "T";
  telaGastei();
}
function telaGastei() {
  sheet(
    `<h2>Gastei</h2>${segQ(DQ)}<label>Valor (R$)<input id="gv" inputmode="decimal" autofocus></label><label>Descrição<input id="gd" maxlength="60" placeholder="ex.: cinema"></label><label>Categoria<select id="gc"><option>Lazer</option><option>Pessoal</option><option>Outros</option></select></label><button class="p mt" style="width:100%" data-a="gsalva">Salvar</button><button data-a="fecha" class="mt" style="width:100%">Cancelar</button>`,
  );
}
function gsalva() {
  const v = lerValor($("#gv").value);
  if (!(v > 0)) return $("#gv").focus();
  const q = DQ;
  add("gasto", q == "J" ? "casal" : q == "D" ? 0 : 1, {
    quem: q,
    valor: v,
    descricao: $("#gd").value.trim().slice(0, 60),
    categoria: $("#gc").value,
  });
  fecha();
  save();
  const z = lazerMes(XX(), ST.eventos, mesDe(dia()))[q],
    r = z.lim - z.gasto;
  festa(r >= 0 ? `Anotado. Ainda resta ${R0(r)} de lazer` : "Anotado. Mês que vem a gente reequilibra");
}
function abreEntrou() {
  DQ = perfil == 0 ? "D" : "T";
  telaEntrou();
}
function telaEntrou() {
  sheet(
    `<h2>Entrou dinheiro</h2><div class="seg" role="group">${["D", "T"].map((k) => `<button data-a="quem2" data-v="${k}" class="${DQ == k ? "on" : ""}" aria-pressed="${DQ == k}">${esc(nomeP(k == "D" ? 0 : 1))}</button>`).join("")}</div><label>Fonte<input id="ef" maxlength="40" placeholder="ex.: salário"></label><label>Valor (R$)<input id="ev" inputmode="decimal"></label><button class="p mt" style="width:100%" data-a="esalva">Salvar</button><button data-a="fecha" class="mt" style="width:100%">Cancelar</button>`,
  );
}
