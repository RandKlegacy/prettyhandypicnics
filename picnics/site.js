/* Shared: menu, year, lightbox, helpers */
(function(){
  const b = document.querySelector(".burger"), m = document.getElementById("menu");
  if (b) b.addEventListener("click", () => b.setAttribute("aria-expanded", m.classList.toggle("open")));
  document.querySelectorAll(".yr").forEach(e => e.textContent = new Date().getFullYear());
  const lb = document.getElementById("lightbox"), ms = document.getElementById("masonry");
  if (lb && ms) {
    /* Swipe, arrow buttons and arrow keys move between photos */
    const imgs = [...ms.querySelectorAll("button img")], big = document.getElementById("lbImg"), count = document.getElementById("lbCount");
    let cur = 0;
    const show = n => {
      cur = (n + imgs.length) % imgs.length;
      big.classList.remove("in"); void big.offsetWidth;
      big.src = imgs[cur].src; big.alt = imgs[cur].alt; big.classList.add("in");
      if (count) count.textContent = `${cur + 1} / ${imgs.length}`;
    };
    const close = () => lb.classList.remove("open");
    ms.addEventListener("click", e => { const btn = e.target.closest("button"); if (!btn) return; show(imgs.indexOf(btn.querySelector("img"))); lb.classList.add("open"); });
    lb.addEventListener("click", e => {
      if (e.target.closest(".lb-prev")) return show(cur - 1);
      if (e.target.closest(".lb-next")) return show(cur + 1);
      if (e.target === big) return;
      close();
    });
    let sx = 0, sy = 0;
    lb.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive: true});
    lb.addEventListener("touchend", e => {
      if (e.touches.length) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
    });
    document.addEventListener("keydown", e => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") show(cur + 1);
      else if (e.key === "ArrowLeft") show(cur - 1);
    });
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
