/* ---------- render ---------- */
const VIEWS = { hoje: V_hoje, compras: V_compras, dinheiro: V_dinheiro, eu: V_eu };
function view(n) {
  if (n == "undo") return undoBar();
  try {
    return VIEWS[n]();
  } catch (e) {
    console.error(e);
    return '<div class="c"><p>Algo deu errado ao montar esta tela.</p></div>';
  }
}
function setPerfil(p) {
  if ((p === 0 || p === 1) && p !== perfil) {
    perfil = p;
    lsSet(PK, perfil);
    inv();
  }
}
function render() {
  HOST.paint();
}
API.view = view;
API.setPerfil = setPerfil;
API.tema = () => ST.tema;
API.snap = () => ST.snap;
API.nome = (i) => nomes()[i] || ["Diego", "Tamires"][i];
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-a]");
  if (!t) return;
  const a = t.dataset.a,
    d = t.dataset;
  if (a == "aba") {
    HOST.nav("cot", d.v);
  } else if (a == "comi") acaoComi(d.m);
  else if (a == "fecha") {
    fecha();
    SB = null;
    pend = null;
  } else if (a == "ok") confirmaPend();
  else if (a == "desfaz") {
    anula(d.id);
    save();
  } else if (a == "undo") {
    if (UNDO) {
      clearTimeout(UNDO.t);
      anula(UNDO.id);
      UNDO = null;
      ST.tick = {};
      save();
    }
  } else if (a == "exclui") {
    const it = XX().menu[+d.i];
    if (!it) return;
    add("exclui", perfil, { refeicao: it[2], de: [it[0], it[1]], escopo: "hoje" });
    save();
    festa("Removido de hoje");
  } else if (a == "trocar") {
    const it = XX().menu[+d.i];
    abreSub([it[0], it[1]], it[2], +d.i);
  } else if (a == "item") {
    const it = XX().menu[+d.i];
    sheet(
      `<h2>${esc(it[0])}</h2><small>${esc(it[2])} · ${f(it[1])} g</small><label>Gramas de hoje<input id="ig" inputmode="decimal" value="${it[1]}"></label><button class="p mt" style="width:100%" data-a="igsalva" data-i="${d.i}">Ajustar só hoje</button><button class="mt" style="width:100%" data-a="trocar" data-i="${d.i}">Trocar por outro alimento</button><button data-a="fecha" class="mt" style="width:100%">Fechar</button>`,
    );
  } else if (a == "igsalva") {
    const it = XX().menu[+d.i],
      g = lerValor($("#ig").value);
    if (!(g > 0)) return;
    if (g != it[1]) {
      add("subst", perfil, {
        refeicao: it[2],
        de: [it[0], it[1]],
        para: [it[0], g],
        motivo: "ajuste",
        economia: 0,
        escopo: "hoje",
        dNutriente: {},
      });
    }
    fecha();
    save();
  } else if (a == "crit") {
    SB.crit = d.v;
    SB.sel = null;
    if (d.v == "Proteina" || d.v == "Kcal") {
    }
    renderSub();
  } else if (a == "f1") {
    SB.mesmo = d.v == "0" ? 0 : 1;
    SB.sel = null;
    renderSub();
  } else if (a == "f2") {
    SB.preco = SB.preco ? 0 : 1;
    SB.sel = null;
    renderSub();
  } else if (a == "f3") {
    SB.semComido = SB.semComido ? 0 : 1;
    SB.sel = null;
    renderSub();
  } else if (a == "f4") {
    SB.mostrar = SB.mostrar ? 0 : 1;
    SB.sel = null;
    renderSub();
  } else if (a == "modo") {
    SB.modo = d.v;
    SB.sel = null;
    renderSub();
  } else if (a == "subsel") {
    SB.sel = +d.i;
    renderSub();
    setTimeout(() => $("#conf")?.scrollIntoView({ block: "nearest" }), 30);
  } else if (a == "aplica") aplicaSub(d.e);
  else if (a == "fora") abreFora();
  else if (a == "forapick") abreFora(d.n);
  else if (a == "forasalva") {
    const g = lerValor($("#fg").value),
      m = $("#fr").value;
    if (!(g > 0)) return;
    add("foraplano", perfil, { refeicao: m, itens: [[d.n, g]] });
    fecha();
    save();
    festa("Adicionado. Marque quando comer");
  } else if (a == "foracheck") {
    const e = ST.eventos.find((x) => x.id == d.id);
    if (!e) return;
    const on = e.tipo == "refeicao",
      a0 = progresso().s;
    anula(e.id);
    add(
      on ? "foraplano" : "refeicao",
      perfil,
      on
        ? { refeicao: e.v.refeicao, itens: e.v.itens }
        : { refeicao: e.v.refeicao, itens: e.v.itens, planejado: false, parcial: true },
    );
    save();
    if (!on) checaMarcos(a0, e.v.refeicao);
  } else if (a == "descobrir") abreDescobrir();
  else if (a == "descpick") abreDescobrir(d.n);
  else if (a == "descgo") {
    const g = lerValor($("#dg").value);
    if (!(g > 0)) return;
    abreSub([d.n, g], horaRef(), null);
  } else if (a == "foracasa") {
    const fe = A().find((e) => e.tipo == "fora" && e.perfil == perfil && e.d == dia());
    if (fe) anula(fe.id);
    else add("fora", perfil, {}, dia());
    save();
  } else if (a == "falta") abreFalta();
  else if (a == "peso") {
    const p = lerValor($("#pk").value),
      c = lerValor($("#pc").value);
    if (!(p > 0)) return $("#pk").focus();
    add("peso", perfil, { semana: semanaPeso(XX()), kg: p, cintura: c > 0 ? c : null });
    save();
    festa("Peso registrado");
  } else if (a == "okpaid") {
    const i = document.getElementById("pg" + d.k),
      v = lerValor(i.value);
    ST.tick[d.k] = { paid: v };
    save();
  } else if (a == "fin") fin();
  else if (a == "gastei") abreGastei();
  else if (a == "quem") {
    DQ = d.v;
    telaGastei();
  } else if (a == "gsalva") gsalva();
  else if (a == "entrou") abreEntrou();
  else if (a == "quem2") {
    DQ = d.v;
    telaEntrou();
  } else if (a == "esalva") {
    const v = lerValor($("#ev").value);
    if (!(v > 0)) return $("#ev").focus();
    add("entrada", "casal", { quem: DQ, fonte: $("#ef").value.trim().slice(0, 40) || "entrada", valor: v });
    fecha();
    save();
    festa("Entrada anotada");
  } else if (a == "pdflanc") pdfLanc();
  else if (a == "guardei") abreGuardei();
  else if (a == "asalva") asalva();
  else if (a == "paguei") abrePaguei();
  else if (a == "exportar") exportar();
  else if (a == "tema") {
    ST.tema = d.v;
    save();
  } else if (a == "impcfg" || a == "rest") {
    $("#arq").click();
  } else if (a == "bkp") {
    baixa("cotidiano-backup-" + dia() + ".json", { formato: "cotidiano-backup", ver: 1, versao: 1, ST });
  }
});
document.addEventListener("change", (e) => {
  const t = e.target,
    { c, k, i } = t.dataset;
  if (t.id == "am") {
    const av = $("#av"),
      id = idealMeta(t.value),
      old = +av.dataset.ideal || 0,
      cur = lerValor(av.value) || 0;
    if (!cur || Math.abs(cur - old) < 0.01) {
      av.value = id > 0 ? f(id, 2).replace(/\./g, "") : "";
    }
    av.dataset.ideal = id;
    $("#avh").textContent = id > 0 ? "Valor ideal do mês: " + R(id) + " (você pode mudar)" : "";
    return;
  }
  if (t.id == "arq" && t.files[0]) {
    lerArquivo(t.files[0]);
    t.value = "";
  }
  if (c == "tick") {
    if (t.checked) {
      const x = today_list(XX())
        .flat()
        .find((y) => y.k == k);
      ST.tick[k] = { paid: x && x.c != null ? +x.c.toFixed(2) : null };
      try {
        navigator.vibrate && navigator.vibrate(12);
      } catch (_) {}
    } else delete ST.tick[k];
    save();
  }
  if (c == "paid") {
    ST.tick[k] = { paid: lerValor(t.value) };
    if (!locked)
      try {
        localStorage.setItem(KEY, JSON.stringify(ST));
      } catch (_) {}
  }
  if (c == "nutk") {
    SB.nutK = t.value;
    SB.sel = null;
    renderSub();
  }
  if (c == "nome") {
    const v = t.value.trim().slice(0, 20);
    if (v) {
      ST.snap.names[+i] = v;
      save();
    }
  }
  if (c == "pago") {
    if (t.checked) {
      add("pagou", "casal", { tipo: t.dataset.t, nome: t.dataset.n, valor: +t.dataset.v });
      save();
      abrePaguei();
    } else if (t.dataset.id) {
      anula(t.dataset.id);
      save();
      abrePaguei();
    }
  }
});
document.addEventListener("input", (e) => {
  const q = e.target.dataset?.q;
  if (q) {
    const l = $("#bl");
    if (l) l.innerHTML = buscaLista(e.target.value, q);
  }
});
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-a=precopick]");
  if (!t) return;
  const n = t.dataset.n,
    p = price(XX(), n);
  sheet(
    `<h2>${esc(n)}</h2><small>Preço atual: ${R(p.v)} por ${f(p.e)} g</small><div class="f"><label>Preço (R$)<input id="pp" inputmode="decimal"></label><label>Embalagem (g)<input id="pe" inputmode="decimal" value="${p.e || 1000}"></label></div><button class="p mt" style="width:100%" data-a="precosalva" data-n="${esc(n)}">Salvar preço</button><button data-a="fecha" class="mt" style="width:100%">Cancelar</button>`,
  );
});
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-a=precosalva]");
  if (!t) return;
  const p = lerValor($("#pp").value),
    g = lerValor($("#pe").value);
  if (!(p > 0 && g > 0)) return;
  add("preco", "casal", { alimento: t.dataset.n, preco: p, embalagemG: g });
  fecha();
  save();
  festa("Preço atualizado");
});
D.addEventListener("close", () => {
  SB = null;
});
carrega();
render();
if (!("serviceWorker" in navigator)) {
}

const H_ = {
  key: KEY,
  cfgPut: () => HOST.cfgPut(),
  eventos: () => ST.eventos,
  merge: (ev) => {
    const m = mescla(ST.eventos, ev);
    if (m.novos) {
      ST.eventos = m.eventos;
      save();
    }
    return m.novos;
  },
  cfgGet: (s) => tratar(s),
  cfgApply: (b) => {
    const s = b && (b.snapshot || b);
    if (!s || !validaSnap(s) || (s.cfgT || "") <= (ST.snap.cfgT || "")) return;
    const o = ST.snap,
      n = JSON.parse(JSON.stringify(s));
    n.est = o.est;
    n.t = o.t;
    if (n.orc && n.orc.meta && o.orc && o.orc.meta)
      for (const k in n.orc.meta) if (o.orc.meta[k] && n.orc.meta[k]) n.orc.meta[k][0] = o.orc.meta[k][0];
    ST.snap = n;
    save();
  },
};
SYNC.init(H_);
API.H = H_;
