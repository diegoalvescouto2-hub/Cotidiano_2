/* ---------- AJUSTES, BACKUP E PLANILHA ---------- */
function V_ajustes() {
  const u = lsGet(BK),
    dd = u ? diasEntre(u, hoje()) : null;
  return (
    hero("Ajustes", "<small>Backup, configuração e planilha</small>") +
    (stored ? "" : '<p class="al">Este navegador não permite salvar. Exporte antes de fechar.</p>') +
    `${SYNC.card()}
<div class="c"><h2>Configuração e backup</h2><div class="f"><button data-a="cfgx">Exportar configuração</button><button data-a="cfgi">Importar configuração</button><button data-a="bkp">Backup completo</button><button data-a="rest">Restaurar backup</button></div><small>${u ? "Último backup: " + br(u) : "Nenhum backup baixado ainda."}</small>${dd == null || dd >= 7 ? '<p class="bk2" role="status">Faz mais de 7 dias sem backup.</p>' : ""}<small>Aceita configuração do cotidiano, do Resumo, backup deste app e backup do painel antigo.</small><input type="file" id="arq" accept=".json,application/json" aria-label="Arquivo de configuração ou backup"></div>
<div class="c"><h2>Planilha</h2><div class="f"><button data-a="exp">Baixar relatório (.xlsx)</button><button data-a="imp">Importar planilha</button></div><input type="file" id="xl" accept=".xlsx" aria-label="Planilha .xlsx"></div>
<div class="c"><button data-a="reset" style="width:100%">Restaurar configuração padrão</button></div>`
  );
}
function baixa(nome, txt, tipo) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([txt], { type: tipo || "application/json" }));
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const expCfg = () => baixa("configuracao-" + hoje() + ".json", JSON.stringify(cfgObj()));
function baixarBackup() {
  baixa(
    "painel-backup-" + hoje() + ".json",
    JSON.stringify({ formato: "configurador-backup", versao: 1, tema: ST.tema, snapshot: cfgObj() }),
  );
  lsSet(BK, hoje());
  render();
}
/* lê configuração, backup do app, backup do painel antigo ou o que veio da nuvem; pede confirmação antes de trocar */
function tratar(o, nuvem) {
  if (!o || typeof o != "object") return aviso("Arquivo não reconhecido.");
  if (o.formato == FORMATO)
    return aviso(
      "Este arquivo tem registros do dia a dia. Importe no cotidiano ou no Resumo: aqui só entra configuração.",
    );
  let s = null,
    tx = "Substituir cardápios, preços, lista da casa, metas e orçamento pelos deste arquivo?";
  if (o.orc && o.p2 && Array.isArray(o.menu) && Array.isArray(o.house)) {
    try {
      s = snapDeBackup(o);
    } catch (e) {}
    tx = "Backup do painel antigo reconhecido. Substituir a configuração atual pelos dados dele?";
  } else {
    const c = o.snapshot || o;
    if (c && (c.formato == "painel-config" || validaSnap(c))) {
      if (!validaSnap(c)) return aviso("Configuração incompleta.");
      if ((c.ver || c.versao || 1) > 1) return aviso("Configuração de uma versão mais nova. Atualize o app.");
      s = c;
    }
  }
  if (!s || !validaSnap(s))
    return aviso(
      "Arquivo não reconhecido. Use uma configuração exportada pelo cotidiano, pelo Resumo ou por este configurador, ou o backup do painel antigo.",
    );
  if (nuvem) tx = "Substituir a configuração deste aparelho pela que está na nuvem?";
  pend = { s, tema: o.formato == "configurador-backup" ? o.tema : null };
  sheet(
    `<p>${esc(tx)}</p><div class="f"><button class="p" data-a="okimp">Sim, substituir</button><button data-a="fecha">Cancelar</button></div>`,
  );
}
function confirmaImp() {
  if (!pend) return;
  const p = pend;
  pend = null;
  const n = clone(p.s);
  delete n.cfgT;
  n.alvos = limpa(n.alvos);
  ST.snap = garante(n);
  if (p.tema) ST.tema = p.tema;
  fecha();
  save();
  festa("Importado");
}
function lerArquivo(file) {
  const r = new FileReader();
  r.onload = () => {
    let o;
    try {
      o = JSON.parse(r.result);
    } catch (e) {
      return aviso("Arquivo não reconhecido (não é um .json válido).");
    }
    tratar(o);
  };
  r.onerror = () => aviso("Não consegui ler o arquivo.");
  r.readAsText(file);
}
function exportX() {
  if (!window.XLSX) return aviso("A biblioteca de planilha não carregou.");
  const s = SN(),
    r = orc(XX()),
    wb = XLSX.utils.book_new(),
    add = (n, a) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(a), n);
  add("Cardapio", [["Alimento", "Gramas", "Refeição"], ...s.menu0]);
  add("Precos", [
    ["Alimento", "Produto", "Preço manual", "Embalagem (g)", "Rendimento"],
    ...Object.entries(s.prices).map(([n, p]) => [n, p.o, p.p, p.e, p.r]),
  ]);
  add("Orcamento", [
    ["Produto", "Categoria", "Valor unit.", "Quant.", "Período", "Peso unid. (g)"],
    ...s.house,
  ]);
  add("Acompanhamento", [["Semana", "Peso (kg)", "Cintura (cm)"], ...s.log[0].map((x) => [x.w, x.p, x.cm])]);
  const L = [
    ["Entradas", r.E],
    ["Mérito Tamires", r.merT],
    ["Mérito Diego", r.merD],
    ["Reserva de emergência", r.res],
    ["Saúde", r.sau],
    ["Líquido 1", r.l1],
    ["Assinaturas", r.ass],
    ["Água", r.agua],
    ["Dívidas", r.div],
    ["Internet", r.internet],
    ["Remédio Diego", r.remedio],
    ["Passagem", r.passagem],
    ["Mercado", r.merc],
    ["Roupas novas", r.roupas],
    ["Aluguel", r.aluguel],
    ["Líquido 2", r.l2],
    ["Imprevistos", r.imp],
    ["Líquido 3", r.l3],
    ["Educação Tamires", r.eduT],
    ["Educação Diego", r.eduD],
    ["Casa nova", r.ncasa],
    ["Viagem", r.viag],
    ["Casamento", r.casam],
    ["Oportunidades", r.oport],
    ["Apoio de objetivos", r.apoio],
    ["Aposentadoria", r.apos],
    ["Líquido 4", r.l4],
    ["Lazer D", r.ld],
    ["Lazer T", r.lt],
    ["Lazer D&T", r.ldt],
  ];
  add("Financas", [
    ["Chave", "JSON"],
    ["orc", JSON.stringify(s.orc)],
  ]);
  add("Resumo_Financas", [["Linha", "Valor (R$)"], ...L.map(([a, b]) => [a, Math.round(b * 100) / 100])]);
  add("Perfil_Metas", [
    ["Chave", "JSON"],
    ["prof", JSON.stringify(s.prof0)],
    ["metas", JSON.stringify(s.metas[0])],
    ["dias", s.days],
    ["nome", s.names[0]],
    ["freq", s.freq[0]],
    [
      "p2",
      JSON.stringify({
        menu: s.menu1,
        prof: s.prof1,
        metas: s.metas[1],
        name: s.names[1],
        freq: s.freq[1],
        log: s.log[1],
      }),
    ],
    ["estoque", JSON.stringify(s.est.stock)],
    ["compra", s.est.bought],
    ["itens", JSON.stringify(s.est.hb)],
    ["dieta", JSON.stringify(s.est.db)],
    ["alvos", JSON.stringify(s.alvos)],
  ]);
  try {
    const b = new Blob([XLSX.write(wb, { type: "array", bookType: "xlsx" })]),
      a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = "painel-nutricao.xlsx";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (e) {
    aviso("Exportação não concluída.");
  }
}
async function importX(file) {
  try {
    const wb = XLSX.read(await file.arrayBuffer()),
      get = (n) => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: null }).slice(1),
      m = Object.fromEntries(get("Perfil_Metas")),
      s = clone(ST.snap);
    s.menu0 = get("Cardapio")
      .filter((r) => FOOD[r[0]] && num(r[1]) != null)
      .map((r) => [r[0], num(r[1]), r[2]]);
    s.prices = Object.fromEntries(get("Precos").map((r) => [r[0], { o: r[1], p: r[2], e: r[3], r: r[4] }]));
    s.house = get("Orcamento").map((r) => [
      String(r[0]),
      String(r[1]),
      num(r[2]),
      num(r[3]),
      String(r[4] || "Mensal"),
      num(r[5]),
    ]);
    s.log[0] = get("Acompanhamento").map((r) => ({ w: r[0], p: r[1], cm: r[2] }));
    s.prof0 = JSON.parse(m.prof);
    s.metas[0] = JSON.parse(m.metas);
    s.days = +m.dias || s.days;
    s.names[0] = m.nome || s.names[0];
    s.freq[0] = +m.freq || 1;
    s.est = {
      stock: JSON.parse(m.estoque || "{}"),
      hb: JSON.parse(m.itens || "{}"),
      db: JSON.parse(m.dieta || "{}"),
      bought: m.compra || null,
    };
    if (m.alvos) s.alvos = JSON.parse(m.alvos);
    if (m.p2) {
      const p = JSON.parse(m.p2);
      s.menu1 = p.menu || s.menu1;
      s.prof1 = p.prof || s.prof1;
      s.metas[1] = p.metas || s.metas[1];
      s.names[1] = p.name || s.names[1];
      s.freq[1] = p.freq ?? s.freq[1];
      s.log[1] = p.log || s.log[1];
    }
    if (wb.Sheets.Financas) {
      const q = Object.fromEntries(get("Financas"));
      if (q.orc) s.orc = { ...s.orc, ...JSON.parse(q.orc) };
    }
    if (!validaSnap(s)) throw 0;
    pend = { s };
    sheet(
      '<p>Planilha reconhecida. Substituir a configuração atual pelos dados dela?</p><div class="f"><button class="p" data-a="okimp">Sim, substituir</button><button data-a="fecha">Cancelar</button></div>',
    );
  } catch (e) {
    aviso("Arquivo não reconhecido. Use um .xlsx baixado por este app.");
  }
}
