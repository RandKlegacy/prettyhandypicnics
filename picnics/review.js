(function(){
  const {$, $$, val, wa, markErrors} = U, C = SITE.CONFIG;
  let stars = 0;
  const paint = () => $$("#starPick button").forEach(b => b.classList.toggle("on", Number(b.dataset.s) <= stars));
  $("#starPick").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; stars = Number(b.dataset.s); $("#rv-stars").classList.remove("err"); paint(); });
  $("#reviewForm").addEventListener("submit", e => {
    e.preventDefault();
    if (!markErrors([["rv-stars", stars > 0], ["rv-name", !!val("rvName")], ["rv-text", val("rvText").length >= 5]])) return;
    const msg = [`Hi ${C.brand}! Here's my review 💛`, ``,
      `*Rating:* ${"★".repeat(stars)}${"☆".repeat(5 - stars)} (${stars}/5)`,
      `*Name:* ${val("rvName")}`, val("rvOcc") ? `*Occasion:* ${val("rvOcc")}` : null, ``,
      val("rvText"), ``,
      $("#rvOk").checked ? "✅ Happy for you to share this on your website and social media." : "🔒 Please keep this review private."
    ].filter(x => x !== null).join("\n");
    const url = wa(msg), w = window.open(url, "_blank");
    $("#rvSent").innerHTML = w ? "Thank you! WhatsApp should have opened with your review. Just press <b>send</b>." : `Thank you! <a class="link" href="${url}" target="_blank" rel="noopener">Open WhatsApp to send your review</a>`;
    $("#rvSent").classList.add("show");
  });
})();
