/* ---------- componentes de gráfico (SVG próprio) ---------- */
const W = 320,
  H = 190,
  PL = 44,
  PR = 10,
  PT = 12,
  PB = 26,
  vazio = (t) =>
    `<p><small>Sem dados em “${esc(t)}” neste período. Importe registros na aba Dados.</small></p>`;
function linhas(titulo, series, o = {}) {
  const S = series.filter((s) => s.pts.length);
  if (!S.length) return vazio(titulo);
  const metas = o.meta || [],
    all = [...S.flatMap((s) => s.pts), ...metas.flatMap((m) => m.pts)],
    xs = all.map((p) => p[0]),
    ys = all.map((p) => p[1]);
  let x0 = Math.min(...xs),
    x1 = Math.max(...xs);
  if (x0 == x1) {
    x0 -= 1;
    x1 += 1;
  }
  let a = Math.min(...ys),
    b = Math.max(...ys);
  const m = (b - a) * 0.15 || Math.abs(b) * 0.1 || 1,
    lo = a - m,
    hi = b + m,
    X = (x) => PL + ((x - x0) / (x1 - x0)) * (W - PL - PR),
    Y = (y) => PT + ((hi - y) / (hi - lo)) * (H - PT - PB),
    fm = o.fmt || ((v) => f(v)),
    xf = o.xfmt || ((x) => br(dfn(x))),
    tk = [0, 1, 2, 3].map((i) => lo + ((hi - lo) * i) / 3);
  const path = (pts) =>
    pts.map((p, i) => (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("");
  const lab = S.map((s) => `${s.nome}: último ${fm(s.pts[s.pts.length - 1][1])}`).join("; ");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}. ${esc(lab)}. De ${xf(x0)} a ${xf(x1)}." style="width:100%">${tk.map((t) => `<path d="M${PL} ${Y(t)}H${W - PR}" stroke="var(--bd)" stroke-width=".6"/><text x="${PL - 4}" y="${Y(t) + 3}" text-anchor="end" font-size="9" fill="var(--mu)">${fm(t)}</text>`).join("")}
${metas.map((m) => `<path d="${path(m.pts)}" fill="none" stroke="${m.cor || "var(--go)"}" stroke-width="1.500" stroke-dasharray="4 3"/>`).join("")}
${S.map((s) => `<path d="${path(s.pts)}" fill="none" stroke="${s.cor}" stroke-width="2" stroke-linejoin="round"/>${s.pts.map((p) => `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="2.200" fill="${s.cor}"/>`).join("")}`).join("")}
<text x="${PL}" y="${H - 8}" font-size="9" fill="var(--mu)">${xf(x0)}</text><text x="${W - PR}" y="${H - 8}" text-anchor="end" font-size="9" fill="var(--mu)">${xf(x1)}</text></svg>
<div class="calleg">${S.map((s) => `<i style="background:${s.cor}"></i>${esc(s.nome)}`).join(" ")}${metas.map((m) => `<i style="background:${m.cor || "var(--go)"};opacity:.6"></i>${esc(m.nome)} (tracejado)`).join(" ")}</div>`;
}
function barras(titulo, L, o = {}) {
  if (!L.length) return vazio(titulo);
  const max = o.max || Math.max(...L.map((x) => x.v), 1e-9),
    fm = o.fmt || ((v) => f(v));
  return `<div role="img" aria-label="${esc(titulo)}: ${esc(
    L.slice(0, 6)
      .map((x) => x.l + " " + fm(x.v))
      .join("; "),
  )}">${L.map((x) => `<div class="r"><span>${esc(x.l)}</span><b>${fm(x.v)}</b></div><div class="bar"><i style="width:${Math.max(0, Math.min(100, (x.v / max) * 100))}%;${x.cor ? "background:" + x.cor : ""}"></i></div>`).join("")}</div>`;
}
function dupla(titulo, L, fm = R0) {
  if (!L.length) return vazio(titulo);
  const max = Math.max(...L.flatMap((x) => [x.plan, x.real]), 1e-9);
  return `<div role="img" aria-label="${esc(titulo)}: ${esc(L.map((x) => `${x.l} planejado ${fm(x.plan)}, realizado ${fm(x.real)}`).join("; "))}">${L.map((x) => `<div class="r"><span>${esc(x.l)}</span><small>plan. ${fm(x.plan)} · real ${fm(x.real)}</small></div><div class="bar"><i class="l" style="width:${(x.plan / max) * 100}%"></i><i style="width:${Math.min(100, (x.real / max) * 100)}%;${x.real > x.plan * 1.0001 && x.over ? "background:var(--peach)" : ""}"></i></div>`).join("")}<div class="calleg"><i style="background:var(--acb);opacity:.35"></i>planejado <i style="background:var(--acb)"></i>realizado</div></div>`;
}
function calor(titulo, mapa, ini, fim) {
  const w0 = segunda(ini),
    nw = Math.floor(diasEntre(w0, fim) / 7) + 1,
    sz = 15,
    wd = 24 + nw * (sz + 2);
  let c = "";
  for (let w = 0; w < nw; w++)
    for (let k = 0; k < 7; k++) {
      const d = addD(w0, w * 7 + k);
      if (d < ini || d > fim) continue;
      const v = mapa[d];
      c += `<rect x="${24 + w * (sz + 2)}" y="${14 + k * (sz + 2)}" width="${sz}" height="${sz}" rx="3" fill="${v == null ? "none" : "var(--acb)"}" fill-opacity="${v == null ? 0 : 0.18 + 0.82 * Math.min(1, v)}" stroke="${v == null ? "var(--bd)" : "none"}"><title>${br(d)}${v == null ? ": sem registro" : ": " + f(v * 100) + "%"}</title></rect>`;
    }
  const reg = Object.keys(mapa).length;
  return `<div style="overflow-x:auto"><svg viewBox="0 0 ${Math.max(wd, 100)} ${14 + 7 * (sz + 2)}" style="min-width:${Math.min(wd * 1.6, 520)}px;max-width:100%" role="img" aria-label="${esc(titulo)}: ${reg} dias com registro de ${diasEntre(ini, fim) + 1}">${["S", "T", "Q", "Q", "S", "S", "D"].map((t, k) => `<text x="0" y="${26 + k * (sz + 2)}" font-size="9" fill="var(--mu)">${t}</text>`).join("")}${c}</svg></div>`;
}
function rosca(titulo, L) {
  const T = L.reduce((s, x) => s + Math.max(0, x.v), 0);
  if (!T) return vazio(titulo);
  let acc = 0;
  return `<div class="rosca"><svg viewBox="0 0 42 42" role="img" aria-label="${esc(titulo)}: ${esc(L.map((x) => `${x.l} ${f((x.v / T) * 100)}%`).join(", "))}">${L.map(
    (x) => {
      const p = (Math.max(0, x.v) / T) * 100,
        s = `<circle cx="21" cy="21" r="15.9155" fill="none" stroke="${x.cor}" stroke-width="6" pathLength="100" stroke-dasharray="${p} ${100 - p}" stroke-dashoffset="${-acc}" transform="rotate(-90 21 21)"/>`;
      acc += p;
      return s;
    },
  ).join(
    "",
  )}</svg><div class="leg">${L.map((x) => `<div class="r"><span><i class="dot" style="background:${x.cor}"></i>${esc(x.l)}</span><b>${R0(x.v)} <small>${f((x.v / T) * 100)}%</small></b></div>`).join("")}</div></div>`;
}
function cascata(titulo, L) {
  let run = 0,
    mx = Math.max(...L.map((x) => Math.abs(x.v)), 1);
  const tot = L[0].v,
    rows = L.map((x, i) => {
      let a, b;
      if (i == 0) {
        a = 0;
        b = x.v;
        run = x.v;
      } else if (x.fim) {
        a = 0;
        b = run;
      } else {
        a = run - x.v;
        b = run;
        run = a;
      }
      return { ...x, a: Math.min(a, b), b: Math.max(a, b) };
    }),
    sc = (v) => (v / tot) * (W - 110);
  return `<svg viewBox="0 0 ${W} ${rows.length * 26 + 8}" role="img" aria-label="${esc(titulo)}: ${esc(rows.map((x) => x.l + " " + R0(x.v)).join("; "))}" style="width:100%">${rows.map((x, i) => `<text x="0" y="${i * 26 + 19}" font-size="10" fill="var(--tx)">${esc(x.l)}</text><rect x="${100 + sc(x.a)}" y="${i * 26 + 8}" width="${Math.max(2, sc(x.b - x.a))}" height="16" rx="3" fill="${x.cor}"/><text x="${Math.min(W - 2, 104 + sc(x.b))}" y="${i * 26 + 19}" font-size="9" fill="var(--mu)" ${sc(x.b) > 150 ? 'text-anchor="end" dx="-6"' : ""}>${R0(x.v)}</text>`).join("")}</svg>`;
}
const card = (t, b, x = "") => `<section class="c ${x}"><h2>${t}</h2>${b}</section>`,
  pct = (v) => f(v * 100) + "%";
