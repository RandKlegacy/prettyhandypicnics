/* Gentle motion: fade-up on scroll (staggered), sparkle on section labels. Skipped if the visitor prefers reduced motion. */
(function(){
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("motion");
  const sel = [
    ".page-hero .narrow > *", ".sec .label", ".sec h2", ".sec .lead", ".sec .btns", ".sec .rule",
    ".tri > *", ".occ", ".step", ".pkg-img", ".pkg > div:not(.pkg-img)", ".quote", ".loc",
    "details", ".split > *", ".cta-band .narrow > *", ".ti-wrap", ".deposit-note", ".foot-grid > div"
  ].join(",");
  const els = [...document.querySelectorAll(sel)].filter(el => !el.closest(".hero") && !el.closest(".summary") && !el.closest("form"));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, {rootMargin: "0px 0px -8% 0px", threshold: 0.08});
  els.forEach(el => {
    el.classList.add("reveal");
    const sibs = [...el.parentElement.children].filter(s => s.matches(sel));
    const i = sibs.indexOf(el);
    if (sibs.length > 1 && i > 0) el.style.transitionDelay = Math.min(i, 6) * 110 + "ms";
    io.observe(el);
  });
  /* Safety: never leave content hidden */
  setTimeout(() => els.forEach(el => el.classList.add("in")), 6000);
  /* Sparkle beside centred section labels */
  document.querySelectorAll(".sec.center .label, .center > .label, .page-hero .label").forEach((l, i) => {
    if (l.closest(".hero")) return;
    const s = document.createElement("i"); s.className = "sparkle"; s.setAttribute("aria-hidden", "true");
    s.style.animationDelay = (i % 4) * 0.7 + "s"; l.appendChild(s);
  });
})();
