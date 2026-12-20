/* ---------- EU ---------- */
const exportavel = () => ({
  formato: FORMATO,
  versao: VERSAO,
  exportadoEm: agoraISO(),
  perfis: nomes(),
  eventos: ST.eventos,
  snapshot: ST.snap,
});
function baixa(nome, obj) {
  const b = new Blob([JSON.stringify(obj)], { type: "application/json" }),
    a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = nome;
  document.body.append(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(a.href);
  }, 500);
}
function exportar() {
  const n = novosDesdeExport();
  baixa("registros-" + dia() + ".json", exportavel());
  ST.ult = { t: agoraISO(), n: ST.eventos.length };
  save();
  festa(`Exportado: ${ST.eventos.length} registros`);
}
const novosDesdeExport = () => (ST.ult ? ST.eventos.filter((e) => e.t > ST.ult.t).length : ST.eventos.length);
function V_eu() {
  const X = XX(),
    { lista, seq } = conquistas(X, ST.eventos, perfil),
    n = novosDesdeExport(),
    ult = ST.ult ? br(ST.ult.t.slice(0, 10)) : "nunca",
    dd = diasEntre(ST.ult?.t?.slice(0, 10) || ST.ini, dia());
  return `<header class="hero"><h1>Eu · ${esc(nomeP(perfil))}</h1><b class="big">${seq.atual} ${seq.atual == 1 ? "dia" : "dias"}</b><small>de sequência · melhor: ${seq.melhor}</small></header>
${locked ? '<p class="al">Os dados salvos neste aparelho são de uma versão mais nova do app. Nada será sobrescrito: atualize o app.</p>' : ""}${stored ? "" : '<p class="al">Este navegador não permite salvar. Exporte antes de fechar.</p>'}
<div class="c"><h2>Registros</h2><p><b>${n}</b> registro${n == 1 ? "" : "s"} novo${n == 1 ? "" : "s"} desde a última exportação<br><small>Última exportação: ${ult} · total de ${ST.eventos.length} registros</small></p>${dd > 5 ? '<p class="bk2">Faz mais de 5 dias sem exportar.</p>' : ""}<button class="p comi" data-a="exportar">Exportar registros</button><small>Leve o arquivo .json para a nave-mãe.</small></div>
<div class="c"><h2>Conquistas</h2><div class="selo">${lista.map((b) => `<div class="${b.ok ? "" : "nao"}"><b>${b.ok ? "★" : "☆"} ${esc(b.t)}</b><small>${esc(b.d)}</small></div>`).join("")}</div></div>
<div class="c"><h2>Resumo da semana</h2>${mensagemDomingo(X, ST.eventos, perfil, dia())
    .map((t) => `<p>${esc(t)}</p>`)
    .join("")}</div>
<div class="c"><h2>Perfis e tema</h2><div class="f"><label>Perfil 1<input data-c="nome" data-i="0" value="${esc(nomeP(0))}" maxlength="20"></label><label>Perfil 2<input data-c="nome" data-i="1" value="${esc(nomeP(1))}" maxlength="20"></label></div><div class="seg" role="group" aria-label="Tema">${[
    ["auto", "Automático"],
    ["light", "Claro"],
    ["dark", "Escuro"],
  ]
    .map(
      ([v, t]) =>
        `<button data-a="tema" data-v="${v}" class="${ST.tema == v ? "on" : ""}" aria-pressed="${ST.tema == v}">${t}</button>`,
    )
    .join("")}</div></div>
${SYNC.card()}<div class="c"><h2>Importar de outro aparelho</h2><button data-a="impcfg" style="width:100%">Importar configuração ou registros</button><small>Aceita a configuração do Resumo, o backup do painel antigo e arquivos de registros de outro aparelho.</small><div class="f mt"><button data-a="bkp">Backup completo</button><button data-a="rest">Restaurar backup</button></div><input type="file" id="arq" accept=".json,application/json"></div>`;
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
function tratar(o) {
  if (!o || typeof o != "object") return aviso("Arquivo não reconhecido.");
  const v = o.versao || o.ver || 1;
  if (o.formato == "cotidiano-backup") {
    if (v > VERSAO) return aviso("Backup de uma versão mais nova. Atualize o app antes de restaurar.");
    pend = { k: "bkp", o };
    return sheet(
      `<p>Substituir TUDO neste aparelho pelo backup (${(o.ST?.eventos || []).length} registros)?</p><button class="p" data-a="ok">Sim, restaurar</button> <button data-a="fecha">Cancelar</button>`,
    );
  }
  if (o.formato == FORMATO) {
    if (v > VERSAO) return aviso("Este arquivo é de uma versão mais nova do formato. Atualize o app.");
    const m = mescla(ST.eventos, Array.isArray(o.eventos) ? o.eventos : []);
    ST.eventos = m.eventos;
    save();
    return aviso(
      `Registros importados: ${m.novos} novo${m.novos == 1 ? "" : "s"} (os repetidos foram ignorados).`,
    );
  }
  if (o.orc && o.p2 && Array.isArray(o.menu) && Array.isArray(o.house)) {
    pend = { k: "cfg", snap: snapDeBackup(o), pesos: true };
    return sheet(
      `<p>Backup do painel antigo reconhecido. Usar o cardápio, preços, lista da casa, metas e orçamento dele? Seus registros são mantidos.</p><button class="p" data-a="ok">Sim, importar</button> <button data-a="fecha">Cancelar</button>`,
    );
  }
  const s = o.snapshot || o;
  if (s.formato == "painel-config" || validaSnap(s)) {
    if (!validaSnap(s)) return aviso("Configuração incompleta.");
    if ((s.ver || 1) > 1) return aviso("Configuração de uma versão mais nova. Atualize o app.");
    pend = { k: "cfg", snap: s };
    return sheet(
      `<p>Substituir a configuração (cardápios, preços, lista da casa, metas e orçamento)? Seus registros são mantidos.</p><button class="p" data-a="ok">Sim, importar</button> <button data-a="fecha">Cancelar</button>`,
    );
  }
  aviso(
    "Arquivo não reconhecido. Use um .json exportado pelo Resumo, pelo cotidiano ou o backup do painel antigo.",
  );
}
function confirmaPend() {
  if (!pend) return;
  const p = pend;
  pend = null;
  if (p.k == "bkp") {
    ST = p.o.ST;
    ST.eventos = ST.eventos || [];
    ST.tick = ST.tick || {};
  } else {
    ST.snap = p.snap;
    if (p.pesos) {
      ST.eventos = mescla(ST.eventos, eventosDePeso(p.snap, dia())).eventos;
    }
  }
  fecha();
  save();
  festa("Importado");
  HOST.espalha("cotidiano");
}
