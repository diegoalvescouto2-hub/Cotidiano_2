/* ---------- feedback ---------- */
function festa(t) {
  document.querySelector(".festa")?.remove();
  const e = document.createElement("div");
  e.className = "festa";
  e.setAttribute("role", "status");
  e.innerHTML =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="m14 25 7 7 13-15"/></svg>' +
    esc(t);
  document.body.append(e);
  setTimeout(() => e.remove(), 2200);
}
function confete() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const c = document.createElement("div");
  c.className = "confete";
  c.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 22; i++) {
    const s = document.createElement("i");
    s.style.cssText = `left:${Math.random() * 100}%;background:var(--k${1 + (i % 4)});animation-delay:${Math.random() * 0.25}s;--dx:${(Math.random() - 0.5) * 120}px`;
    c.append(s);
  }
  document.body.append(c);
  setTimeout(() => c.remove(), 1900);
}
const aviso = (t) => sheet(`<p>${esc(t)}</p><button class="p" data-a="fecha">Ok</button>`);
function desfazer(id, txt) {
  UNDO = {
    id,
    t: setTimeout(() => {
      UNDO = null;
      render();
    }, 9000),
    txt,
  };
}
const undoBar = () =>
  UNDO
    ? `<div class="undo" role="status"><span>${esc(UNDO.txt)}</span><button data-a="undo">Desfazer</button></div>`
    : "";
function sheet(h) {
  D.innerHTML = h;
  if (!D.open) D.showModal();
}
const fecha = () => {
  if (D.open) D.close();
};
