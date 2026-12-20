/* ---------- CARTÃO SEMANAL (imagem) ---------- */
function cartaoCanvas(C) {
  const W = 1080,
    H = 1830,
    cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d"),
    FF = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  const rr = (x, y, w, h, r) => {
      g.beginPath();
      g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
    },
    T = (t, x, y, sz, wt, col, al) => {
      g.font = `${wt} ${sz}px ${FF}`;
      g.fillStyle = col;
      g.textAlign = al || "left";
      g.fillText(t, x, y);
    };
  const wrap = (t, x, y, mw, lh, sz, col) => {
    g.font = `500 ${sz}px ${FF}`;
    g.fillStyle = col;
    g.textAlign = "left";
    let l = "";
    for (const w of t.split(" ")) {
      const u = l ? l + " " + w : w;
      if (g.measureText(u).width > mw && l) {
        g.fillText(l, x, y);
        y += lh;
        l = w;
      } else l = u;
    }
    g.fillText(l, x, y);
    return y + lh;
  };
  let b = g.createLinearGradient(0, 0, W, H);
  b.addColorStop(0, "#2B3480");
  b.addColorStop(0.55, "#7D3453");
  b.addColorStop(1, "#E58F7B");
  g.fillStyle = b;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,255,255,.07)";
  g.beginPath();
  g.arc(940, 120, 260, 0, 7);
  g.fill();
  g.beginPath();
  g.arc(80, 1750, 220, 0, 7);
  g.fill();
  T("RESUMO DA SEMANA", 70, 110, 30, 700, "rgba(255,255,255,.75)");
  T(br(C.S.ini).slice(0, 5) + " a " + br(C.S.fim).slice(0, 5), 70, 185, 72, 800, "#fff");
  T(C.tiras.map((t) => t.n).join(" & "), 70, 235, 34, 500, "rgba(255,255,255,.85)");
  g.fillStyle = "rgba(255,255,255,.96)";
  rr(50, 275, 980, 1460, 44);
  g.fill();
  const ok = "#2E9E78",
    wn = "#E0903A",
    nt = "#9AA0B8",
    cor = (s) => (s && s[0] == "an-ok" ? ok : s && s[0] == "an-wn" ? wn : nt),
    dc = (d) => (d && d.c == "ok" ? ok : wn);
  const an = [
    ["Alimentação", C.nA / 100, C.stA, C.nA + "%", C.dA],
    ["Mercado", C.pM, C.stM, C.M.n ? f(C.pM * 100) + "%" : "—", C.dM],
    ["Lazer do mês", C.pL, C.stL, C.lm.l > 0 ? f(C.pL * 100) + "%" : "—", C.dLz],
    ["Metas", C.pm, C.stm, C.ms.length ? f(C.pm * 100) + "%" : "—", null],
  ];
  an.forEach(([n, p, st, tx, d], i) => {
    const cx = 50 + 245 * i + 122,
      cy = 410,
      r = 78;
    g.lineWidth = 20;
    g.lineCap = "round";
    g.strokeStyle = "#ECEAF3";
    g.beginPath();
    g.arc(cx, cy, r, 0, 7);
    g.stroke();
    p = Math.max(0, Math.min(1, p || 0));
    if (p > 0) {
      g.strokeStyle = cor(st);
      g.beginPath();
      g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
      g.stroke();
    }
    T(tx, cx, cy + 14, 40, 800, "#2C2E42", "center");
    T(n, cx, cy + 135, 28, 700, "#2C2E42", "center");
    g.font = `500 22px ${FF}`;
    let t = st[1];
    while (g.measureText(t).width > 228 && t.length > 4) t = t.slice(0, -2);
    if (t != st[1]) t += "…";
    T(t, cx, cy + 170, 22, 500, cor(st), "center");
    if (d) T(d.t, cx, cy + 204, 23, 700, dc(d), "center");
  });
  const lin = (y) => {
    g.fillStyle = "#E7E5F0";
    g.fillRect(100, y, 880, 2);
  };
  let y = 660;
  lin(y);
  y += 60;
  T("DINHEIRO DA SEMANA", 100, y, 24, 700, "#7A7D93");
  y += 30;
  [
    ["Entrou", "e"],
    ["Saiu", "s"],
    ["Guardou", "g"],
  ].forEach(([t, k], j) => {
    const x = 100 + j * 300;
    g.fillStyle = "#F5F4FA";
    rr(x, y, 280, 120, 22);
    g.fill();
    T(t, x + 22, y + 36, 22, 600, "#7A7D93");
    T(R0(C.din[k]), x + 22, y + 78, 36, 800, "#2C2E42");
    const d = C.dDin[j];
    if (d) T(d.t, x + 22, y + 106, 20, 700, dc(d));
  });
  y += 170;
  lin(y);
  y += 60;
  if (C.pesos.length) {
    T("PESO", 100, y, 24, 700, "#7A7D93");
    C.pesos.forEach((p, j) => {
      y += 50;
      T(p.n, 100, y, 30, 700, "#2C2E42");
      T(f(p.kg, 1) + " kg", 430, y, 32, 800, "#2C2E42");
      if (p.dif != null && p.dif != 0) {
        const dd = {
          t: (p.dif < 0 ? "▼ " : "▲ ") + f(Math.abs(p.dif), 1) + " kg",
          c: p.dif < 0 ? "ok" : "wn",
        };
        T(dd.t, 640, y, 28, 700, dc(dd));
      }
    });
    y += 40;
    lin(y);
    y += 60;
  }
  T("DIAS COM REGISTRO", 100, y, 24, 700, "#7A7D93");
  y += 20;
  for (const t of C.tiras) {
    y += 50;
    T(t.n, 100, y + 8, 30, 700, "#2C2E42");
    t.r.forEach((v, k) => {
      const x = 330 + k * 95;
      g.fillStyle = v == 2 ? ok : v == 1 ? "#F2C46B" : "#E4E2EE";
      g.beginPath();
      g.arc(x, y, 24, 0, 7);
      g.fill();
      T("DSTQQSS"[dow(C.dias[k])], x, y + 8, 22, 700, v ? "#fff" : "#9A9CB0", "center");
    });
    y += 30;
  }
  [
    ["proteína na meta", ok, 100],
    ["registrou", "#F2C46B", 390],
    ["sem registro", "#E4E2EE", 560],
  ].forEach(([t, c, x]) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x + 10, y + 32, 10, 0, 7);
    g.fill();
    T(t, x + 28, y + 40, 22, 500, "#7A7D93");
  });
  y += 85;
  g.fillStyle = "#F5F4FA";
  rr(90, y, 900, 190, 28);
  g.fill();
  y = wrap(C.S.texto, 125, y + 58, 830, 40, 30, "#2C2E42");
  y += 20;
  if (C.dest.length) {
    g.font = `600 25px ${FF}`;
    g.fillStyle = "#7D3453";
    g.textAlign = "left";
    let ln = [];
    for (const d of C.dest.slice(0, 2)) {
      let l = "★";
      for (const w of d.split(" ")) {
        if (g.measureText(l + " " + w).width > 880) {
          ln.push(l);
          l = "  " + w;
        } else l += " " + w;
      }
      ln.push(l);
    }
    ln.slice(0, 3).forEach((l, i) => g.fillText(l, 100, y + i * 36));
  }
  T("Feito com carinho · Painel Diego & Tamires", W / 2, 1795, 24, 500, "rgba(255,255,255,.8)", "center");
  return cv;
}
async function cartaoWhats() {
  if (!CARD) return;
  const cv = cartaoCanvas(CARD),
    nome = "resumo-semana-" + CARD.fim + ".png";
  const bl = await new Promise((r) => cv.toBlob(r, "image/png"));
  if (!bl) return aviso("Não foi possível gerar a imagem.");
  const file = new File([bl], nome, { type: "image/png" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: "Resumo da semana" });
      return;
    }
  } catch (e) {
    if (e && e.name == "AbortError") return;
  }
  const u = URL.createObjectURL(bl);
  D.innerHTML = `<img src="${u}" alt="Cartão do resumo da semana" style="width:100%;border-radius:12px"><p><small>Segure na imagem para salvar, ou use o botão.</small></p><div class="f"><a class="p" href="${u}" download="${nome}" style="text-decoration:none;text-align:center">Baixar imagem</a><button data-a="fecha">Fechar</button></div>`;
  D.showModal();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-a]");
  if (!t) return;
  const a = t.dataset.a,
    v = t.dataset.v;
  if (a == "cartao") cartaoWhats();
  else if (a == "aba") {
    HOST.nav("nave", v);
  } else if (a == "pf") {
    P = v == "c" ? "c" : +v;
    lsSet("nave-perfil", P);
    CXS = {};
    novo = true;
    render();
  } else if (a == "modo") {
    MODO = v;
    lsSet("nave-modo", v);
    novo = true;
    render();
  } else if (a == "per") {
    PERIODO = v;
    lsSet("nave-per", v);
    CXS = {};
    render();
  } else if (a == "impreg" || a == "impold" || a == "rest") $("#arq").click();
  else if (a == "cfg") baixa("configuracao-" + hoje() + ".json", bake());
  else if (a == "bkp")
    baixa("backup-nave-" + hoje() + ".json", { formato: "nave-backup", ver: 1, versao: 1, NS });
  else if (a == "okbkp" && pend) {
    NS = pend.o.NS;
    NS.eventos = NS.eventos || [];
    pend = null;
    save();
  } else if (a == "xlsx") xlsx();
  else if (a == "limpa") {
    D.innerHTML =
      '<p>Apagar todos os registros importados nesta nave? A configuração é mantida.</p><button class="p" data-a="limpa2">Sim, apagar</button> <button data-a="fecha">Cancelar</button>';
    D.showModal();
  } else if (a == "limpa2") {
    NS.eventos = [];
    D.close();
    save();
  } else if (a == "fecha") D.close();
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id == "arq" && t.files.length) {
    lerArqs([...t.files]);
    t.value = "";
  }
  if (t.dataset.c == "nsrc") {
    NUTSRC = t.value;
    render();
  }
  if (t.dataset.c == "prod") {
    PROD = t.value;
    render();
  }
});
carrega();
render();

const H_ = {
  key: KEY,
  eventos: () => NS.eventos,
  merge: (ev) => {
    const m = mescla(NS.eventos, ev);
    if (m.novos) {
      NS.eventos = m.eventos;
      save();
    }
    return m.novos;
  },
  cfgPut: () => bake(),
  cfgApply: (b) => {
    const s = b && (b.snapshot || b);
    if (!s || !validaSnap(s) || (s.cfgT || "") <= (NS.snap.cfgT || "")) return;
    const o = NS.snap,
      n = JSON.parse(JSON.stringify(s));
    n.est = o.est;
    n.t = o.t;
    if (n.orc && n.orc.meta && o.orc && o.orc.meta)
      for (const k in n.orc.meta) if (o.orc.meta[k] && n.orc.meta[k]) n.orc.meta[k][0] = o.orc.meta[k][0];
    NS.snap = n;
    save();
  },
};
SYNC.init(H_);
API.H = H_;
