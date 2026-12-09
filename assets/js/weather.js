/* Acadia Weather — live weather.
   Layout inspiration (style only, no branding copied): WAGM Presque Isle —
   lead story, big current block, Hourly / 3-Day / 7-Day / Weekend tabs,
   hourly table, panels grid; WeatherUSA — town temperature strip,
   Details table (dew point / humidity / feels like / wind / pressure),
   Astronomy (sunrise / sunset / day length).
   Maine towns: National Weather Service api.weather.gov (no key).
   New Brunswick towns: Open-Meteo, clearly labelled as such — never
   labelled as ECCC/NWS data. Official ECCC text forecasts are linked
   from every NB town card. Sunrise/sunset/day length come from
   Open-Meteo daily data for every town (labelled). Open-Meteo has no
   moonrise/moonset, so no moon times are shown anywhere — they are
   omitted rather than invented. Failures show an honest error state,
   never invented numbers. */
(function () {
  var UA = { "Accept": "application/geo+json" };
  var WMO = { 0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Depositing rime fog", 51: "Light drizzle", 53: "Drizzle", 55: "Dense drizzle",
    56: "Freezing drizzle", 57: "Dense freezing drizzle", 61: "Slight rain", 63: "Rain", 65: "Heavy rain",
    66: "Freezing rain", 67: "Heavy freezing rain", 71: "Slight snow", 73: "Snow", 75: "Heavy snow",
    77: "Snow grains", 80: "Slight rain showers", 81: "Rain showers", 82: "Violent rain showers",
    85: "Slight snow showers", 86: "Heavy snow showers", 95: "Thunderstorm",
    96: "Thunderstorm with slight hail", 99: "Thunderstorm with heavy hail" };
  function dirName(d) {
    if (d == null) return "—";
    var dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    return dirs[Math.round(d / 22.5) % 16];
  }
  function fmtTime(iso, tz) {
    try { return new Date(iso).toLocaleString("en-US", { timeZone: tz, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
    catch (e) { return iso; }
  }
  function fmtTimeShort(iso, tz) {
    try { return new Date(iso).toLocaleString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }); }
    catch (e) { return iso; }
  }
  function fmtDay(iso) {
    try { return new Date(iso).toLocaleDateString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric" }); }
    catch (e) { return iso; }
  }
  function cToF(c) { return c == null ? null : c * 9 / 5 + 32; }
  function kmhToMph(k) { return k * 0.621371; }
  function tempHtml(f) { return f == null ? "—" : '<span data-temp-f="' + Math.round(f) + '">' + Math.round(f) + "&deg;F</span>"; }
  function errHtml(msg, link, linkText) {
    return '<p class="loading">Data unavailable right now.</p><div class="error-box">' + msg +
      (link ? ' <a href="' + link + '" target="_blank" rel="noopener">' + (linkText || "Check the official source") + " &nearr;</a>" : "") + "</div>";
  }
  function fetchJSON(url) {
    return fetch(url, { headers: UA }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }
  function tzOf(town) { return town.country === "Canada" ? "America/Toronto" : "America/New_York"; }

  /* --- Fetchers --- */
  function nwsCurrent(town) {
    return fetchJSON("https://api.weather.gov/points/" + town.lat + "," + town.lon)
      .then(function (pt) { return fetchJSON(pt.properties.observationStations); })
      .then(function (st) {
        var id = st.features[0].properties.stationIdentifier;
        return fetchJSON("https://api.weather.gov/stations/" + id + "/observations/latest")
          .then(function (o) { return { obs: o.properties, station: id }; });
      });
  }
  function nwsForecast(town) {
    return fetchJSON("https://api.weather.gov/points/" + town.lat + "," + town.lon)
      .then(function (pt) {
        return Promise.all([
          fetchJSON(pt.properties.forecast),
          fetchJSON(pt.properties.forecastHourly)
        ]).then(function (res) { return { daily: res[0].properties, hourly: res[1].properties }; });
      });
  }
  function omForecast(town) {
    var q = "latitude=" + town.lat + "&longitude=" + town.lon +
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,pressure_msl,dew_point_2m" +
      "&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m,dew_point_2m" +
      "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,weather_code,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset,daylight_duration" +
      "&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=" + encodeURIComponent(tzOf(town)) + "&forecast_days=7";
    return fetchJSON("https://api.open-meteo.com/v1/forecast?" + q);
  }
  function omAstro(town) {
    var q = "latitude=" + town.lat + "&longitude=" + town.lon +
      "&daily=sunrise,sunset,daylight_duration&timezone=" + encodeURIComponent(tzOf(town)) + "&forecast_days=1";
    return fetchJSON("https://api.open-meteo.com/v1/forecast?" + q);
  }

  /* --- Normalised town data (one shape for both sources) --- */
  var cache = {}; /* townId -> Promise of normalised data */
  function normCurrentNWS(res, town) {
    var p = res.obs;
    return {
      tempF: cToF(p.temperature.value), feelsF: p.feelsLike ? cToF(p.feelsLike.value) : null,
      dewF: p.dewpoint ? cToF(p.dewpoint.value) : null,
      pressureInHg: p.barometricPressure && p.barometricPressure.value != null ? p.barometricPressure.value / 3386.39 : null,
      pressureHpa: p.barometricPressure && p.barometricPressure.value != null ? p.barometricPressure.value / 100 : null,
      cond: p.textDescription || "—", windDir: dirName(p.windDirection.value),
      windMph: p.windSpeed.value == null ? null : kmhToMph(p.windSpeed.value),
      gustMph: p.windGust && p.windGust.value != null ? kmhToMph(p.windGust.value) : null,
      humidity: p.relativeHumidity.value, precipIn: null,
      observed: p.timestamp, source: "National Weather Service, station " + res.station
    };
  }
  function normCurrentOM(d, town) {
    var c = d.current;
    return {
      tempF: c.temperature_2m, feelsF: c.apparent_temperature, dewF: c.dew_point_2m,
      pressureInHg: c.pressure_msl != null ? c.pressure_msl * 0.02953 : null,
      pressureHpa: c.pressure_msl, cond: WMO[c.weather_code] || "—",
      windDir: dirName(c.wind_direction_10m), windMph: c.wind_speed_10m,
      gustMph: c.wind_gusts_10m, humidity: c.relative_humidity_2m,
      precipIn: c.precipitation, observed: c.time,
      source: "Open-Meteo (supplementary model data — not an ECCC observation)"
    };
  }
  function loadTown(town) {
    if (cache[town.id]) return cache[town.id];
    var p;
    if (town.source === "nws") {
      p = Promise.all([nwsCurrent(town), nwsForecast(town), omAstro(town).catch(function () { return null; })]).then(function (res) {
        var cur = normCurrentNWS(res[0], town);
        var periods = res[1].daily.periods, days = [];
        for (var i = 0; i < periods.length; i += 2) {
          var day = periods[i], night = periods[i + 1];
          days.push({ date: day.startTime, name: day.name, high: day.temperature,
            low: night ? night.temperature : day.temperature, cond: day.shortForecast,
            pop: day.probabilityOfPrecipitation && day.probabilityOfPrecipitation.value != null ? day.probabilityOfPrecipitation.value : null,
            wind: "Wind " + day.windSpeed + (day.windDirection ? " " + day.windDirection : ""),
            detail: (day.probabilityOfPrecipitation && day.probabilityOfPrecipitation.value != null ? day.probabilityOfPrecipitation.value + "% precip · " : "") +
              "Wind " + day.windSpeed + (day.windDirection ? " " + day.windDirection : "") +
              (night ? "<br>Night: " + night.shortForecast + ", low " + night.temperature + "°F" : "") });
          if (days.length >= 7) break;
        }
        var hourly = res[1].hourly.periods.slice(0, 48).map(function (h) {
          return { time: h.startTime, temp: h.temperature, cond: h.shortForecast,
            pop: h.probabilityOfPrecipitation && h.probabilityOfPrecipitation.value != null ? h.probabilityOfPrecipitation.value : null,
            dewF: h.dewpoint ? cToF(h.dewpoint.value) : null,
            wind: h.windSpeed + (h.windDirection ? " " + h.windDirection : "") };
        });
        var astro = res[2] && res[2].daily ? res[2].daily : null;
        return { town: town, current: cur, daily: days, hourly: hourly,
          astro: astro ? { sunrise: astro.sunrise[0], sunset: astro.sunset[0], dayLengthSec: astro.daylight_duration[0] } : null,
          sourceNote: "Source: National Weather Service (api.weather.gov), forecast issued " + fmtTime(res[1].daily.generatedAt, "America/New_York") +
            " ET. <a href=\"https://www.weather.gov/car/\" target=\"_blank\" rel=\"noopener\">NWS Caribou &nearr;</a> Sun times: Open-Meteo." };
      });
    } else {
      p = omForecast(town).then(function (d) {
        var cur = normCurrentOM(d, town);
        var days = d.daily.time.map(function (t, i) {
          return { date: t, name: fmtDay(t), high: d.daily.temperature_2m_max[i], low: d.daily.temperature_2m_min[i],
            cond: WMO[d.daily.weather_code[i]] || "—",
            pop: d.daily.precipitation_probability_max[i],
            wind: "Wind up to " + Math.round(d.daily.wind_speed_10m_max[i]) + " mph, gusts " + Math.round(d.daily.wind_gusts_10m_max[i]) + " mph",
            detail: "Precip chance " + (d.daily.precipitation_probability_max[i] == null ? "—" : d.daily.precipitation_probability_max[i] + "%") +
              " · " + (d.daily.precipitation_sum[i] || 0) + " in" +
              "<br>Wind up to " + Math.round(d.daily.wind_speed_10m_max[i]) + " mph, gusts " + Math.round(d.daily.wind_gusts_10m_max[i]) + " mph" };
        });
        var hourly = [], now = Date.now() - 3600e3;
        for (var i = 0; i < d.hourly.time.length && hourly.length < 48; i++) {
          if (new Date(d.hourly.time[i]) < now) continue;
          hourly.push({ time: d.hourly.time[i], temp: d.hourly.temperature_2m[i],
            cond: WMO[d.hourly.weather_code[i]] || "—",
            pop: d.hourly.precipitation_probability[i],
            dewF: d.hourly.dew_point_2m[i],
            wind: Math.round(d.hourly.wind_speed_10m[i]) + " mph" });
        }
        return { town: town, current: cur, daily: days, hourly: hourly,
          astro: { sunrise: d.daily.sunrise[0], sunset: d.daily.sunset[0], dayLengthSec: d.daily.daylight_duration[0] },
          sourceNote: "Source: Open-Meteo (supplementary model data for New Brunswick — not an ECCC forecast). " +
            "Official text forecast: <a href=\"" + town.eccc + "\" target=\"_blank\" rel=\"noopener\">ECCC " + town.name + " &nearr;</a>" };
      });
    }
    cache[town.id] = p;
    return p;
  }

  /* --- Render helpers --- */
  function windHtml(cur) {
    if (cur.windMph == null) return "—";
    return cur.windDir + ' <span data-wind-mph="' + Math.round(cur.windMph) + '">' + Math.round(cur.windMph) + " mph</span>" +
      (cur.gustMph != null ? " gusts " + Math.round(cur.gustMph) + " mph" : "");
  }
  function pressureHtml(cur) {
    if (cur.pressureInHg != null) return cur.pressureInHg.toFixed(2) + " inHg" + (cur.pressureHpa != null ? " (" + Math.round(cur.pressureHpa) + " hPa)" : "");
    if (cur.pressureHpa != null) return Math.round(cur.pressureHpa) + " hPa";
    return "—";
  }
  function dayLengthHtml(sec) {
    if (sec == null) return "—";
    var h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
    return h + "h " + (m < 10 ? "0" : "") + m + "m";
  }
  function renderDaily(container, days) {
    container.innerHTML = '<div class="day-grid">' + days.map(function (d) {
      return '<article class="day-card"><h3>' + d.name + '</h3>' +
        '<div class="hi">' + tempHtml(d.high) + '</div><div class="lo">Low ' + tempHtml(d.low) + "</div>" +
        "<p><strong>" + d.cond + "</strong><br>" + d.detail + "</p></article>";
    }).join("") + "</div>";
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }
  function renderHourlyTable(container, town, hourly, limit) {
    var rows = hourly.slice(0, limit || 24);
    container.innerHTML = '<div class="table-wrap"><table><caption>Hourly — ' + town.name + '</caption>' +
      "<thead><tr><th>Time</th><th>Temp</th><th>Desc</th><th>Precip %</th><th>Dew</th><th>Wind</th></tr></thead><tbody>" +
      rows.map(function (h) {
        return "<tr><td>" + fmtTime(h.time, tzOf(town)) + '</td><td class="num">' + tempHtml(h.temp) + "</td><td>" + h.cond +
          "</td><td>" + (h.pop == null ? "—" : h.pop + "%") + "</td><td>" + tempHtml(h.dewF) + "</td><td>" + h.wind + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }
  function hourlySliceSummary(hourly, from, to) {
    var s = hourly.slice(from, to);
    if (!s.length) return null;
    var hi = Math.max.apply(null, s.map(function (h) { return h.temp; }));
    var lo = Math.min.apply(null, s.map(function (h) { return h.temp; }));
    var pop = Math.max.apply(null, s.map(function (h) { return h.pop == null ? 0 : h.pop; }));
    return { cond: s[0].cond, hi: hi, lo: lo, pop: pop };
  }

  /* --- Town strip (WeatherUSA-style, live temps, clickable) --- */
  var stripEls = document.querySelectorAll("[data-town-strip]");
  var stripData = {};
  function buildStrip() {
    stripEls.forEach(function (strip) {
      strip.innerHTML = "";
      AW.TOWNS.forEach(function (town) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "town-chip"; b.setAttribute("data-town", town.id);
        b.innerHTML = '<span class="tc-state">' + town.state.toUpperCase() + ", " + town.country.toUpperCase() + '</span><span class="tc-name">' + town.name + '</span><span class="tc-temp">—</span><span class="tc-cond">Loading…</span>';
        b.addEventListener("click", function () { selectTown(town.id); });
        strip.appendChild(b);
        loadTown(town).then(function (d) {
          stripData[town.id] = d;
          b.querySelector(".tc-temp").innerHTML = tempHtml(d.current.tempF);
          b.querySelector(".tc-cond").textContent = d.current.cond;
          if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
          updateDewPanels();
        }).catch(function () {
          b.querySelector(".tc-temp").textContent = "—";
          b.querySelector(".tc-cond").textContent = "Unavailable";
        });
      });
    });
  }

  /* --- Big current block + Details + Astronomy (homepage) --- */
  var bigEl = document.getElementById("big-current");
  var astroEl = document.getElementById("astronomy");
  var tabPanel = document.getElementById("home-tab-panel");
  var currentTab = "hourly";
  var selectedTown = AW.TOWNS[0];
  function renderBig(d) {
    if (!bigEl) return;
    var c = d.current, t = d.town;
    bigEl.innerHTML =
      '<div class="bc-head"><h2>' + t.name + ", " + t.state + '</h2><span class="status-pill"><span class="live-dot"></span> ' + (t.source === "nws" ? "NWS" : "OPEN-METEO") + "</span></div>" +
      '<div class="bc-temp">' + tempHtml(c.tempF) + ' <small>feels ' + tempHtml(c.feelsF) + "</small></div>" +
      '<div class="bc-cond">' + c.cond + "</div>" +
      '<table class="details-table"><caption style="display:none">Current details</caption><thead><tr><th>Dewpoint</th><th>Humidity</th><th>Feels like</th><th>Wind</th><th>Pressure</th></tr></thead>' +
      "<tbody><tr><td>" + tempHtml(c.dewF) + "</td><td>" + (c.humidity == null ? "—" : Math.round(c.humidity) + "%") + "</td><td>" + tempHtml(c.feelsF) +
      "</td><td>" + windHtml(c) + "</td><td>" + pressureHtml(c) + "</td></tr></tbody></table>" +
      '<p class="bc-obs">Observed ' + fmtTime(c.observed, tzOf(t)) + " &middot; Source: " + c.source +
      (t.source === "openmeteo" ? ' &middot; <a href="' + t.eccc + '" target="_blank" rel="noopener">Official ECCC forecast &nearr;</a>' : "") +
      ' &middot; <a href="' + t.wxcom + '" target="_blank" rel="noopener">weather.com 10-day &nearr;</a></p>';
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }
  function renderAstro(d) {
    if (!astroEl) return;
    var a = d.astro, tz = tzOf(d.town);
    if (!a) { astroEl.innerHTML = '<p class="loading">Sunrise/sunset times are unavailable right now — the sun-times feed did not respond. No times are estimated.</p>'; return; }
    astroEl.innerHTML =
      '<article class="astro-card"><span class="lbl">Sunrise</span><div class="big">' + fmtTimeShort(a.sunrise, tz) + '</div><p>Today, ' + d.town.name + "</p></article>" +
      '<article class="astro-card"><span class="lbl">Sunset</span><div class="big">' + fmtTimeShort(a.sunset, tz) + '</div><p>Today, ' + d.town.name + "</p></article>" +
      '<article class="astro-card"><span class="lbl">Day length</span><div class="big">' + dayLengthHtml(a.dayLengthSec) + '</div><p>Sunrise to sunset today</p></article>' +
      '<article class="astro-card"><span class="lbl">Source</span><div class="big" style="font-size:16px">Open-Meteo</div><p>Sun times from the Open-Meteo daily feed. No moonrise/moonset is published by this source, so none is shown.</p></article>';
  }
  function renderTab(d) {
    if (!tabPanel) return;
    if (currentTab === "hourly") {
      renderHourlyTable(tabPanel, d.town, d.hourly, 24);
    } else if (currentTab === "3day") {
      renderDaily(tabPanel, d.daily.slice(0, 3));
    } else if (currentTab === "7day") {
      renderDaily(tabPanel, d.daily);
    } else if (currentTab === "weekend") {
      var wk = d.daily.filter(function (x) {
        var wd = new Date(x.date).getDay();
        return wd === 0 || wd === 6;
      });
      if (!wk.length) wk = d.daily.slice(-2);
      tabPanel.innerHTML = '<p class="data-note">Weekend days in this 7-day forecast.</p><div id="wk-wrap"></div>';
      renderDaily(document.getElementById("wk-wrap"), wk);
    }
    var note = document.getElementById("home-forecast-note");
    if (note) note.innerHTML = d.sourceNote;
  }
  function updateDewPanels() {
    var tempsEl = document.getElementById("panel-temps");
    var dewEl = document.getElementById("panel-dew");
    if (tempsEl) {
      tempsEl.innerHTML = AW.TOWNS.map(function (t) {
        var d = stripData[t.id];
        return "<div>" + t.name + ": <strong>" + (d ? tempHtml(d.current.tempF) : "—") + "</strong></div>";
      }).join("");
    }
    if (dewEl) {
      dewEl.innerHTML = AW.TOWNS.map(function (t) {
        var d = stripData[t.id];
        return "<div>" + t.name + ": <strong>" + (d ? tempHtml(d.current.dewF) : "—") + "</strong></div>";
      }).join("");
    }
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }
  function updateHourlyPanels(d) {
    [["panel-0-12", 0, 12, "Next 12 hours"], ["panel-12-24", 12, 24, "12–24 hours out"], ["panel-24-36", 24, 36, "24–36 hours out"]].forEach(function (cfg) {
      var el = document.getElementById(cfg[0]);
      if (!el) return;
      var s = hourlySliceSummary(d.hourly, cfg[1], cfg[2]);
      el.innerHTML = s ? '<div class="panel-val">' + tempHtml(s.lo) + " – " + tempHtml(s.hi) + "</div><p>" + s.cond + " &middot; up to " + s.pop + "% precip</p>" :
        "<p>Hourly data unavailable for this window.</p>";
    });
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }
  function selectTown(id) {
    var town = AW.TOWNS.find(function (t) { return t.id === id; }) || AW.TOWNS[0];
    selectedTown = town;
    document.querySelectorAll(".town-chip").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-town") === town.id);
    });
    var sel = document.getElementById("forecast-town") || document.getElementById("home-forecast-town");
    if (sel) sel.value = town.id;
    var titleEl = document.getElementById("forecast-town-name") || document.getElementById("home-forecast-town-name");
    if (titleEl) titleEl.textContent = town.name + ", " + town.state + ", " + town.country;
    if (bigEl) bigEl.innerHTML = '<p class="loading">Loading live conditions for ' + town.name + "&hellip;</p>";
    if (tabPanel) tabPanel.innerHTML = '<p class="loading">Loading forecast for ' + town.name + "&hellip;</p>";
    loadTown(town).then(function (d) {
      renderBig(d); renderAstro(d); renderTab(d); updateHourlyPanels(d);
      /* Forecast-page targets, when present */
      var dailyEl = document.getElementById("forecast-daily");
      if (dailyEl) renderDaily(dailyEl, currentTab === "3day" ? d.daily.slice(0, 3) : currentTab === "weekend" ? d.daily.filter(function (x) { var wd = new Date(x.date).getDay(); return wd === 0 || wd === 6; }) : d.daily);
      var hourlyEl = document.getElementById("forecast-hourly");
      if (hourlyEl) renderHourlyTable(hourlyEl, town, d.hourly, 24);
      var noteEl = document.getElementById("forecast-note");
      if (noteEl) noteEl.innerHTML = d.sourceNote;
    }).catch(function () {
      if (bigEl) bigEl.innerHTML = errHtml("Live data did not respond for " + town.name + ".", town.source === "nws" ? "https://www.weather.gov/car/" : town.eccc, town.source === "nws" ? "NWS Caribou" : "Official ECCC forecast");
      if (tabPanel) tabPanel.innerHTML = "";
    });
  }
  document.querySelectorAll(".tab-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      currentTab = b.getAttribute("data-tab");
      document.querySelectorAll(".tab-btn").forEach(function (x) { x.classList.toggle("active", x === b); });
      loadTown(selectedTown).then(function (d) {
        renderTab(d);
        var dailyEl = document.getElementById("forecast-daily");
        if (dailyEl) {
          if (currentTab === "hourly") { dailyEl.style.display = "none"; }
          else { dailyEl.style.display = ""; renderDaily(dailyEl, currentTab === "3day" ? d.daily.slice(0, 3) : currentTab === "weekend" ? d.daily.filter(function (x) { var wd = new Date(x.date).getDay(); return wd === 0 || wd === 6; }) : d.daily); }
        }
        var hourlyWrap = document.getElementById("forecast-hourly-wrap");
        if (hourlyWrap) hourlyWrap.style.display = currentTab === "hourly" ? "" : "none";
      });
    });
  });

  /* --- Homepage alert banner (WAGM-style lead alert) --- */
  var banner = document.getElementById("alert-banner");
  if (banner) {
    banner.innerHTML = '<h2>Checking alerts…</h2><p>Checking the live National Weather Service and ECCC feeds for the Upper Saint John Valley.</p>';
    var checks = [];
    checks.push(fetch("https://api.weather.gov/alerts/active?area=ME", { headers: { "Accept": "application/geo+json" } })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        return (d.features || []).filter(function (f) {
          var a = (f.properties.areaDesc || "").toLowerCase();
          return AW.TERRITORY_WORDS.some(function (w) { return a.indexOf(w) !== -1; });
        }).map(function (f) { return { event: f.properties.event, severity: f.properties.severity, src: "NWS" }; });
      }).catch(function () { return null; }));
    checks.push(fetch(AW.ECCC_ALERTS + "?f=json&bbox=" + AW.ECCC_ALERTS_BBOX + "&limit=20")
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        return (d.features || []).map(function (f) { return { event: f.properties.alert_name_en, severity: f.properties.alert_type, src: "ECCC" }; });
      }).catch(function () { return null; }));
    Promise.all(checks).then(function (res) {
      var us = res[0], ca = res[1];
      var stamp = "Last checked " + new Date().toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " ET";
      if (us === null && ca === null) {
        banner.innerHTML = '<h2>Alert check unavailable</h2><p>The live alert feeds did not respond just now — this does not mean there are no alerts. Check <a href="alerts.html">the alerts page</a>, <a href="https://www.weather.gov/car/" target="_blank" rel="noopener">NWS Caribou</a> and <a href="https://weather.gc.ca/" target="_blank" rel="noopener">weather.gc.ca</a> directly.</p><p class="data-note">' + stamp + "</p>";
        return;
      }
      var all = (us || []).concat(ca || []);
      if (!all.length) {
        banner.classList.remove("has-alert");
        banner.innerHTML = '<h2>No alerts in effect for the Upper Saint John Valley</h2><p>No National Weather Service alert covers our Maine towns and no ECCC alert covers our New Brunswick towns right now.</p><p class="data-note">' + stamp + ' &middot; <a href="alerts.html">See the alerts page &nearr;</a></p>';
      } else {
        banner.classList.add("has-alert");
        banner.innerHTML = '<h2>Alert in effect: ' + all[0].event + ' (' + all[0].src + ')</h2><p>' + all.map(function (a) { return a.event + " — " + (a.severity || ""); }).join("<br>") + '</p><p class="data-note">' + stamp + ' &middot; <a href="alerts.html">Full details on the alerts page &nearr;</a></p>';
      }
    });
  }

  /* --- Init --- */
  buildStrip();
  updateDewPanels();
  var sel = document.getElementById("forecast-town");
  if (sel) {
    AW.TOWNS.forEach(function (t) { var o = document.createElement("option"); o.value = t.id; o.textContent = t.name + ", " + t.state; sel.appendChild(o); });
    sel.addEventListener("change", function () { selectTown(sel.value); });
  }
  var homeSel = document.getElementById("home-forecast-town");
  if (homeSel) { homeSel.style.display = "none"; }
  if (bigEl || tabPanel || sel) selectTown(AW.TOWNS[0].id);
})();
