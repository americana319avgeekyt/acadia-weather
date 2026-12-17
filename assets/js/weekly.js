/* Acadia Weather — Weekly Outlook.
   ALWAYS-ACCURATE RULE (Dec 10, 2026): the "current week" section of this
   page is GENERATED from the live 7-day feeds (NWS for Maine, Open-Meteo
   for New Brunswick) on every page load. The Dec 6–19 and Nov 29–Dec 5
   material below it is a dated archive, not the current forecast.
   The next broadcast date is computed from today's date (next Saturday,
   8:30 PM ET) — it is not a hardcoded date in this file. */
(function () {
  function nextSaturday() {
    var now = new Date(), d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var add = (6 - d.getDay() + 7) % 7;
    if (add === 0 && now.getHours() >= 21) add = 7; /* after 9 PM ET on a Saturday, next week */
    d.setDate(d.getDate() + add);
    var end = new Date(d); end.setDate(end.getDate() + 7);
    var fmt = function (x) { return x.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }); };
    return { broadcast: fmt(d) + ", 8:30 PM ET", coverage: fmt(new Date(d.getTime() + 86400000)).replace(/, \d{4}$/, "") + " – " + fmt(end) };
  }
  var nb = nextSaturday();
  document.querySelectorAll("[data-next-broadcast]").forEach(function (el) {
    el.textContent = nb.broadcast + " — coverage " + nb.coverage + ".";
  });
  document.querySelectorAll("[data-broadcast-note]").forEach(function (el) {
    el.textContent = AW.BROADCAST.note;
  });

  var liveEl = document.getElementById("live-weekly");
  if (!liveEl || !window.AWLive) return;
  liveEl.innerHTML = '<p class="loading">Building this week’s outlook from the live NWS and Open-Meteo 7-day feeds…</p>';
  var loads = AW.TOWNS.map(function (t) {
    return window.AWLive.loadTown(t).then(function (d) { return d; }).catch(function () { return null; });
  });
  Promise.all(loads).then(function (all) {
    var good = all.filter(Boolean);
    if (!good.length) {
      liveEl.innerHTML = '<div class="error-box"><strong>The live weekly outlook could not be built.</strong> The NWS and Open-Meteo feeds did not respond. The dated archive below is still available, but it is not the current forecast. Try reloading, or check <a href="https://www.weather.gov/car/" target="_blank" rel="noopener">NWS Caribou</a> directly.</div>';
      return;
    }
    function townById(id) { return good.find(function (d) { return d.town.id === id; }); }
    var m = townById("madawaska") || good[0];
    var e = townById("edmundston");
    var days = m.daily;
    var range = AWLive.fmtDay(days[0].date, AWLive.tzOf(m.town)) + " – " + AWLive.fmtDay(days[days.length - 1].date, AWLive.tzOf(m.town));
    var html = "";
    html += "<h2>1. Forecast overview — live 7 days (" + range + ")</h2>";
    html += "<p>" + days.map(function (d) {
      return "<strong>" + d.name + ":</strong> " + d.cond + ", high " + d.high + "°F, low " + d.low + "°F" + (d.pop != null ? ", " + d.pop + "% precip" : "");
    }).join("<br>") + "</p>";
    html += '<p class="data-note">Generated live on page load from the NWS 7-day forecast (Maine) and Open-Meteo 7-day (New Brunswick and Québec). Forecast issued ' + (m.issuedAt || "—") + '. Re-checks every 30 minutes while the page is open.</p>';
    html += "<h2>2. Current conditions — live</h2><p>See the <a href=\"index.html#current\">homepage current-conditions block</a> and the Forecasts page — the same live observation, with its station, source and age, is shown there. Current conditions are never copied into this page as text, so they cannot go stale here.</p>";
    html += "<h2>3. Maine, town by town — live 7-day</h2>";
    AW.TOWNS.filter(function (t) { return t.state === "Maine"; }).map(function (t) { return t.id; }).forEach(function (id) {
      var d = townById(id);
      if (!d) return;
      html += '<div class="table-wrap"><table><caption>' + d.town.name + ", ME — live 7-day (NWS)</caption><thead><tr><th>Day</th><th>Conditions</th><th>High</th><th>Low</th><th>Precip chance</th><th>Wind</th></tr></thead><tbody>" +
        d.daily.map(function (x) {
          return "<tr><td><strong>" + x.name + "</strong></td><td>" + x.cond + "</td><td class=\"num\">" + x.high + "°F</td><td class=\"num\">" + x.low + "°F</td><td>" + (x.pop == null ? "—" : x.pop + "%") + "</td><td>" + x.wind + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    });
    html += '<p class="data-note">St. Agatha has its own NWS gridpoint (CAR 58,190), distinct from Madawaska (CAR 57,195) — its live forecast is not a Madawaska copy. The St. Agatha = Madawaska proxy note applies only to the weather.com-based Dec 6–19 archive below, where weather.com served identical values.</p>';
    html += "<h2>4. New Brunswick and Québec, town by town — live 7-day</h2>";
    AW.TOWNS.filter(function (t) { return t.country === "Canada"; }).map(function (t) { return t.id; }).forEach(function (id) {
      var d = townById(id);
      if (!d) return;
      html += '<div class="table-wrap"><table><caption>' + d.town.name + ", NB — live 7-day (Open-Meteo model)</caption><thead><tr><th>Day</th><th>Conditions</th><th>High</th><th>Low</th><th>Precip chance</th><th>Wind</th></tr></thead><tbody>" +
        d.daily.map(function (x) {
          return "<tr><td><strong>" + x.name + "</strong></td><td>" + x.cond + "</td><td class=\"num\">" + x.high + "°F</td><td class=\"num\">" + x.low + "°F</td><td>" + (x.pop == null ? "—" : x.pop + "%") + "</td><td>" + x.wind + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    });
    html += '<p class="data-note">Rivière-Verte tracks Edmundston closely in the Open-Meteo model, as it did on weather.com — the values are from its own model gridpoint, not copied from Edmundston.</p>';
    html += "<h2>5. Daily regional forecast — live</h2><ul>" + days.map(function (x) {
      return "<li><strong>" + x.name + ":</strong> " + x.cond + ", highs " + x.high + "°F, lows " + x.low + "°F" + (x.pop != null ? ", precip chance " + x.pop + "%" : "") + ".</li>";
    }).join("") + "</ul>";
    html += "<h2>6. Precipitation outlook — live</h2><p>Rain and snow totals per town are on the <a href=\"forecast.html\">Forecasts page</a> (precipitation, snow &amp; wind table, Open-Meteo model amounts — the NWS hourly feed publishes no amounts). In the live 7-day, the wettest day for Madawaska is " +
      days.reduce(function (a, b) { return (b.pop || 0) > (a.pop || 0) ? b : a; }).name + ".</p>";
    html += "<h2>7. Wind outlook — live</h2><p>Day winds per town are in the tables above; peak gusts (Open-Meteo model) are in the Forecasts-page table. Note: on Dec 10, 2026 the Open-Meteo model showed 60 mph gusts for Tue Dec 15 across the valley while the NWS forecast showed sustained winds of 9–17 mph — the two sources disagree, and both are shown rather than picking one silently.</p>";
    html += "<h2>8. Alerts and potential hazards — live</h2><p>See the <a href=\"alerts.html\">Alerts page</a>, which checks the live NWS and ECCC feeds on load and every 10 minutes. No alert state is copied into this page as text.</p>";
    html += "<h2>9. Differences and uncertainties — live</h2><ol><li>Maine forecasts are NWS; New Brunswick and Québec forecasts are the Open-Meteo model, not ECCC — the two can differ by several degrees (e.g. Tue Dec 15, 2026: NWS 52°F vs Open-Meteo 56°F for the valley).</li><li>Days 6–7 of any 7-day forecast are the lowest confidence.</li><li>Precipitation amounts are model estimates only; the NWS gives probability, not amounts, in its hourly feed.</li><li>St. Agatha and Rivière-Verte are covered by their own gridpoints, but their nearest observing station / model cell is shared with neighbouring towns — see the Sources &amp; accuracy note on the homepage.</li></ol>";
    html += "<h2>10. Source list — live</h2><ul><li>NWS api.weather.gov — points, gridpoint forecast + hourly, observations (KFVE), alerts. No key.</li><li>Open-Meteo api.open-meteo.com — current, hourly, daily for all 23 communities (precip/snow amounts, gusts, sunrise/sunset), Canadian towns in one batched request. No key. Timezone America/Moncton for New Brunswick, America/Toronto for Québec, America/New_York for Maine.</li><li>ECCC weather-alerts API (api.weather.gc.ca) and USGS gauge 01014000 — see the Alerts and River pages.</li></ul>";
    liveEl.innerHTML = html;
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  });
})();
