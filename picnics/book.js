/* Booking builder */
(function(){
  const {$, $$, money, pad, iso, addDays, fmtDate, val, wa, markErrors} = U;
  const {CONFIG, PACKAGES, EXTRAS, THEMES, GLASSES, OCCASIONS, PLACES, PRIVATE} = SITE;
  const PARKS = SITE.PARKS || [];
  const isPark = () => PARKS.includes(state.place);
  const state = {pkg:"pretty", guests:2, extraTime:0, extras:new Set(), theme:"", time:"", linen:"", glass:"", place:"", foodSel:new Set(), touches:new Set()};
  const FOOD = SITE.FOOD || {sizes:[], boxes:[]}, TOUCHES = SITE.TOUCHES || [];
  const foodBox = id => FOOD.boxes.find(b => b.id === id);
  const foodSize = () => FOOD.sizes.find(z => state.guests <= z.guests) || null;
  const pkg = () => PACKAGES.find(p => p.id === state.pkg);
  const priceFor = (p, g) => p.base + Math.max(0, g - p.min) * p.extraGuest;
  const timeCost = n => Math.floor(n/2)*250 + (n%2)*150;
  const timeLabel = n => n === 0 ? "None" : (n >= 2 ? `+${Math.floor(n/2)}h${n%2 ? " 30m" : ""}` : "+30m");
  const guestsTxt = p => p.min === p.max ? `${p.min} guests` : `${p.min}–${p.max} guests`;

  /* Render controls */
  $("#pkgOptions").innerHTML = PACKAGES.map(p => `<label class="opt" data-id="${p.id}"><input type="radio" name="pkg" value="${p.id}"><img src="${p.img}.webp" alt=""><span><b>${p.name}</b><small>${guestsTxt(p)} · ${p.hours} hrs${p.tag === "Coming soon" ? " · coming soon" : ""}</small></span><span class="p">${money(p.base)}</span></label>`).join("");
  $("#pkgOptions").addEventListener("change", e => { if (e.target.name === "pkg") selectPackage(e.target.value); });
  $("#place").insertAdjacentHTML("beforeend", PLACES.map(g => `<optgroup label="${g.group}">${g.items.map(i => `<option>${i}</option>`).join("")}</optgroup>`).join(""));
  $("#place").addEventListener("change", e => selectPlace(e.target.value));
  $("#occasion").insertAdjacentHTML("beforeend", OCCASIONS.map(o => `<option>${o.replace(/&/g,"&amp;")}</option>`).join(""));
  $("#occasion").addEventListener("change", () => update());
  const sw = t => t.colors.map(c => `<em style="background:${c}"></em>`).join("");
  $("#themeChips").innerHTML = THEMES.map(t => `<button type="button" class="chip" data-theme="${t.id}"><span class="sw">${sw(t)}</span>${t.id}</button>`).join("") + `<button type="button" class="chip" data-theme="Help me choose">Help me choose</button>`;
  const ART = window.PicnicArt;
  $("#glassChips").innerHTML = GLASSES.map(g => ART ? `<button type="button" class="chip vis" data-glass="${g}">${ART.glassIcon(g)}<span>${g}</span></button>` : `<button type="button" class="chip" data-glass="${g}">${g}</button>`).join("");
  $("#timeChips").innerHTML = CONFIG.startTimes.map(t => `<button type="button" class="chip" data-time="${t}">${t}</button>`).join("");

  document.addEventListener("click", e => {
    let c;
    if ((c = e.target.closest("#themeChips .chip"))) { state.theme = state.theme === c.dataset.theme ? "" : c.dataset.theme; paint(); }
    else if ((c = e.target.closest("#glassChips .chip"))) { state.glass = state.glass === c.dataset.glass ? "" : c.dataset.glass; paint(); }
    else if ((c = e.target.closest("#linenChips .chip"))) { state.linen = c.dataset.linen; paint(); }
    else if ((c = e.target.closest("#timeChips .chip")) && !c.disabled && !c.hidden) { state.time = c.dataset.time; $("#f-time").classList.remove("err"); update(); }
  });
  function paint(){
    $$("#themeChips .chip").forEach(c => c.classList.toggle("sel", c.dataset.theme === state.theme));
    $$("#glassChips .chip").forEach(c => c.classList.toggle("sel", c.dataset.glass === state.glass));
    $$("#linenChips .chip").forEach(c => c.classList.toggle("sel", c.dataset.linen === state.linen));
    $$("#timeChips .chip").forEach(c => c.classList.toggle("sel", c.dataset.time === state.time));
    if (typeof paintTimes === "function") paintTimes();
    $$(".opt[data-id]").forEach(o => { const on = o.dataset.id === state.pkg; o.classList.toggle("sel", on); o.querySelector("input").checked = on; });
  }
  function setOccasion(o){
    $("#occasion").value = o;
    if (o === "Paint & sip") state.extras.add("paint");
    if (o === "Birthday") state.extras.add("balloons");
  }
  function selectPlace(id){
    state.place = id;
    const priv = PRIVATE.includes(id);
    $("#areaLabel").innerHTML = priv ? "Address or location" : "Spot details <em>(optional)</em>";
    $("#area").placeholder = priv ? "Street address, venue name or the spot you have in mind" : "e.g. near the river, under the trees, by the gazebo";
    $("#f-place").classList.remove("err"); $("#f-area").classList.remove("err");
    if (state.time && !timeAllowed(state.time)) state.time = "";
    update();
  }
  function selectPackage(id){
    state.pkg = id;
    const p = pkg();
    state.guests = Math.min(p.max, Math.max(p.min, state.guests));
    EXTRAS.forEach(x => { if ((x.includedIn && x.includedIn.includes(id)) || (x.onlyFor && !x.onlyFor.includes(id))) state.extras.delete(x.id); });
    $("#linenChips").innerHTML = p.linen.map(l => ART ? `<button type="button" class="chip vis" data-linen="${l}">${ART.linenIcon(l)}<span>${l === "Both" ? "Runner & tablecloth" : l}</span></button>` : `<button type="button" class="chip" data-linen="${l}">${l}</button>`).join("");
    if (!p.linen.includes(state.linen)) state.linen = p.linen[0];
    $("#linenHint").textContent = id === "handy" ? "The Handy Picnic includes a runner or a tablecloth." : "Want a particular tablecloth colour or style? Add it below.";
    if (state.time && !timeAllowed(state.time)) state.time = "";
    if (dateIn.value && !isOpen(dateIn.value)) { dateIn.value = ""; state.time = ""; $("#dateHint").textContent = "Big groups need at least 3 working days' notice, so please choose a later date."; }
    else if (!dateIn.value) $("#dateHint").textContent = isBig() ? "Big groups need at least 3 working days' notice." : "";
    renderCal();
    update();
  }
  $$("[data-step]").forEach(b => b.addEventListener("click", () => {
    const d = Number(b.dataset.d), p = pkg();
    if (b.dataset.step === "guests") state.guests = Math.min(p.max, Math.max(p.min, state.guests + d));
    else state.extraTime = Math.min(4, Math.max(0, state.extraTime + d));
    update();
  }));
  function renderExtras(){
    const p = pkg();
    const row = x => {
      const incl = x.includedIn && x.includedIn.includes(p.id);
      const price = incl ? "Included" : x.quote ? "On quote" : (x.from ? "from " : "") + money(x.price) + (x.perPerson ? " pp" : "");
      return `<label class="extra${incl ? " incl" : ""}"><input type="checkbox" value="${x.id}" ${incl ? "disabled" : ""} ${state.extras.has(x.id) && !incl ? "checked" : ""}><span class="box"></span><span class="body"><b>${x.name}</b><small>${x.note}</small></span><span class="amt">${price}</span></label>`;
    };
    $("#extrasPriced").innerHTML = EXTRAS.filter(x => !x.quote).map(row).join("");
    $("#extrasQuoted").innerHTML = EXTRAS.filter(x => x.quote && (!x.onlyFor || x.onlyFor.includes(p.id))).map(row).join("");
  }
  /* Food menus, build-your-own items and personal touches */
  const boxRow = b => `<div class="extra-wrap"><label class="extra"><input type="checkbox" value="${b.id}"><span class="box"></span><span class="body"><b>${b.name}</b><small>${b.blurb}</small></span><span class="amt" data-price="${b.id}"></span></label><details class="inside"><summary>What's inside</summary><ul data-items="${b.id}"></ul></details></div>`;
  $("#foodBoxes").innerHTML = FOOD.boxes.filter(b => b.kind === "box").map(boxRow).join("");
  $("#foodPlatters").innerHTML = FOOD.boxes.filter(b => b.kind === "platter").map(boxRow).join("");
  function paintFood(){
    const z = foodSize();
    $("#foodSize").innerHTML = z ? `Sized for your group of ${state.guests}: <b>${z.label}</b> (serves up to ${z.guests}). Picnic boxes include drinks.` : `For groups of more than ${FOOD.sizes[FOOD.sizes.length-1].guests}, we'll make up your boxes to suit and send you a quote.`;
    FOOD.boxes.forEach(b => {
      const s = z && b.sizes[z.id];
      $(`[data-price="${b.id}"]`).textContent = s ? money(s.price) : "On quote";
      const big = FOOD.sizes[FOOD.sizes.length-1].id;
      const items = (s || b.sizes[big]).items.slice();
      if (b.kind === "box") items.push(FOOD.drinkNote);
      $(`[data-items="${b.id}"]`).innerHTML = (s ? "" : `<li><i>Our largest size, shown as a guide:</i></li>`) + items.map(i => `<li>${i}</li>`).join("");
    });
  }
  $("#touchList").innerHTML = TOUCHES.map(t => `<label class="extra"><input type="checkbox" value="${t.id}"><span class="box"></span><span class="body"><b>${t.name}</b><small>${t.note}</small></span><span class="amt">On quote</span></label>`).join("");
  $("#foodCard").addEventListener("change", e => {
    if (e.target.type === "checkbox") e.target.checked ? state.foodSel.add(e.target.value) : state.foodSel.delete(e.target.value);
    update(false);
  });
  $("#touchCard").addEventListener("change", e => {
    if (e.target.type !== "checkbox") return;
    e.target.checked ? state.touches.add(e.target.value) : state.touches.delete(e.target.value);
    update(false);
  });
  $("#extrasCard").addEventListener("change", e => {
    if (e.target.type !== "checkbox") return;
    e.target.checked ? state.extras.add(e.target.value) : state.extras.delete(e.target.value);
    update(false);
  });

  /* Date: availability calendar */
  const dateIn = $("#date"), maxD = addDays(CONFIG.maxAdvanceDays);
  const toMin = t => { const [h, m] = t.split(":").map(Number); return h*60 + m; };
  const slotTime = (v, t) => { const d = new Date(v + "T00:00"); d.setMinutes(toMin(t)); return d; };
  const slotOK = (v, t) => slotTime(v, t) - new Date() >= CONFIG.minNoticeHours * 3600e3;
  /* Big groups (Pretty Party, Grand Gathering) need at least 3 working days' notice */
  const isBig = () => (CONFIG.bigGroupPackages || []).includes(state.pkg);
  const bigEarliest = (() => { const d = new Date(); d.setHours(0,0,0,0); let n = 0; while (n < (CONFIG.bigGroupWorkingDays || 3)) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n++; } return iso(d); })();
  function isOpen(v){
    if (CONFIG.blockedDates.includes(v)) return false;
    if (isBig() && v < bigEarliest) return false;
    const d = new Date(v + "T00:00");
    if (d > maxD) return false;
    if (!CONFIG.startTimes.some(t => slotOK(v, t))) return false;
    if (CONFIG.extraOpenDates.includes(v)) return true;
    if (CONFIG.openEveryDay.some(([a, b]) => v >= a && v <= b)) return true;
    return CONFIG.openWeekdays.includes(d.getDay());
  }
  let calMonth = (() => { const d = new Date(); d.setDate(1); d.setHours(0,0,0,0); for (let i = 0; i < 60; i++) { const x = addDays(i); if (isOpen(iso(x))) { x.setDate(1); return x; } } return d; })();
  function renderCal(){
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
    const thisMonth = new Date(); thisMonth.setDate(1); thisMonth.setHours(0,0,0,0);
    let cells = "";
    for (let i = 0; i < lead; i++) cells += "<span></span>";
    for (let d = 1; d <= days; d++) {
      const v = iso(new Date(y, m, d)), open = isOpen(v);
      cells += `<button type="button" data-d="${v}" ${open ? "" : "disabled"} class="${v === dateIn.value ? "sel" : ""}">${d}</button>`;
    }
    $("#cal").innerHTML = `<div class="cal-head"><button type="button" class="cal-nav" data-nav="-1" ${calMonth <= thisMonth ? "disabled" : ""} aria-label="Previous month">‹</button><b>${first.toLocaleDateString("en-ZA", {month:"long", year:"numeric"})}</b><button type="button" class="cal-nav" data-nav="1" aria-label="Next month">›</button></div>
      <div class="cal-grid cal-dow">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(x => `<span>${x}</span>`).join("")}</div>
      <div class="cal-grid">${cells}</div>`;
  }
  $("#cal").addEventListener("click", e => {
    const nav = e.target.closest("[data-nav]"), day = e.target.closest("[data-d]");
    if (nav) { calMonth.setMonth(calMonth.getMonth() + Number(nav.dataset.nav)); renderCal(); }
    else if (day && !day.disabled) {
      dateIn.value = day.dataset.d;
      if (state.time && !slotOK(dateIn.value, state.time)) state.time = "";
      $("#f-date").classList.remove("err");
      $("#dateHint").textContent = "Lovely, that date is open for requests. We'll confirm availability when you send your request.";
      renderCal(); update();
    }
  });
  /* Parks close around sunset, so park picnics have an earlier last start */
  /* We pack up by 21:00, so 4-hour picnics start by 17:00 and 3-hour picnics by 18:00 */
  const DAY_END = toMin(CONFIG.dayEnd || "21:00");
  const latestFor = () => { const m = DAY_END - pkg().hours * 60; return `${pad(Math.floor(m/60))}:${pad(m % 60)}`; };
  const timeAllowed = t => toMin(t) + pkg().hours * 60 <= DAY_END && (!isPark() || toMin(t) <= toMin(CONFIG.parkLastStart || "15:00"));
  function paintTimes(){
    $$("#timeChips .chip").forEach(c => {
      c.hidden = !timeAllowed(c.dataset.time);
      c.disabled = !!dateIn.value && !slotOK(dateIn.value, c.dataset.time);
    });
    const note = $("#timeNote");
    if (note) note.innerHTML = isPark()
      ? `Parks close around sunset, so the latest start at a park is <b>${CONFIG.parkLastStart || "15:00"}</b>. Beaches, homes and venues can start as late as ${latestFor()} for this package.`
      : `${pkg().name} is ${pkg().hours} hours. Park picnics start by ${CONFIG.parkLastStart || "15:00"}; beaches, homes and venues can start as late as ${latestFor()}, as we pack up by ${CONFIG.dayEnd || "21:00"}.`;
  }
  function endTime(){
    if (!state.time) return "";
    const [h, m] = state.time.split(":").map(Number);
    const mins = h*60 + m + pkg().hours*60 + state.extraTime*30;
    return `${pad(Math.floor(mins/60) % 24)}:${pad(mins % 60)}`;
  }

  /* Pricing */
  const depositFor = p => (p.deposit != null ? p.deposit : CONFIG.securityDeposit);
  function calc(){
    const p = pkg(), lines = [], quotes = [];
    let from = false;
    lines.push({label:`${p.name} · ${state.guests} guests`, amt: priceFor(p, state.guests)});
    if ((SITE.SOUTH || []).includes(state.place)) lines.push({label:"Travel fee", amt: CONFIG.southTravelFee});
    if (state.extraTime) lines.push({label:`Extra time (${timeLabel(state.extraTime).slice(1)})`, amt: timeCost(state.extraTime)});
    EXTRAS.forEach(x => {
      if (!state.extras.has(x.id) || (x.includedIn && x.includedIn.includes(p.id))) return;
      if (x.quote) { quotes.push(x.name); return; }
      if (x.from) from = true;
      const amt = x.perPerson ? x.price * state.guests : x.price;
      lines.push({label: x.perPerson ? `${x.name} (${state.guests} × ${money(x.price)})` : x.name, amt, from: x.from});
    });
    const fz = foodSize();
    state.foodSel.forEach(id => {
      const f = foodBox(id); if (!f) return;
      const s = fz && f.sizes[fz.id];
      if (s) lines.push({label:`${f.name} (${fz.label}, serves ${fz.guests})`, amt: s.price, cat:"food"});
      else quotes.push(`${f.name} for ${state.guests} guests`);
    });
    TOUCHES.forEach(t => { if (state.touches.has(t.id)) quotes.push(t.name); });
    const total = lines.reduce((s, l) => s + l.amt, 0), deposit = depositFor(p);
    return {lines, quotes, from, total, deposit, grand: total + deposit};
  }
  function update(rerender = true){
    const p = pkg(), c = calc();
    if (rerender) renderExtras();
    $("#guestsOut").textContent = state.guests;
    $("#timeOut").textContent = timeLabel(state.extraTime);
    $('[data-step="guests"][data-d="-1"]').disabled = state.guests <= p.min;
    $('[data-step="guests"][data-d="1"]').disabled = state.guests >= p.max;
    $('[data-step="time"][data-d="-1"]').disabled = state.extraTime <= 0;
    $('[data-step="time"][data-d="1"]').disabled = state.extraTime >= 4;
    $("#guestHint").textContent = p.min === p.max ? `${p.name} is for ${p.min} guests` : `${guestsTxt(p)} · ${money(p.extraGuest)} per extra guest`;
    const late = state.time && toMin(state.time) + p.hours*60 + state.extraTime*30 > DAY_END;
    $("#endHint").innerHTML = (state.time ? `Your picnic runs ${state.time}–${endTime()}. We set up before you arrive.` : `${p.name} is ${p.hours} hours. We set up before you arrive.`)
      + (late ? ` <br>We pack up by ${CONFIG.dayEnd || "21:00"}. Want to stay later? Mention it in your request and we'll arrange to collect everything the next morning, at an extra cost.` : "");
    paintFood();
    const hasFood = state.foodSel.size > 0;
    const foodSoon = hasFood && dateIn.value && state.time && (slotTime(dateIn.value, state.time) - new Date()) < (FOOD.noticeHours || 48) * 3600e3;
    $("#foodHint").innerHTML = foodSoon ? `Food needs at least ${FOOD.noticeHours || 48} hours' notice. For this date, please bring your own, or <a class="link" href="${wa("Hi! Can you still do food for my picnic?")}" target="_blank" rel="noopener">message us</a> and we'll see what we can do.`
      : (hasFood ? "Items depend on what's in store on the day. If something's unavailable, we'll swap it for something just as good. Let us know about allergies or dietary needs in your notes." : "");
    $("#sumName").textContent = p.name;
    $("#sumDate").textContent = dateIn.value ? fmtDate(dateIn.value) : "Not chosen";
    $("#sumTime").textContent = state.time ? `${state.time}–${endTime()}` : "Not chosen";
    $("#sumGuests").textContent = state.guests;
    $("#sumPlace").textContent = state.place || "Not chosen";
    $("#sumLines").innerHTML = c.lines.map(l => `<li class="${l.incl ? "incl" : ""}"><span>${l.label}</span><span>${l.incl ? "Included" : (l.from ? "from " : "") + money(l.amt)}</span></li>`).join("")
      + c.quotes.map(q => `<li class="q"><span>${q}</span><span>On quote</span></li>`).join("");
    $("#sumTotal").innerHTML = (c.from ? "<small>from</small>" : "") + money(c.total);
    const bar = $("#barTotal"); if (bar) bar.textContent = (c.from ? "from " : "") + money(c.grand);
    $("#sumDeposit").textContent = money(c.deposit);
    $("#sumGrand").textContent = (c.from ? "from " : "") + money(c.grand);
    paint();
  }

  /* Send */
  function buildMessage(){
    const p = pkg(), c = calc();
    const touchNames = TOUCHES.filter(t => state.touches.has(t.id)).map(t => t.name);
    const foodQ = c.quotes.filter(q => FOOD.boxes.some(b => q.startsWith(b.name + " for ")));
    const extras = c.lines.slice(1).filter(l => l.cat !== "food").map(l => `• ${l.label}: ${l.incl ? "included" : (l.from ? "from " : "") + money(l.amt)}`).concat(c.quotes.filter(q => !touchNames.includes(q) && !foodQ.includes(q)).map(q => `• ${q}: please quote`));
    const food = c.lines.filter(l => l.cat === "food").map(l => `• ${l.label}: ${money(l.amt)}`).concat(foodQ.map(q => `• ${q}: please quote`)).concat(val("foodIdea") ? [`• Request: ${val("foodIdea")}`] : []);
    const touches = touchNames.map(n => `• ${n}`).concat(val("touchIdea") ? [`• Idea: ${val("touchIdea")}`] : []);
    return [
      `Hi ${CONFIG.brand}! I'd like to book a picnic 🧺`, ``,
      `*Package:* ${p.name}`, `*Guests:* ${state.guests}`,
      `*Food:* ${food.length ? "\n" + food.join("\n") : "None, we'll bring our own"}`,
      `*Occasion:* ${val("occasion") || "Not specified"}`, `*Theme:* ${state.theme || "Not chosen"}`,
      `*Table linen:* ${state.linen}`, `*Glasses:* ${state.glass || "No preference"}`,
      val("colours") ? `*Colours / details:* ${val("colours")}` : null,
      `*Location:* ${state.place}${val("area") ? " – " + val("area") : ""}`,
      `*Date:* ${fmtDate(dateIn.value)}`, `*Time:* ${state.time} – ${endTime()}`, ``,
      `*Extras:*`, extras.length ? extras.join("\n") : "None", ``,
      touches.length ? `*Personal touches (please quote):*\n${touches.join("\n")}\n` : null,
      `*Picnic total:* ${c.from ? "from " : ""}${money(c.total)}`,
      `*Refundable damage deposit:* ${money(c.deposit)}`,
      `*Total to pay:* ${c.from ? "from " : ""}${money(c.grand)}`, ``,
      `*Name:* ${val("name")}`, `*Phone:* ${val("phone")}`,
      val("email") ? `*Email:* ${val("email")}` : null, val("notes") ? `*Notes:* ${val("notes")}` : null
    ].filter(x => x !== null).join("\n");
  }
  window.buildMessage = buildMessage;
  ["area","name","phone"].forEach(id => document.getElementById(id).addEventListener("input", () => document.getElementById("f-" + id).classList.remove("err")));
  const validate = () => markErrors([
      ["f-date", !!dateIn.value], ["f-time", !!state.time], ["f-place", !!state.place],
      ["f-area", !PRIVATE.includes(state.place) || !!val("area")],
      ["f-name", !!val("name")], ["f-phone", val("phone").replace(/\D/g, "").length >= 9]
    ]);
  $("#emailLink").addEventListener("click", e => {
    e.preventDefault();
    if (!validate()) return;
    const body = buildMessage().replace(/\*/g, "");
    const url = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Picnic request: " + pkg().name)}&body=${encodeURIComponent(body)}`;
    location.href = url;
    $("#sentMsg").innerHTML = `Your email should have opened with your request filled in. If it didn't, email us at <b>${CONFIG.email}</b>.`;
    $("#sentMsg").classList.add("show");
  });
  $("#bookingForm").addEventListener("submit", e => {
    e.preventDefault();
    if (!validate()) return;
    const url = wa(buildMessage()), w = window.open(url, "_blank");
    $("#sentMsg").innerHTML = w ? "WhatsApp should have opened with your request filled in. Just press <b>send</b> and we'll get back to you." : `Your request is ready. <a class="link" href="${url}" target="_blank" rel="noopener">Open WhatsApp to send it</a>`;
    $("#sentMsg").classList.add("show");
  });

  /* Mobile bar */
  const bar = $("#mobileBar");
  if (bar) new IntersectionObserver(es => es.forEach(en => bar.classList.toggle("hide", en.isIntersecting)), {threshold:.05}).observe($("#summary"));

  /* Start from URL, e.g. book.html?package=luxe&occasion=Proposal */
  const q = new URLSearchParams(location.search);
  const startPkg = PACKAGES.some(p => p.id === q.get("package")) ? q.get("package") : "pretty";
  if (q.get("occasion") && OCCASIONS.includes(q.get("occasion"))) setOccasion(q.get("occasion"));
  selectPackage(startPkg);
  const startPlace = q.get("place");
  if (startPlace && PLACES.some(g => g.items.includes(startPlace))) { $("#place").value = startPlace; selectPlace(startPlace); }
  renderCal();
})();
