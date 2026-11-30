(function(){
  const {$, $$, money, iso, addDays, fmtDate, val, wa, markErrors} = U, C = SITE.CONFIG, R = SITE.RENTALS;
  const HOURS = C.rentalHours || 6, LATE = C.rentalLateFee || 100, BACK = C.rentalEveningReturn || "10:00", EVE_FROM = C.rentalEveningCollectFrom || "15:00";
  const TIMES = C.rentalCollectTimes || ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"];
  const rent = {qty:{}, length:"day", time:"", collect:"I'll collect"};
  const full = () => rent.length === "evening";
  const priceOf = r => full() ? (r.evening || r.price) : r.price;
  const addH = (t, h) => { const [a, b] = t.split(":").map(Number); return `${String((a + h) % 24).padStart(2, "0")}:${String(b).padStart(2, "0")}`; };
  const latestShort = C.rentalDayLatestCollect || addH("20:00", -HOURS);
  const timeOK = t => full() ? t >= EVE_FROM : t <= latestShort;
  const returnBy = () => !rent.time ? "" : full() ? `${BACK} the next morning` : `${addH(rent.time, HOURS)} the same day`;

  const renderItems = () => $("#rentItems").innerHTML = R.map(r => `<div class="srow"><div><b>${r.name}</b><small>${r.note ? r.note + " · " : ""}${full() ? `Daytime ${money(r.price)} · <b>Evening ${money(r.evening || r.price)}</b>` : `<b>Daytime ${money(r.price)}</b> · Evening ${money(r.evening || r.price)}`}</small></div>
    <div class="stepper" style="background:#fff"><button type="button" data-r="${r.id}" data-d="-1" aria-label="Remove one">−</button><output id="rq-${r.id}">0</output><button type="button" data-r="${r.id}" data-d="1" aria-label="Add one">+</button></div></div>`).join("");
  renderItems();
  $("#rTimes").innerHTML = TIMES.map(t => `<button type="button" class="chip" data-t="${t}">${t}</button>`).join("");

  $("#rentItems").addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (!b) return; rent.qty[b.dataset.r] = Math.max(0, Math.min(20, (rent.qty[b.dataset.r]||0) + Number(b.dataset.d))); upd(); });
  $("#rLength").addEventListener("click", e => { const c = e.target.closest(".chip"); if (!c) return; rent.length = c.dataset.v; if (rent.time && !timeOK(rent.time)) rent.time = ""; renderItems(); upd(); });
  $("#rTimes").addEventListener("click", e => { const c = e.target.closest(".chip"); if (!c || c.hidden) return; rent.time = c.dataset.t; $("#r-time").classList.remove("err"); upd(); });
  $("#rCollect").addEventListener("click", e => { const c = e.target.closest(".chip"); if (!c) return; rent.collect = c.dataset.v; $$("#rCollect .chip").forEach(x => x.classList.toggle("sel", x === c)); });
  const rDate = $("#rDate"); rDate.min = iso(addDays(1)); rDate.max = iso(addDays(C.maxAdvanceDays));
  rDate.addEventListener("input", () => $("#r-date").classList.remove("err"));
  const calc = () => { const items = R.filter(r => rent.qty[r.id]).map(r => ({label:`${rent.qty[r.id]} × ${r.name}`, amt:priceOf(r)*rent.qty[r.id]})); return {items, total: items.reduce((s,i) => s+i.amt, 0)}; };
  function upd(){
    R.forEach(r => $("#rq-"+r.id).textContent = rent.qty[r.id]||0);
    $$("#rLength .chip").forEach(c => c.classList.toggle("sel", c.dataset.v === rent.length));
    $$("#rTimes .chip").forEach(c => { c.hidden = !timeOK(c.dataset.t); c.classList.toggle("sel", c.dataset.t === rent.time); });
    $("#rLengthHint").innerHTML = full()
      ? `Collect from ${EVE_FROM}, enjoy your evening, and bring everything back by <b>${BACK} the next morning</b>. Because the pieces stay with you overnight, evening rentals cost a little more.`
      : `Collect in the morning (by ${latestShort}) and bring everything back within <b>${HOURS} hours</b>, the same day. That's time to set up, enjoy your picnic and pack up. Picnicking in the evening? Choose <b>Evening</b>.`;
    $("#rReturnHint").innerHTML = rent.time
      ? `Please return everything by <b>${returnBy()}</b>. Late returns are ${money(LATE)} per hour.`
      : (full() ? `Evening collections are from ${EVE_FROM}.` : `Latest daytime collection is ${latestShort}.`);
    const c = calc();
    $("#rentLines").innerHTML = c.items.length ? c.items.map(i => `<li><span>${i.label}</span><span>${money(i.amt)}</span></li>`).join("") + `<li class="q"><span>${full() ? "Evening rental, back next morning" : "Daytime rental, " + HOURS + " hours"}</span><span></span></li>` : `<li class="q"><span>Nothing added yet</span><span></span></li>`;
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
    if (!markErrors([["r-date", !!rDate.value], ["r-time", !!rent.time], ["r-name", !!val("rName")], ["r-phone", val("rPhone").replace(/\D/g,"").length >= 9]])) return;
    const msg = [`Hi ${C.brand}! I'd like to rent some pieces 🧺`, ``, ...c.items.map(i => `• ${i.label}: ${money(i.amt)}`), ``,
      `*Rental:* ${full() ? "Evening (back next morning)" : "Daytime (" + HOURS + " hours)"}`,
      `*Date:* ${fmtDate(rDate.value)}`, `*Collection time:* ${rent.time}`, `*Return by:* ${returnBy()}`, `*Collection:* ${rent.collect}`,
      `*Rental total:* ${money(c.total)} (+ ${money(C.rentalDeposit)} refundable deposit)`, ``,
      `*Name:* ${val("rName")}`, `*Phone:* ${val("rPhone")}`, val("rNotes") ? `*Notes:* ${val("rNotes")}` : null].filter(x => x !== null).join("\n");
    const url = wa(msg), w = window.open(url, "_blank");
    $("#rentMsg").innerHTML = w ? "WhatsApp should have opened with your request. Just press send!" : `Your request is ready. <a class="link" href="${url}" target="_blank" rel="noopener">Open WhatsApp to send it</a>`;
  });
  upd();
})();
