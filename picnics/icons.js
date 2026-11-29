/* Small drawings for the glass style and table linen options on the booking page */
(function(){
  const WOOD_D = "#A9805A";

  /* ---------- Glasses ---------- */
  const GLASS_KEYS = {"Wine glass":"wine","Champagne flute":"flute","Coupe":"coupe","Ribbed tumbler":"tumbler","Stemless wine glass":"stemless"};
  const MIX = ["wine","flute","coupe","tumbler"];
  function glass(kind, x, yb, s, stroke, fill){
    s = s || 1; stroke = stroke || "#8C958A"; fill = fill || "rgba(255,255,255,.75)";
    const X = v => (x + v*s).toFixed(1), Y = v => (yb - v*s).toFixed(1);
    const st = `stroke="${stroke}" stroke-width="${(1*Math.max(.8, s*.7)).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"`;
    const base = `<path d="M${X(-4)} ${Y(0)}H${X(4)}" fill="none" ${st}/>`;
    switch (kind) {
      case "flute": return `<g><path d="M${X(-2.6)} ${Y(25)}L${X(-2)} ${Y(13)}Q${X(0)} ${Y(10.5)} ${X(2)} ${Y(13)}L${X(2.6)} ${Y(25)}Z" fill="${fill}" ${st}/><path d="M${X(0)} ${Y(11)}V${Y(0)}" ${st}/>${base}</g>`;
      case "coupe": return `<g><path d="M${X(-7.5)} ${Y(17)}Q${X(-6)} ${Y(10.5)} ${X(0)} ${Y(10.5)}Q${X(6)} ${Y(10.5)} ${X(7.5)} ${Y(17)}Z" fill="${fill}" ${st}/><path d="M${X(0)} ${Y(10.5)}V${Y(0)}" ${st}/>${base}</g>`;
      case "tumbler": return `<g><path d="M${X(-4.8)} ${Y(14)}L${X(-4.2)} ${Y(0)}H${X(4.2)}L${X(4.8)} ${Y(14)}Z" fill="${fill}" ${st}/><path d="M${X(-2.2)} ${Y(13)}V${Y(1.5)}M${X(0)} ${Y(13)}V${Y(1.5)}M${X(2.2)} ${Y(13)}V${Y(1.5)}" fill="none" ${st} stroke-opacity=".7"/></g>`;
      case "stemless": return `<g><path d="M${X(-5)} ${Y(15)}Q${X(-6.6)} ${Y(0)} ${X(0)} ${Y(0)}Q${X(6.6)} ${Y(0)} ${X(5)} ${Y(15)}Z" fill="${fill}" ${st}/></g>`;
      default: return `<g><path d="M${X(-5.2)} ${Y(22)}Q${X(-6)} ${Y(11)} ${X(0)} ${Y(11)}Q${X(6)} ${Y(11)} ${X(5.2)} ${Y(22)}Z" fill="${fill}" ${st}/><path d="M${X(0)} ${Y(11)}V${Y(0)}" ${st}/>${base}</g>`;
    }
  }
  function glassIcon(name){
    if (name === "Mix it up") return `<svg width="54" height="40" viewBox="0 0 54 40" aria-hidden="true">${glass("flute",15,36,1.15,"currentColor","none")}${glass("coupe",28,36,1.15,"currentColor","none")}${glass("tumbler",41,36,1.15,"currentColor","none")}</svg>`;
    return `<svg width="54" height="40" viewBox="0 0 54 40" aria-hidden="true">${glass(GLASS_KEYS[name] || "wine",27,36,1.35,"currentColor","none")}</svg>`;
  }

  /* ---------- Table linen icons ---------- */
  function linenIcon(name){
    const top = `<path d="M12 15H52L58 23H6Z" fill="#E4CBA9" stroke="#A9805A" stroke-width="1"/><path d="M6 23H58V26H6Z" fill="${WOOD_D}"/><path d="M9 26V31M55 26V31" stroke="${WOOD_D}" stroke-width="2"/>`;
    const cloth = `<path d="M10 14H54L61 23V30Q57 33 53 30Q49 33 45 30Q41 33 37 30Q33 33 29 30Q25 33 21 30Q17 33 13 30Q9 33 3 30V23Z" fill="#FFFFFF" stroke="#B8BFAE" stroke-width="1"/>`;
    const runner = `<path d="M11 18H53L55 20.5H9Z" fill="#C47A70"/><path d="M9 20.5L7 30H11L12 21.5ZM55 20.5L57 30H53L52 21.5Z" fill="#C47A70"/>`;
    const art = name === "Tablecloth" ? cloth : name === "Both" ? cloth + runner : top + runner;
    return `<svg width="64" height="36" viewBox="0 0 64 36" aria-hidden="true">${art}</svg>`;
  }

  window.PicnicArt = {glassIcon, linenIcon};
})();
