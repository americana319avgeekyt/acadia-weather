/* Acadia Weather — live weather.
   Maine towns: National Weather Service api.weather.gov (no key; needs a
   User-Agent header — browsers send their own; failures show an honest
   error state, never invented numbers).
   New Brunswick towns: Open-Meteo, clearly labelled as such. ECCC has no
   simple CORS-friendly JSON forecast API for client-side use, so Open-Meteo
   is the supplementary source and is NEVER labelled as ECCC/NWS data.
   Official ECCC text forecasts are linked from every NB town card. */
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
  function fmtDay(iso) {
    try { return new Date(iso).toLocaleDateString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric" }); }
    catch (e) { return iso; }
  }
  function cToF(c) { return c * 9 / 5 + 32; }
  function kmhToMph(k) { return k * 0.621371; }
  function tempHtml(f) { return '<span data-temp-f="' + Math.round(f) + '">' + Math.round(f) + "&deg;F</span>"; }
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

  /* --- NWS (Maine) --- */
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

  /* --- Open-Meteo (New Brunswick, labelled) --- */
  function omForecast(town) {
    var q = "latitude=" + town.lat + "&longitude=" + town.lon +
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation" +
      "&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m" +
      "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,weather_code,wind_speed_10m_max,wind_gusts_10m_max" +
      "&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=America%2FToronto&forecast_days=7";
    return fetchJSON("https://api.open-meteo.com/v1/forecast?" + q);
  }

  /* --- Home: current conditions for all 8 towns --- */
  var grid = document.getElementById("current-grid");
  if (grid) {
    AW.TOWNS.forEach(function (town) {
      var card = document.createElement("article");
      card.className = "town-card";
      card.id = "town-" + town.id;
      card.innerHTML = '<span class="country">' + town.state + ", " + town.country + '</span><h3>' + town.name + '</h3><p class="loading">Loading live conditions&hellip;</p>';
      grid.appendChild(card);
      var done = function (html) { card.innerHTML = html; if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get()); };
      if (town.source === "nws") {
        nwsCurrent(town).then(function (res) {
          var p = res.obs;
          var tC = p.temperature.value, f = p.feelsLike ? p.feelsLike.value : null;
          var wKmh = p.windSpeed.value, gustKmh = p.windGust ? p.windGust.value : null;
          var tz = town.country === "Canada" ? "America/Toronto" : "America/New_York";
          done('<span class="country">' + town.state + ", " + town.country + '</span><h3>' + town.name + '</h3>' +
            (tC == null ? '<p class="loading">No temperature reported by the station right now.</p>'
              : '<div class="town-temp">' + tempHtml(cToF(tC)) + (f != null ? ' <small>feels ' + tempHtml(cToF(f)) + "</small>" : "") + "</div>") +
            '<div class="town-cond">' + (p.textDescription || "—") + "</div>" +
            '<div class="town-meta">Wind ' + dirName(p.windDirection.value) + " " + (wKmh == null ? "—" : '<span data-wind-mph="' + Math.round(kmhToMph(wKmh)) + '">' + Math.round(kmhToMph(wKmh)) + " mph</span>") +
            (gustKmh != null ? " gusts " + Math.round(kmhToMph(gustKmh)) + " mph" : "") +
            "<br>Humidity " + (p.relativeHumidity.value == null ? "—" : Math.round(p.relativeHumidity.value) + "%") +
            "<br>Observed " + fmtTime(p.timestamp, tz) +
            '<br><span class="src">Source: National Weather Service, station ' + res.station + '</span>' +
            '<br><a href="' + town.wxcom + '" target="_blank" rel="noopener">weather.com 10-day &nearr;</a></div>');
        }).catch(function () {
          done('<span class="country">' + town.state + ", " + town.country + '</span><h3>' + town.name + '</h3>' +
            errHtml("The National Weather Service feed did not respond.", "https://www.weather.gov/car/", "NWS Caribou"));
        });
      } else {
        omForecast(town).then(function (d) {
          var c = d.current;
          done('<span class="country">' + town.state + ", " + town.country + '</span><h3>' + town.name + '</h3>' +
            '<div class="town-temp">' + tempHtml(c.temperature_2m) + ' <small>feels ' + tempHtml(c.apparent_temperature) + "</small></div>" +
            '<div class="town-cond">' + (WMO[c.weather_code] || "—") + "</div>" +
            '<div class="town-meta">Wind ' + dirName(c.wind_direction_10m) + ' <span data-wind-mph="' + Math.round(c.wind_speed_10m) + '">' + Math.round(c.wind_speed_10m) + ' mph</span>' +
            (c.wind_gusts_10m ? " gusts " + Math.round(c.wind_gusts_10m) + " mph" : "") +
            "<br>Humidity " + c.relative_humidity_2m + "% &middot; Precip " + c.precipitation + " in" +
            "<br>Observed " + fmtTime(c.time, "America/Toronto") +
            '<br><span class="src">Source: Open-Meteo (supplementary model data &mdash; not an ECCC observation)</span>' +
            '<br><a href="' + town.eccc + '" target="_blank" rel="noopener">Official ECCC forecast &nearr;</a> &middot; <a href="' + town.wxcom + '" target="_blank" rel="noopener">weather.com &nearr;</a></div>');
        }).catch(function () {
          done('<span class="country">' + town.state + ", " + town.country + '</span><h3>' + town.name + '</h3>' +
            errHtml("The Open-Meteo feed did not respond.", town.eccc, "Official ECCC forecast"));
        });
      }
    });
  }

  /* --- Home + Forecast page: 7-day forecast for a selected town --- */
  function renderDaily(container, town, days) {
    var html = '<div class="day-grid">' + days.map(function (d) {
      return '<article class="day-card"><h3>' + d.name + '</h3>' +
        '<div class="hi">' + tempHtml(d.high) + '</div><div class="lo">Low ' + tempHtml(d.low) + "</div>" +
        "<p><strong>" + d.cond + "</strong><br>" + d.detail + "</p></article>";
    }).join("") + "</div>";
    container.innerHTML = html;
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }

  function loadForecast(townId, targets) {
    var town = AW.TOWNS.find(function (t) { return t.id === townId; }) || AW.TOWNS[0];
    var dailyEl = targets.daily, hourlyEl = targets.hourly, noteEl = targets.note, titleEl = targets.title;
    if (titleEl) titleEl.textContent = town.name + ", " + town.state + ", " + town.country;
    if (dailyEl) dailyEl.innerHTML = '<p class="loading">Loading 7-day forecast for ' + town.name + "&hellip;</p>";
    if (hourlyEl) hourlyEl.innerHTML = "";
    var finish = function (days, hourlyRows, sourceNote) {
      if (dailyEl) renderDaily(dailyEl, town, days);
      if (hourlyEl && hourlyRows) {
        hourlyEl.innerHTML = '<div class="table-wrap"><table><caption>Next 24 hours &mdash; ' + town.name + "</caption><thead><tr><th>Time</th><th>Temp</th><th>Conditions</th><th>Precip chance</th><th>Wind</th></tr></thead><tbody>" +
          hourlyRows.map(function (h) { return "<tr><td>" + h.time + "</td><td class=\"num\">" + tempHtml(h.temp) + "</td><td>" + h.cond + "</td><td>" + h.pop + "</td><td>" + h.wind + "</td></tr>"; }).join("") + "</tbody></table></div>";
        if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
      }
      if (noteEl) noteEl.innerHTML = sourceNote;
    };
    if (town.source === "nws") {
      nwsForecast(town).then(function (res) {
        var periods = res.daily.periods;
        var days = [];
        for (var i = 0; i < periods.length; i += 2) {
          var day = periods[i], night = periods[i + 1];
          days.push({ name: day.name, high: day.temperature,
            low: night ? night.temperature : day.temperature,
            cond: day.shortForecast,
            detail: (day.probabilityOfPrecipitation && day.probabilityOfPrecipitation.value != null ? day.probabilityOfPrecipitation.value + "% precip &middot; " : "") +
              "Wind " + day.windSpeed + (day.windDirection ? " " + day.windDirection : "") +
              (night ? "<br>Night: " + night.shortForecast + ", low " + night.temperature + "&deg;F" : "") });
          if (days.length >= 7) break;
        }
        var hourlyRows = res.hourly.periods.slice(0, 24).map(function (p) {
          return { time: fmtTime(p.startTime, "America/New_York"), temp: p.temperature, cond: p.shortForecast,
            pop: (p.probabilityOfPrecipitation && p.probabilityOfPrecipitation.value != null) ? p.probabilityOfPrecipitation.value + "%" : "—",
            wind: p.windSpeed + (p.windDirection ? " " + p.windDirection : "") };
        });
        finish(days, hourlyRows,
          "Source: National Weather Service (api.weather.gov), forecast issued " + fmtTime(res.daily.generatedAt, "America/New_York") +
          " ET &middot; " + res.daily.updateTime + ". <a href=\"https://www.weather.gov/car/\" target=\"_blank\" rel=\"noopener\">NWS Caribou &nearr;</a>");
      }).catch(function () {
        if (dailyEl) dailyEl.innerHTML = errHtml("The National Weather Service forecast feed did not respond for " + town.name + ".", "https://www.weather.gov/car/", "NWS Caribou");
      });
    } else {
      omForecast(town).then(function (d) {
        var days = d.daily.time.map(function (t, i) {
          return { name: fmtDay(t), high: d.daily.temperature_2m_max[i], low: d.daily.temperature_2m_min[i],
            cond: WMO[d.daily.weather_code[i]] || "—",
            detail: "Precip chance " + (d.daily.precipitation_probability_max[i] == null ? "—" : d.daily.precipitation_probability_max[i] + "%") +
              " &middot; " + (d.daily.precipitation_sum[i] || 0) + " in" +
              "<br>Wind up to " + Math.round(d.daily.wind_speed_10m_max[i]) + " mph, gusts " + Math.round(d.daily.wind_gusts_10m_max[i]) + " mph" };
        });
        var hourlyRows = [];
        for (var i = 0; i < d.hourly.time.length && hourlyRows.length < 24; i++) {
          var ht = new Date(d.hourly.time[i]);
          if (ht < new Date(Date.now() - 3600e3)) continue;
          hourlyRows.push({ time: fmtTime(d.hourly.time[i], "America/Toronto"),
            temp: d.hourly.temperature_2m[i], cond: WMO[d.hourly.weather_code[i]] || "—",
            pop: (d.hourly.precipitation_probability[i] == null ? "—" : d.hourly.precipitation_probability[i] + "%"),
            wind: Math.round(d.hourly.wind_speed_10m[i]) + " mph" });
        }
        finish(days, hourlyRows,
          "Source: Open-Meteo (supplementary model data for New Brunswick &mdash; not an ECCC forecast). " +
          "Official text forecast: <a href=\"" + town.eccc + "\" target=\"_blank\" rel=\"noopener\">ECCC " + town.name + " &nearr;</a>");
      }).catch(function () {
        if (dailyEl) dailyEl.innerHTML = errHtml("The Open-Meteo feed did not respond for " + town.name + ".", town.eccc, "Official ECCC forecast");
      });
    }
  }

  var sel = document.getElementById("forecast-town");
  if (sel) {
    AW.TOWNS.forEach(function (t) {
      var o = document.createElement("option");
      o.value = t.id; o.textContent = t.name + ", " + t.state;
      sel.appendChild(o);
    });
    var targets = { daily: document.getElementById("forecast-daily"),
      hourly: document.getElementById("forecast-hourly"),
      note: document.getElementById("forecast-note"),
      title: document.getElementById("forecast-town-name") };
    sel.addEventListener("change", function () { loadForecast(sel.value, targets); });
    loadForecast(sel.value, targets);
  }

  var homeSel = document.getElementById("home-forecast-town");
  if (homeSel) {
    AW.TOWNS.forEach(function (t) {
      var o = document.createElement("option");
      o.value = t.id; o.textContent = t.name + ", " + t.state;
      homeSel.appendChild(o);
    });
    var homeTargets = { daily: document.getElementById("home-forecast"),
      hourly: null, note: document.getElementById("home-forecast-note"),
      title: document.getElementById("home-forecast-town-name") };
    homeSel.addEventListener("change", function () { loadForecast(homeSel.value, homeTargets); });
    loadForecast(homeSel.value, homeTargets);
  }
})();
