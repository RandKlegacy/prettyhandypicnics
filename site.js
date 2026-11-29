/* Shared: menu, year, lightbox, helpers */
(function(){
  const b = document.querySelector(".burger"), m = document.getElementById("menu");
  if (b) b.addEventListener("click", () => b.setAttribute("aria-expanded", m.classList.toggle("open")));
  document.querySelectorAll(".yr").forEach(e => e.textContent = new Date().getFullYear());
  const lb = document.getElementById("lightbox"), ms = document.getElementById("masonry");
  if (lb && ms) {
    ms.addEventListener("click", e => { const btn = e.target.closest("button"); if (!btn) return; const i = btn.querySelector("img"); document.getElementById("lbImg").src = i.src; document.getElementById("lbImg").alt = i.alt; lb.classList.add("open"); });
    lb.addEventListener("click", () => lb.classList.remove("open"));
    document.addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("open"); });
  }
})();
window.U = {
  $: s => document.querySelector(s),
  $$: s => document.querySelectorAll(s),
  money: n => "R" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","),
  pad: n => String(n).padStart(2, "0"),
  iso(d){ return `${d.getFullYear()}-${U.pad(d.getMonth()+1)}-${U.pad(d.getDate())}`; },
  addDays(n){ const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+n); return d; },
  fmtDate: v => new Date(v + "T00:00").toLocaleDateString("en-ZA", {weekday:"short", day:"numeric", month:"short", year:"numeric"}),
  val: id => document.getElementById(id).value.trim(),
  wa(text){ const n = SITE.CONFIG.whatsappNumber; return (n ? `https://wa.me/${n}` : "https://wa.me/") + "?text=" + encodeURIComponent(text); },
  markErrors(checks){
    let first = null;
    checks.forEach(([id, ok]) => { document.getElementById(id).classList.toggle("err", !ok); if (!ok && !first) first = id; });
    if (first) document.getElementById(first).scrollIntoView({behavior:"smooth", block:"center"});
    return !first;
  }
};
