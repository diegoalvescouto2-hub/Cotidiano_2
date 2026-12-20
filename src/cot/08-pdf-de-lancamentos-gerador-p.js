/* ---------- PDF de lançamentos (gerador próprio, offline) ---------- */
function pdfLanc() {
  const L = A()
    .filter((e) => ["gasto", "entrada", "aporte", "pagou"].includes(e.tipo))
    .sort((a, b) => (a.d + (a.t || "") < b.d + (b.t || "") ? -1 : 1));
  if (!L.length) return festa("Nenhum lançamento ainda");
  const qn = (k) => (k == "D" ? nomeP(0) : k == "T" ? nomeP(1) : "Juntos"),
    row = (e) =>
      e.tipo == "gasto"
        ? [qn(e.v.quem) + " gastou", e.v.descricao || e.v.categoria || "", -e.v.valor]
        : e.tipo == "entrada"
          ? ["Entrou", e.v.fonte || "", +e.v.valor]
          : e.tipo == "aporte"
            ? ["Guardou", (MET.find((m) => m[0] == e.v.meta) || [, e.v.meta])[1], +e.v.valor]
            : ["Pagou", e.v.nome || "", -e.v.valor];
  const ac = (t) =>
    String(t == null ? "" : t)
      .replace(/[–—]/g, "-")
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/[^\x20-\x7E\xA0-\xFF]/g, "?")
      .replace(/([\\()])/g, "\\$1");
  const tx = (F, z, x, y, t, c) => `BT /${F} ${z} Tf ${c || "0 g"} ${x} ${y} Td (${ac(t)}) Tj ET\n`,
    RED = "0.72 0.12 0.12 rg",
    GRN = "0.1 0.5 0.3 rg",
    GRY = "0.45 g",
    P = [];
  let cur,
    y,
    n = 0;
  const BLU = "0.15 0.3 0.7 rg",
    val = (v, ns) => (ns ? "" : (v < 0 ? "-" : "+") + " ") + R(Math.abs(v)),
    vt = (v, F, z, c, ns) => {
      const t = val(v, ns);
      return tx("F3", z, 555 - t.length * 0.6 * z, y, t, c);
    };
  const nova = () => {
    cur = "";
    n++;
    P.push("");
    y = 790;
    cur += tx("F2", 16, 40, y, "Lançamentos - Dinheiro");
    cur += tx(
      "F1",
      9,
      40,
      y - 16,
      `${nomeP(0)} & ${nomeP(1)}  |  gerado em ${br(hoje())}  |  ${L.length} lançamentos`,
      GRY,
    );
    y -= 44;
    cur +=
      tx("F2", 9, 40, y, "DATA", GRY) +
      tx("F2", 9, 105, y, "TIPO", GRY) +
      tx("F2", 9, 215, y, "DESCRIÇÃO", GRY) +
      tx("F2", 9, 500, y, "VALOR", GRY);
    cur += "0.8 g 40 " + (y - 6) + " 515 0.8 re f 0 g\n";
    y -= 22;
  };
  const fim = () => {
    P[n - 1] = cur + tx("F1", 8, 290, 24, "Página " + n, GRY);
  };
  nova();
  let ent = 0,
    sai = 0,
    gua = 0;
  for (const e of L) {
    if (y < 70) {
      fim();
      nova();
    }
    const [a, b, v] = row(e);
    if (e.tipo == "entrada") ent += v;
    else if (e.tipo == "aporte") gua += v;
    else sai -= v;
    cur +=
      tx("F1", 10, 40, y, br(e.d) + "/" + e.d.slice(2, 4)) +
      tx("F1", 10, 105, y, a) +
      tx("F1", 10, 215, y, b.length > 46 ? b.slice(0, 45) + "..." : b);
    cur += e.tipo == "aporte" ? vt(v, "F3", 10, BLU, 1) : vt(v, "F3", 10, v < 0 ? RED : GRN);
    y -= 17;
  }
  if (y < 130) {
    fim();
    nova();
  }
  y -= 10;
  cur += "0.8 g 40 " + (y + 8) + " 515 0.8 re f 0 g\n";
  y -= 14;
  [
    ["Total que entrou", ent, GRN, 0],
    ["Total gasto e pago", -sai, RED, 0],
    ["Total guardado", gua, BLU],
  ].forEach(([t, v, c], i) => {
    cur += tx("F2", 11, 40, y, t);
    cur += vt(v, "F3", 11, c, i == 2);
    y -= 20;
  });
  fim();
  let o = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>",
    ],
    kids = [];
  P.forEach((c, i) => {
    const pg = o.length + 1;
    kids.push(pg + " 0 R");
    o.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${pg + 1} 0 R >>`,
    );
    o.push(`<< /Length ${c.length} >>\nstream\n${c}endstream`);
  });
  o[1] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${P.length} >>`;
  let d = "%PDF-1.4\n",
    of = [];
  o.forEach((b, i) => {
    of.push(d.length);
    d += `${i + 1} 0 obj\n${b}\nendobj\n`;
  });
  const xr = d.length;
  d +=
    `xref\n0 ${o.length + 1}\n0000000000 65535 f \n` +
    of.map((x) => String(x).padStart(10, "0") + " 00000 n \n").join("") +
    `trailer\n<< /Size ${o.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
  const u8 = new Uint8Array(d.length);
  for (let i = 0; i < d.length; i++) u8[i] = d.charCodeAt(i) & 255;
  const bl = new Blob([u8], { type: "application/pdf" }),
    a = document.createElement("a");
  a.href = URL.createObjectURL(bl);
  a.download = "lancamentos-" + hoje() + ".pdf";
  document.body.append(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(a.href);
  }, 1500);
  festa("PDF gerado");
}
const idealMeta = (k) => {
  const m = MET.find((x) => x[0] == k);
  return m ? Math.round(n0v(orc(XX())[m[2]]) * 100) / 100 : 0;
};
const n0v = (v) => (isFinite(+v) ? +v : 0);
function abreGuardei(k) {
  k = k || MET[0][0];
  const id = idealMeta(k);
  sheet(
    `<h2>Guardei</h2><label>Meta<select id="am">${MET.map(([c, n]) => `<option value="${c}" ${c == k ? "selected" : ""}>${n}</option>`).join("")}</select></label><label>Valor (R$)<input id="av" inputmode="decimal" value="${id > 0 ? f(id, 2).replace(/\./g, "") : ""}" data-ideal="${id}"></label><small id="avh">${id > 0 ? "Valor ideal do mês: " + R(id) + " (você pode mudar)" : ""}</small><button class="p mt" style="width:100%" data-a="asalva">Salvar</button><button data-a="fecha" class="mt" style="width:100%">Cancelar</button>`,
  );
}
function asalva() {
  const v = lerValor($("#av").value),
    k = $("#am").value;
  if (!(v > 0)) return $("#av").focus();
  const X = XX(),
    m = MET.find((x) => x[0] == k),
    r = orc(X),
    pv = saldoMeta(X, ST.eventos, k),
    al = X.alvos[k],
    pmt = r[m[2]],
    j = X.orc.juros;
  const antes = mesesAte(pv, al, pmt, j),
    depois = mesesAte(pv + v, al, pmt, j);
  add("aporte", "casal", { meta: k, valor: v });
  fecha();
  save();
  let t = `Guardado em ${m[1]}: ${R0(v)}`;
  if (al) {
    const falta = Math.max(0, al - pv - v);
    t += ` · faltam ${R0(falta)}`;
    if (antes != null && depois != null && antes > depois) {
      const dm = antes - depois;
      t += ` · adianta ${dm >= 2 ? dm + " meses" : "cerca de " + Math.max(1, Math.round(dm * 30)) + " dias"}`;
    }
  }
  festa(t);
  confete();
}
function abrePaguei() {
  const X = XX(),
    mes = mesDe(dia()),
    pagos = A().filter((e) => e.tipo == "pagou" && mesDe(e.d) == mes),
    L = [
      ...X.orc.ass.map((x) => ["assinatura", x[0], assM(x)]),
      ...X.orc.div.filter(divOn).map((x) => ["divida", x[0], n0(x[1])]),
      ...Object.entries(X.orc.fix)
        .filter(([, v]) => n0(v) > 0)
        .map(([k, v]) => ["fixo", FIXL[k] || k, n0(v)]),
    ];
  sheet(
    `<h2>Paguei este mês</h2><small>Marque o que já foi pago.</small>${
      L.map(([t, n, v], i) => {
        const e = pagos.find((p) => p.v.tipo == t && p.v.nome == n);
        return `<label class="r"><span>${esc(n)}<br><small>${t} · ${R(v)}</small></span><input type="checkbox" data-c="pago" data-t="${t}" data-n="${esc(n)}" data-v="${v}" ${e ? "checked" : ""} data-id="${e ? esc(e.id) : ""}"></label>`;
      }).join("") || "<p>Sem assinaturas, dívidas ou fixos cadastrados.</p>"
    }<button data-a="fecha" class="p mt" style="width:100%">Pronto</button>`,
  );
}
