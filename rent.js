(function(){
  const {$, $$, money, iso, addDays, fmtDate, val, wa, markErrors} = U, C = SITE.CONFIG, R = SITE.RENTALS;
  const rent = {qty:{}, days:1, collect:"I'll collect"};
  $("#rentItems").innerHTML = R.map(r => `<div class="srow"><div><b>${r.name}</b><small>${r.note ? r.note + " · " : ""}${money(r.price)} per day</small></div>
    <div class="stepper" style="background:#fff"><button type="button" data-r="${r.id}" data-d="-1" aria-label="Remove one">−</button><output id="rq-${r.id}">0</output><button type="button" data-r="${r.id}" data-d="1" aria-label="Add one">+</button></div></div>`).join("");
  $("#rentItems").addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (!b) return; rent.qty[b.dataset.r] = Math.max(0, Math.min(20, (rent.qty[b.dataset.r]||0) + Number(b.dataset.d))); upd(); });
  $("#rDaysDown").onclick = () => { rent.days = Math.max(1, rent.days-1); upd(); };
  $("#rDaysUp").onclick = () => { rent.days = Math.min(7, rent.days+1); upd(); };
  $("#rCollect").addEventListener("click", e => { const c = e.target.closest(".chip"); if (!c) return; rent.collect = c.dataset.v; $$("#rCollect .chip").forEach(x => x.classList.toggle("sel", x === c)); });
  const rDate = $("#rDate"); rDate.min = iso(addDays(1)); rDate.max = iso(addDays(C.maxAdvanceDays));
  const calc = () => { const items = R.filter(r => rent.qty[r.id]).map(r => ({label:`${rent.qty[r.id]} × ${r.name}`, amt:r.price*rent.qty[r.id]*rent.days})); return {items, total: items.reduce((s,i) => s+i.amt, 0)}; };
  function upd(){
    R.forEach(r => $("#rq-"+r.id).textContent = rent.qty[r.id]||0);
    $("#rDaysOut").textContent = rent.days + (rent.days > 1 ? " days" : " day");
    const c = calc();
    $("#rentLines").innerHTML = c.items.length ? c.items.map(i => `<li><span>${i.label}</span><span>${money(i.amt)}</span></li>`).join("") + (rent.days > 1 ? `<li class="q"><span>For ${rent.days} days</span><span></span></li>` : "") : `<li class="q"><span>Nothing added yet</span><span></span></li>`;
    $("#rentTotal").textContent = money(c.total);
    $("#rentDeposit").textContent = money(C.rentalDeposit);
    $("#rentMsg").textContent = c.items.length ? "We'll confirm availability and send your invoice." : "Add at least one item to send a request.";
    $("#rentMsg").style.color = "";
  }
  ["rName","rPhone"].forEach(id => document.getElementById(id).addEventListener("input", () => document.getElementById(id === "rName" ? "r-name" : "r-phone").classList.remove("err")));
  $("#rentForm").addEventListener("submit", e => {
    e.preventDefault();
    const c = calc();
    if (!c.items.length) { $("#rentMsg").style.color = "#B03A2E"; return; }
    if (!markErrors([["r-date", !!rDate.value], ["r-name", !!val("rName")], ["r-phone", val("rPhone").replace(/\D/g,"").length >= 9]])) return;
    const msg = [`Hi ${C.brand}! I'd like to rent some pieces 🧺`, ``, ...c.items.map(i => `• ${i.label}: ${money(i.amt)}`), ``,
      `*Date:* ${fmtDate(rDate.value)} (${rent.days} day${rent.days > 1 ? "s" : ""})`, `*Collection:* ${rent.collect}`,
      `*Rental total:* ${money(c.total)} (+ ${money(C.rentalDeposit)} refundable deposit)`, ``,
      `*Name:* ${val("rName")}`, `*Phone:* ${val("rPhone")}`, val("rNotes") ? `*Notes:* ${val("rNotes")}` : null].filter(x => x !== null).join("\n");
    const url = wa(msg), w = window.open(url, "_blank");
    $("#rentMsg").innerHTML = w ? "WhatsApp should have opened with your request. Just press send!" : `Your request is ready. <a class="link" href="${url}" target="_blank" rel="noopener">Open WhatsApp to send it</a>`;
  });
  upd();
})();
