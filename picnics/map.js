/* Locations map (Leaflet + CARTO light tiles, with Rose's free CARTO basemaps key) */
(function(){
  const el = document.getElementById("map");
  if (!el) return;
  if (!window.L) { el.innerHTML = '<p class="map-fallback">The map couldn\'t load. All our locations are listed below.</p>'; return; }
  const map = L.map(el, {scrollWheelZoom: false});
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  L.tileLayer("https://basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}.png?key=cb1_5i5l_1_e8439f6ec3b971d4afc9c7b9", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
  }).addTo(map);
  const pts = [];
  (window.PINS || []).forEach(p => {
    const colour = p.region === "north" ? "#323C22" : "#C47A70";
    const m = L.circleMarker([p.lat, p.lng], {radius: 10, color: "#fff", weight: 3, fillColor: colour, fillOpacity: 1}).addTo(map);
    m.bindPopup(`<div class="pop"><b>${p.name}</b><small>${p.area}</small>
      <a class="btn" href="book.html?place=${encodeURIComponent(p.label)}">Book here</a>
      <a class="pop-dir" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ", " + p.area + ", Cape Town")}" target="_blank" rel="noopener">Get directions</a></div>`);
    pts.push([p.lat, p.lng]);
  });
  if (pts.length) map.fitBounds(pts, {padding: [40, 40]});
})();
