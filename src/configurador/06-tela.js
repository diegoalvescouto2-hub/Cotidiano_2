/* ---------- tela ---------- */
const VIEWS = { cardapio: V_cardapio, precos: V_precos, perfil: V_perfil, orcamento: V_orc, ajustes: V_ajustes };
function view(n) {
  try {
    return VIEWS[n]();
  } catch (e) {
    console.error(e);
    return '<div class="c"><p>Algo deu errado ao montar esta tela.</p></div>';
  }
}
function setPerfil(p) {
  if ((p === 0 || p === 1) && p !== pf) {
    pf = p;
    lsSet(PK, pf);
  }
}
function render() {
  HOST.paint();
}
API.view = view;
API.setPerfil = setPerfil;
API.tema = () => ST.tema;
API.snap = cfgObj;
API.nome = (i) => SN().names[i] || ["Diego", "Tamires"][i];
API.aplica = (s) => {
  const n = clone(s);
  delete n.cfgT;
  n.alvos = limpa(n.alvos);
  ST.snap = garante(n);
  save();
};
document.addEventListener(
  "toggle",
  (e) => {
    const d = e.target;
    if (d.tagName == "DETAILS" && d.dataset.k) OPEN[d.dataset.k] = d.open;
  },
  true,
);
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-a]");
  if (!t) return;
  const a = t.dataset.a,
    d = t.dataset,
    i = +d.i,
    s = SN();
  if (a == "aba") {
    HOST.nav("conf", d.v);
  } else if (a == "fecha") {
    fecha();
    pend = null;
  } else if (a == "add") {
    cur = { m: d.m, g: 100 };
    foodForm();
  } else if (a == "edit") {
    const x = MN()[i];
    cur = { i, n: x[0], g: x[1], m: x[2] };
    foodForm();
  } else if (a == "gfind") {
    abreFalta(d.k);
  } else if (a == "fmodo") {
    FSEL.modo = d.v;
    lsSet("configurador-fmodo", d.v);
    fxAtualiza();
  } else if (a == "fpick") {
    cur = { m: MEALS.includes("Lanche") ? "Lanche" : MEALS[0], n: d.n, g: porc(d.n), esc: 1, k: FSEL.k };
    foodForm();
  } else if (a == "pickf") {
    cur.n = d.n;
    cur.g = lerValor($("#gr").value);
    if ($("#fm")) cur.m = $("#fm").value;
    foodForm();
  } else if (a == "ok") {
    const g = lerValor($("#gr").value);
    if (!cur.n || !g) return;
    const x = [cur.n, g, cur.esc && $("#fm") ? $("#fm").value : cur.m],
      L = MN();
    cur.i == null ? L.push(x) : (L[cur.i] = x);
    fecha();
    save();
  } else if (a == "del") {
    MN().splice(cur.i, 1);
    fecha();
    save();
  } else if (a == "copy") {
    const o = 1 - pf;
    sheet(
      `<p>Copiar o cardápio de ${esc(s.names[o])} para ${esc(s.names[pf])}? O cardápio atual será substituído.</p><div class="f"><button class="p" data-a="copy2">Sim, copiar</button><button data-a="fecha">Cancelar</button></div>`,
    );
  } else if (a == "copy2") {
    s["menu" + pf] = s["menu" + (1 - pf)].map((x) => [...x]);
    fecha();
    save();
  } else if (a == "dobrar") {
    s["menu" + pf] = MN().map(([n, g, m]) => [n, g * 2, m]);
    fecha();
    save();
  } else if (a == "preco") precoForm(d.n);
  else if (a == "okp") {
    const o = $("#po").value || null,
      pv = lerValor($("#pv1").value),
      old = s.prices[cur.n] || {};
    if (o && o == old.o) {
      const h = s.house.find((x) => x[0] == o);
      if (h) h[2] = pv;
    }
    s.prices[cur.n] = { o, p: o ? null : pv, e: lerValor($("#pe").value), r: lerValor($("#pr").value) };
    fecha();
    save();
  } else if (a == "prod") prodForm(i);
  else if (a == "okh") {
    const x = [
      $("#h0").value.trim(),
      $("#h1").value.trim(),
      lerValor($("#h2").value),
      lerValor($("#h3").value) || 0,
      $("#h4").value,
      lerValor($("#h5").value),
    ];
    if (!x[0]) return;
    const old = s.house[cur.i]?.[0];
    cur.i < 0 ? s.house.push(x) : (s.house[cur.i] = x);
    Object.values(s.prices).forEach((p) => {
      if (old && p.o == old) p.o = x[0];
    });
    fecha();
    save();
  } else if (a == "delh") {
    const old = s.house[cur.i]?.[0];
    s.house.splice(cur.i, 1);
    Object.values(s.prices).forEach((p) => {
      if (old && p.o == old) p.o = null;
    });
    fecha();
    save();
  } else if (a == "log") {
    const w = lerValor($("#lw").value),
      p = lerValor($("#lp").value),
      cm = lerValor($("#lc").value);
    if (w == null || (!p && !cm)) return;
    const L = s.log[pf],
      old = L.find((x) => x.w == w) || {};
    s.log[pf] = L.filter((x) => x.w != w)
      .concat({ w, p: p || old.p, cm: cm || old.cm })
      .sort((x, y) => x.w - y.w);
    if (w == 0 && p) PR().inicial = p;
    save();
  } else if (a == "dlog") {
    s.log[pf] = s.log[pf].filter((x) => x.w != i);
    save();
  } else if (a == "oent") entForm(i);
  else if (a == "oext") extForm(i);
  else if (a == "oass") assForm(i);
  else if (a == "odiv") divForm(i);
  else if (a == "okent") {
    const x = [$("#e0").value, $("#e1").value.trim(), lerValor($("#e2").value) || 0];
    if (!x[1]) return;
    cur.i < 0 ? s.orc.ent.push(x) : (s.orc.ent[cur.i] = x);
    fecha();
    save();
  } else if (a == "dent") {
    s.orc.ent.splice(cur.i, 1);
    fecha();
    save();
  } else if (a == "okext") {
    const x = [$("#x0").value.trim(), lerValor($("#x1").value) || 0];
    if (!x[0]) return;
    s.orc.extra = s.orc.extra || [];
    cur.i < 0 ? s.orc.extra.push(x) : (s.orc.extra[cur.i] = x);
    fecha();
    save();
  } else if (a == "dext") {
    s.orc.extra.splice(cur.i, 1);
    fecha();
    save();
  } else if (a == "okass") {
    const x = [
      $("#a0").value.trim(),
      lerValor($("#a1").value) || 0,
      $("#a2").value,
      lerValor($("#a3").value),
    ];
    if (!x[0]) return;
    cur.i < 0 ? s.orc.ass.push(x) : (s.orc.ass[cur.i] = x);
    fecha();
    save();
  } else if (a == "dass") {
    s.orc.ass.splice(cur.i, 1);
    fecha();
    save();
  } else if (a == "okdiv") {
    const x = [$("#v0").value.trim(), lerValor($("#v1").value) || 0, lerValor($("#v2").value)];
    if (!x[0]) return;
    cur.i < 0 ? s.orc.div.push(x) : (s.orc.div[cur.i] = x);
    fecha();
    save();
  } else if (a == "ddiv") {
    s.orc.div.splice(cur.i, 1);
    fecha();
    save();
  } else if (a == "tema") {
    ST.tema = d.v;
    save();
  } else if (a == "cfgx") expCfg();
  else if (a == "bkp") baixarBackup();
  else if (a == "cfgi" || a == "rest") $("#arq").click();
  else if (a == "exp") exportX();
  else if (a == "imp") window.XLSX ? $("#xl").click() : aviso("A biblioteca de planilha não carregou.");
  else if (a == "okimp") confirmaImp();
  else if (a == "reset")
    sheet(
      '<p>Apagar as alterações deste aparelho e voltar à configuração padrão?</p><div class="f"><button class="p" data-a="reset2">Sim, restaurar</button><button data-a="fecha">Cancelar</button></div>',
    );
  else if (a == "reset2") {
    ST.snap = garante(clone(DEFAULT_SNAP));
    fecha();
    save();
  }
});
document.addEventListener("input", (e) => {
  if (e.target.dataset?.q != null) lista(e.target.value);
  if (e.target.id == "gr") preview();
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id == "fk") {
    FSEL.k = t.value || null;
    fxAtualiza();
    return;
  }
  if (t.id == "arq" && t.files[0]) {
    lerArquivo(t.files[0]);
    t.value = "";
    return;
  }
  if (t.id == "xl" && t.files[0]) {
    importX(t.files[0]);
    t.value = "";
    return;
  }
  const { c, k } = t.dataset;
  if (!c || c == "x") return;
  const s = SN(),
    P = PR(),
    i = +t.dataset.i;
  let v = lerValor(t.value);
  if (c == "prof" && k == "ajuste") {
    const a = parseFloat(String(t.value).replace(",", "."));
    if (isFinite(a)) {
      P.ajuste = a;
      save(false);
    }
    return;
  }
  if (c == "pname") {
    s.names[pf] = t.value.trim() || s.names[pf];
    save();
  } else if (c == "sexo") {
    P.sexo = t.value;
    save(false);
  } else if (c == "freq") {
    const antes = s.freq[pf] || 1;
    s.freq[pf] = +t.value;
    save();
    if (antes == 1 && +t.value == 0.5)
      sheet(
        '<p>As quantidades deste cardápio estão pela metade? Se sim, posso dobrar todas agora. Se já estão inteiras, feche esta janela.</p><div class="f"><button class="p" data-a="dobrar">Dobrar quantidades</button><button data-a="fecha">Fechar</button></div>',
      );
  } else if (c == "days" && v) {
    s.days = v;
    save(false);
  } else if (c == "prof" && v != null) {
    P[k] = v;
    save(false);
  } else if (c == "week") {
    const tr = P.treino.find((x) => x[0] == t.value);
    P.semana[i] = tr ? [t.value, P.semana[i][1] || tr[2], tr[3]] : ["Descanso", 0, 0];
    save();
  } else if (c == "min" && v != null) {
    P.semana[i][1] = v;
    save(false);
  } else if (c == "meta" && v != null) {
    const m = s.metas[pf].find((x) => x[0] == k);
    if (m) {
      m[m[4] == null ? 5 : 4] = v;
      save(false);
    }
  } else if (c == "op" && v != null) {
    s.orc.p[k] = v;
    save(false);
  } else if (c == "of" && v != null) {
    s.orc.fix[k] = v;
    save(false);
  } else if (c == "om" && v != null) {
    s.orc.meta[k][+t.dataset.j] = v;
    save(false);
  } else if (c == "oj" && v != null) {
    s.orc.juros = v;
    save(false);
  } else if (c == "alvo") {
    v > 0 ? (s.alvos[k] = v) : delete s.alvos[k];
    save(false);
  } else if (c == "pick" && t.value) {
    precoForm(t.value);
    t.value = "";
  }
});
carrega();
render();
const H_ = {
  key: "configurador",
  noEv: true,
  autoPut: true,
  eventos: () => [],
  merge: () => 0,
  cfgPut: cfgObj,
  cfgGet: (s) => tratar(s, true),
};
SYNC.init(H_);
API.H = H_;
SYNC.watch();
window.__cfg = { obj: cfgObj, st: () => ST, tratar };
