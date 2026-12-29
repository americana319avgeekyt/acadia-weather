/* Acadia Weather — live weather. ALWAYS-ACCURATE RULE (Dec 10, 2026):
   Nothing that changes with the weather is hardcoded in HTML. Every live
   value on this page comes from its API at page load and is re-fetched on
   a timer: current conditions + alerts every 10 min, hourly/daily every
   30 min, radar manifest every 10 min. If a fetch fails, the last good
   value is kept and marked stale with its age — never silently shown as
   fresh, never invented.
   Layout inspiration (style only, no branding copied): WAGM Presque Isle —
   lead story, big current block, Hourly / 3-Day / 7-Day / Weekend tabs,
   hourly table, panels grid; WeatherUSA — town temperature strip,
   Details table (dew point / humidity / feels like / wind / pressure),
   Astronomy (sunrise / sunset / day length).
   Maine towns: National Weather Service api.weather.gov (no key).
   New Brunswick and Québec towns: Open-Meteo, clearly labelled as such —
   never labelled as ECCC/NWS data. Official ECCC text forecasts are linked
   from every Canadian town card. All Canadian towns (NB + Québec) are
   fetched in ONE batched Open-Meteo request, never separate calls. Sunrise/sunset/day length come from
   Open-Meteo daily data for every town (labelled). Open-Meteo has no
   moonrise/moonset, so no moon times are shown anywhere — they are
   omitted rather than invented.
   TIMEZONES: Maine = America/New_York (ET). New Brunswick = America/Moncton
   (AST, 1 hour ahead of ET). Québec = America/Toronto (ET, same as Maine).
   America/Toronto must NOT be used for New Brunswick — that bug showed NB
   times 1 hour behind AST — and America/Moncton must NOT be used for Québec.
   STATIONS: the nearest NWS reporting station for ALL four Maine towns is
   KFVE (Northern Aroostook Regional Airport, Frenchville), per the NWS
   points/stations responses — 2.9 mi from St. Agatha, 3.6 mi from
   Frenchville, 4.9 mi from Madawaska, 7.7 mi from Grand Isle (Dec 10,
   2026). The same KFVE observation serves all four Maine towns; the page
   says so and names the distance for each town. Each Maine town DOES have
   its own NWS gridpoint (Madawaska CAR 57,195; Frenchville 56,191;
   Grand Isle 63,194; St. Agatha 58,190; all zone MEZ001, radar KCBW),
   so their forecasts differ even though their current observation is shared.
   PRECIPITATION AMOUNTS: the NWS hourly feed returns NO quantitative
   precipitation or snowfall amounts (checked Dec 10, 2026: 156 hourly
   periods, 0 with a value). Precipitation/snow amounts therefore come
   from Open-Meteo daily data for every town, labelled "Open-Meteo model
   estimate" — never presented as an NWS amount. NWS probability of
   precipitation is shown alongside. */
(function () {
  var UA = { "Accept": "application/geo+json" };
  var WMO = { 0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Depositing rime fog", 51: "Light drizzle", 53: "Drizzle", 55: "Dense drizzle",
    56: "Freezing drizzle", 57: "Dense freezing drizzle", 61: "Slight rain", 63: "Rain", 65: "Heavy rain",
    66: "Freezing rain", 67: "Heavy freezing rain", 71: "Slight snow", 73: "Snow", 75: "Heavy snow",
    77: "Snow grains", 80: "Slight rain showers", 81: "Rain showers", 82: "Violent rain showers",
    85: "Slight snow showers", 86: "Heavy snow showers", 95: "Thunderstorm",
    96: "Thunderstorm with slight hail", 99: "Thunderstorm with heavy hail" };
  /* KFVE station location as reported by api.weather.gov/stations/KFVE. */
  var KFVE = { id: "KFVE", name: "KFVE — Northern Aroostook Regional Airport, Frenchville", lat: 47.285, lon: -68.30722 };
  function haversineMi(lat1, lon1, lat2, lon2) {
    var R = 3958.8, p1 = lat1 * Math.PI / 180, p2 = lat2 * Math.PI / 180;
    var dp = (lat2 - lat1) * Math.PI / 180, dl = (lon2 - lon1) * Math.PI / 180;
    var a = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }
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
  function fmtDay(iso, tz) {
    try {
      /* Date-only strings ("2026-12-13") are calendar dates, not UTC
         instants: new Date() reads them as UTC midnight, which formats a
         day early in any western-hemisphere timezone. Format them in UTC. */
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
      if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" });
      return new Date(iso).toLocaleDateString("en-US", { timeZone: tz || "America/New_York", weekday: "short", month: "short", day: "numeric" });
    }
    catch (e) { return iso; }
  }
  /* Open-Meteo returns naive local times (no offset) in the requested
     timezone. new Date() on those parses them as the VIEWER's local time,
     which shifted NB times +1 h for ET viewers (Dec 10, 2026). Attach the
     feed's own UTC offset so every timestamp is unambiguous. */
  function utcOffsetStr(sec) {
    if (sec == null) return "";
    var sign = sec < 0 ? "-" : "+", a = Math.abs(sec);
    var h = Math.floor(a / 3600), m = Math.floor((a % 3600) / 60);
    return sign + (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
  }
  function withOffset(naive, sec) { return naive ? naive + utcOffsetStr(sec) : naive; }
  /* Weekday of a calendar date ("2026-12-13" or an ISO timestamp), computed
     from the date itself — not from new Date().getDay(), which depends on
     the viewer's timezone and moved weekend days a day late (Dec 10, 2026). */
  function weekdayOf(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr || "");
    if (!m) return new Date(dateStr).getDay();
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay();
  }
  function cToF(c) { return c == null ? null : c * 9 / 5 + 32; }
  function kmhToMph(k) { return k * 0.621371; }
  function tempHtml(f) { return f == null ? "—" : '<span data-temp-f="' + Math.round(f) + '">' + Math.round(f) + "&deg;F</span>"; }
  function errHtml(msg, link, linkText) {
    return '<p class="loading">Data unavailable right now.</p><div class="error-box">' + msg +
      (link ? ' <a href="' + link + '" target="_blank" rel="noopener">' + (linkText || "Check the official source") + " &nearr;</a>" : "") + "</div>";
  }
  function fetchJSON(url, attempt) {
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 8000) : null;
    return fetch(url, { headers: UA, signal: ctl ? ctl.signal : undefined }).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).catch(function (e) {
      if (timer) clearTimeout(timer);
      if (!attempt) return new Promise(function (res) { setTimeout(res, 1500); }).then(function () { return fetchJSON(url, 1); });
      throw e;
    });
  }
  function tzOf(town) { return (town.state === "New Brunswick" || town.state === "Prince Edward Island" || town.state === "Nova Scotia") ? "America/Moncton" : town.state === "Québec" ? "America/Toronto" : "America/New_York"; }
  function tzLabel(town) { return (town.state === "New Brunswick" || town.state === "Prince Edward Island" || town.state === "Nova Scotia") ? "AST" : "ET"; }

  /* --- Age / staleness. Obs >90 min old, forecast issue >6 h old = stale.
     KFVE reports hourly and NWS ingestion lags, so a 60-min badge fired
     during the normal hourly gap (Dec 10-11, 2026). 90 min still flags
     genuine delays; the obs age itself is always shown either way. --- */
  function ageMin(iso) {
    if (!iso) return null;
    var t = new Date(iso).getTime();
    if (isNaN(t)) return null;
    return Math.max(0, Math.round((Date.now() - t) / 60000));
  }
  function ageText(iso) {
    var m = ageMin(iso);
    if (m == null) return "";
    if (m < 1) return "just now";
    if (m < 60) return m + " min ago";
    var h = Math.floor(m / 60);
    return h + "h " + (m % 60) + "m ago";
  }
  function staleBadge(iso, limitMin) {
    var m = ageMin(iso);
    if (m == null) return "";
    return m > limitMin ? ' <span class="stale-badge">STALE — last updated ' + ageText(iso) + "</span>" : "";
  }
  function setLastChecked() {
    var els = document.querySelectorAll("[data-last-checked]");
    var s = "Last checked " + new Date().toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " ET";
    els.forEach(function (el) { el.textContent = s; });
  }
  function setRefreshNote(msg) {
    var el = document.getElementById("refresh-note");
    if (el) el.textContent = msg;
  }

  /* --- Fetchers --- */
  function nwsCurrent(town) {
    /* Pinned local stations (Owen, Dec 13, 2026): Estcourt Station uses
       ESCM1 (Estcourt Station 4ESE MAWS, HADS) and Clayton Lake uses
       K40B (Clayton Lake TG, NonFedAWOS) — their own stations, not a
       distant airport. ESCM1 sometimes reports no temperature in the
       NWS feed; then fall back to the named fallback station and say
       so, rather than showing a blank. */
    if (town.station && town.iemNetwork) {
      /* ESCM1 via Iowa Environmental Mesonet currents (ME_DCP):
         api.weather.gov drops ESCM1 temperature after 3:07 AM ET
         Dec 13, 2026, while the station itself reported 21°F,
         wind E 3 mph, pressure 30.50 inHg at 10:07 AM ET (Owen,
         from the NWS WRH time series). IEM carries the same ESCM1
         observation with temperature (verified Dec 13, 2026:
         20.66°F, dewpoint 15.6°F, wind 92° at 2.3 kt, 1027.34 mb,
         10:07 AM ET; CORS *). Same station, always — fuller feed. */
      return fetchJSON("https://mesonet.agron.iastate.edu/api/1/currents.json?network=" + town.iemNetwork)
        .then(function (d) {
          var row = (d.data || []).filter(function (r) { return r.station === (town.iemStation || town.station); })[0];
          if (!row) throw new Error("station not in IEM currents");
          function f2c(f) { return f == null ? null : (f - 32) * 5 / 9; }
          return { obs: {
              timestamp: row.utc_valid, textDescription: "",
              temperature: { value: f2c(row.tmpf) },
              dewpoint: { value: f2c(row.dwpf) },
              windSpeed: { value: row.sknt == null ? null : row.sknt * 1.852 },
              windDirection: { value: row.drct },
              windGust: { value: row.gust == null ? null : row.gust * 1.852 },
              barometricPressure: { value: row.pres == null ? null : row.pres * 100 },
              relativeHumidity: { value: row.relh },
              windChill: { value: null }, heatIndex: { value: null },
              presentWeather: [], cloudLayers: [], rawMessage: ""
            }, station: town.station, stationName: town.stationName + ", via Iowa Environmental Mesonet" };
        });
    }
    if (town.station) {
      /* Always this station (Owen, Dec 13, 2026: "Use that always").
         No fallback substitute — if ESCM1/K40B reports no temperature,
         the panel shows no temperature rather than another town's. */
      /* ESCM1 often reports dewpoint/wind with temperature blank in
         the newest observation (Dec 13, 2026: no temperature since
         3:07 AM ET). Use the station's most recent observation that
         actually reports a temperature, with its real observed time
         and STALE badge — still ESCM1/K40B always, never a substitute
         town, and never presented as fresher than it is. */
      return fetchJSON("https://api.weather.gov/stations/" + town.station + "/observations?limit=50")
        .then(function (o) {
          var feats = o.features || [];
          var pick = null;
          for (var i = 0; i < feats.length; i++) {
            var pr = feats[i].properties;
            if (pr.temperature && pr.temperature.value != null) { pick = pr; break; }
          }
          if (!pick && feats.length) pick = feats[0].properties;
          return { obs: pick, station: town.station, stationName: town.stationName,
                   lastTempNote: pick && feats.length && pick.timestamp !== feats[0].properties.timestamp
                     ? " Latest temperature this station reported; newer observations from it had no temperature." : "" };
        });
    }
    return fetchJSON("https://api.weather.gov/points/" + town.lat + "," + town.lon)
      .then(function (pt) { return fetchJSON(pt.properties.observationStations); })
      .then(function (st) {
        var id = st.features[0].properties.stationIdentifier;
        /* KFVE sometimes reports wind/condition/pressure with no
           temperature or dewpoint (Dec 14, 2026, 10:53 and 11:16 AM ET:
           METARs carried no temp/dewpoint group, maintenance flag $).
           Showing "—" for temperature then is accurate for that
           observation but useless; instead keep the newest observation
           for condition/wind/pressure and fill temperature/dewpoint/
           feels-like from the same station's most recent observation
           that reported them, labelled with that earlier time in the
           source note. Same station always, never a substitute town,
           never presented as fresher than it is. */
        return fetchJSON("https://api.weather.gov/stations/" + id + "/observations?limit=50")
          .then(function (o) {
            var feats = o.features || [];
            if (!feats.length) throw new Error("no observations");
            var latest = feats[0].properties;
            function hasTemp(p) {
              return (p.temperature && p.temperature.value != null) ||
                /\bM?\d{2}\/M?\d{2}\b/.test((p.rawMessage || "").split(" RMK")[0]);
            }
            if (hasTemp(latest)) return { obs: latest, station: id };
            for (var i = 1; i < feats.length; i++) {
              var earlier = feats[i].properties;
              if (hasTemp(earlier)) {
                var merged = {};
                for (var k in latest) merged[k] = latest[k];
                merged.temperature = earlier.temperature;
                merged.dewpoint = earlier.dewpoint;
                merged.windChill = earlier.windChill;
                merged.heatIndex = earlier.heatIndex;
                if (!merged.relativeHumidity || merged.relativeHumidity.value == null) merged.relativeHumidity = earlier.relativeHumidity;
                return { obs: merged, station: id,
                  lastTempNote: " The newest " + id + " observation reported no temperature, so temperature/dewpoint/feels-like are that station's last reported values, observed " +
                    fmtTime(earlier.timestamp, "America/New_York") + " ET (" + ageText(earlier.timestamp) + "); condition, wind and pressure are from the newest observation." };
              }
            }
            return { obs: latest, station: id };
          });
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
  /* ONE batched Open-Meteo request for ALL Canadian towns (NB + Québec
     together), never separate calls (rate limits, Dec 10-16, 2026).
     timezone=auto gives each location its own timezone in the response
     (Moncton/AST for NB, Toronto/ET for Québec). */
  var omBatchPromise = null;
  function omForecast(town) {
    var ca = AW.TOWNS.filter(function (t) { return t.source === "openmeteo"; });
    if (!omBatchPromise) {
      var q = "latitude=" + ca.map(function (t) { return t.lat; }).join(",") +
        "&longitude=" + ca.map(function (t) { return t.lon; }).join(",") +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,pressure_msl,dew_point_2m" +
        "&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m,wind_gusts_10m,dew_point_2m" +
        "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,snowfall_sum,weather_code,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset,daylight_duration" +
        "&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=auto&forecast_days=7";
      omBatchPromise = fetchJSON("https://api.open-meteo.com/v1/forecast?" + q)
        .then(function (d) { return Array.isArray(d) ? d : [d]; });
      omBatchPromise.catch(function () { omBatchPromise = null; });
    }
    var idx = ca.indexOf(town);
    return omBatchPromise.then(function (arr) {
      if (!arr[idx]) throw new Error("town missing from batched Open-Meteo response");
      return arr[idx];
    });
  }
  function omDaily(town) {
    /* Precipitation/snow amounts + gusts for ANY town (incl. Maine), because
       the NWS hourly feed publishes no amounts. Labelled model estimate. */
    var q = "latitude=" + town.lat + "&longitude=" + town.lon +
      "&daily=precipitation_sum,snowfall_sum,precipitation_probability_max,wind_gusts_10m_max,sunrise,sunset,daylight_duration" +
      "&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=" + encodeURIComponent(tzOf(town)) + "&forecast_days=7";
    return fetchJSON("https://api.open-meteo.com/v1/forecast?" + q);
  }

  /* --- Normalised town data (one shape for both sources) --- */
  var cache = {}; /* townId -> Promise of normalised data */
  var lastGood = {}; /* townId -> { data, fetchedAt } : kept on refresh failure */
  function nwsCond(p) {
    /* textDescription is normally "Clear"/"Mostly Cloudy"/etc., but NWS
       sometimes sends it empty for an otherwise complete observation
       (seen Dec 11, 2026, 2:53 AM ET KFVE obs: condition showed "—"
       while cloudLayers said CLR). Fall back to the observation's own
       presentWeather / cloudLayers fields — never invent a condition. */
    if (p.textDescription) return p.textDescription;
    var pw = (p.presentWeather || []).map(function (w) { return w.weather; }).filter(Boolean);
    if (pw.length) return pw.join(", ").replace(/^./, function (c) { return c.toUpperCase(); });
    var names = { CLR: "Clear", SKC: "Clear", FEW: "Few clouds", SCT: "Scattered clouds",
                  BKN: "Mostly cloudy", OVC: "Overcast", VV: "Obscured" };
    var layers = p.cloudLayers || [];
    if (layers.length && names[layers[layers.length - 1].amount]) return names[layers[layers.length - 1].amount];
    /* NWS sometimes sends textDescription "", presentWeather [] and
       cloudLayers [] for the same KFVE observation that another fetch
       returns complete (Dec 11, 2026, 2:53 AM ET) — the sky-cover token
       is still in the observation's own rawMessage METAR
       ("KFVE 110753Z AUTO 00000KT 10SM CLR ..."). Parse the last
       sky-cover token before RMK; that is the station's reported
       condition, not an invented one. */
    var raw = (p.rawMessage || "").split(" RMK")[0];
    var toks = raw.match(/\b(CLR|SKC|FEW|SCT|BKN|OVC|VV)\d{0,3}\b/g);
    if (toks && toks.length) return names[toks[toks.length - 1].replace(/\d/g, "")];
    return "—";
  }
  /* NWS sometimes returns an observation whose parsed fields are all
     null (qualityControl "Z") while the station's own rawMessage METAR
     carries the values (Dec 12, 2026, 12:02 PM ET KFVE: temperature,
     dewpoint, wind, pressure, humidity all null, METAR "31009KT ...
     01/M04 A2988 RMK AO2 T00061044"). Parse the METAR as a fallback so
     Maine panels never show "—" for a reporting station. These are the
     station's reported values, not invented ones. */
  function metarFallback(p) {
    var raw = p.rawMessage || "", body = raw.split(" RMK")[0], out = {};
    var w = body.match(/\b(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT\b/);
    if (w) { out.windDirDeg = w[1] === "VRB" ? null : +w[1]; out.windMph = +w[2] * 1.15078; out.gustMph = w[3] ? +w[3] * 1.15078 : null; }
    var td = body.match(/\b(M?\d{2})\/(M?\d{2})\b/);
    if (td) { out.tempC = (td[1][0] === "M" ? -1 : 1) * +td[1].replace("M", ""); out.dewC = (td[2][0] === "M" ? -1 : 1) * +td[2].replace("M", ""); }
    var tg = raw.match(/\bT([01]\d{3})([01]\d{3})\b/); /* precise temp/dewpoint, tenths °C */
    if (tg) { out.tempC = (tg[1][0] === "1" ? -1 : 1) * +tg[1].slice(1) / 10; out.dewC = (tg[2][0] === "1" ? -1 : 1) * +tg[2].slice(1) / 10; }
    var alt = body.match(/\bA(\d{4})\b/);
    if (alt) out.pressureInHg = +alt[1] / 100;
    return out;
  }
  function normCurrentNWS(res, town) {
    var p = res.obs, m = metarFallback(p);
    var tempC = p.temperature.value != null ? p.temperature.value : (m.tempC != null ? m.tempC : null);
    var dewC = p.dewpoint && p.dewpoint.value != null ? p.dewpoint.value : (m.dewC != null ? m.dewC : null);
    var windMph = p.windSpeed.value != null ? kmhToMph(p.windSpeed.value) : (m.windMph != null ? m.windMph : null);
    var tempF = cToF(tempC);
    var feelsF = p.windChill && p.windChill.value != null ? cToF(p.windChill.value)
      : (p.heatIndex && p.heatIndex.value != null ? cToF(p.heatIndex.value)
      : (tempF != null && tempF <= 50 && windMph != null && windMph > 3
          ? 35.74 + 0.6215 * tempF - 35.75 * Math.pow(windMph, 0.16) + 0.4275 * tempF * Math.pow(windMph, 0.16) /* NWS wind-chill formula */
          : tempF)); /* calm/mild: feels-like is the actual temperature, not "—" */
    var humidity = p.relativeHumidity.value;
    if (humidity == null && tempC != null && dewC != null) {
      var es = function (t) { return Math.exp(17.625 * t / (243.04 + t)); }; /* Magnus */
      humidity = 100 * es(dewC) / es(tempC);
    }
    var usedMetar = p.temperature.value == null && m.tempC != null;
    return {
      tempF: tempF, feelsF: feelsF,
      dewF: cToF(dewC),
      pressureInHg: p.barometricPressure && p.barometricPressure.value != null ? p.barometricPressure.value / 3386.39 : (m.pressureInHg != null ? m.pressureInHg : null),
      pressureHpa: p.barometricPressure && p.barometricPressure.value != null ? p.barometricPressure.value / 100 : (m.pressureInHg != null ? m.pressureInHg * 33.8639 : null),
      cond: nwsCond(p) === "—" && town.station ? "Station reports no sky condition" : nwsCond(p), windDir: dirName(p.windDirection.value != null ? p.windDirection.value : m.windDirDeg),
      windMph: windMph,
      gustMph: p.windGust && p.windGust.value != null ? kmhToMph(p.windGust.value) : (m.gustMph != null ? m.gustMph : null),
      humidity: humidity, precipIn: null,
      observed: p.timestamp,
      station: res.station,
      stationDistMi: Math.round(haversineMi(town.lat, town.lon, KFVE.lat, KFVE.lon) * 10) / 10,
      source: "National Weather Service observation, station " + res.station +
        (res.stationName ? " (" + res.stationName + ")" : res.station === "KFVE" ? " (Northern Aroostook Regional Airport, Frenchville) — " +
          Math.round(haversineMi(town.lat, town.lon, KFVE.lat, KFVE.lon) * 10) / 10 + " mi from " + town.name +
          ". The same KFVE observation is the nearest station for the four valley Maine towns" : " (nearest NWS reporting station for " + town.name + ")") + "." +
(res.lastTempNote || "") +
        (usedMetar ? " NWS returned this observation's parsed fields as null, so values are read from the station's own METAR report (" + (p.rawMessage || "") + ")." : "")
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
      precipIn: c.precipitation, observed: withOffset(c.time, d.utc_offset_seconds),
      station: null, stationDistMi: null,
      source: "Open-Meteo (supplementary model data for " + town.name + " — not " + (town.country === "Canada" ? "an ECCC" : "an NWS") + " observation). Current time is the model's latest hourly step in " + tzLabel(town) + "."
    };
  }
  function loadTown(town, force) {
    if (force) { delete cache[town.id]; omBatchPromise = null; }
    if (cache[town.id]) return cache[town.id];
    var p;
    if (town.source === "nws") {
      p = Promise.all([nwsCurrent(town), nwsForecast(town), omDaily(town).catch(function () { return null; })]).then(function (res) {
        var cur = normCurrentNWS(res[0], town);
        var periods = res[1].daily.periods, days = [];
        /* NWS periods alternate day/night. When a run happens in the
           evening, periods[0] is a night period ("Tonight"); pairing it
           as a day put the night low in the high slot and the next day's
           high under "Low" (Dec 10, 2026). Emit a night-only first card,
           then pair each day period with the following night. */
        var startIdx = 0;
        if (periods.length && !periods[0].isDaytime) {
          var tn = periods[0];
          days.push({ date: tn.startTime, name: tn.name, high: tn.temperature,
            low: tn.temperature, cond: tn.shortForecast,
            pop: tn.probabilityOfPrecipitation && tn.probabilityOfPrecipitation.value != null ? tn.probabilityOfPrecipitation.value : null,
            wind: "Wind " + tn.windSpeed + (tn.windDirection ? " " + tn.windDirection : ""),
            detail: "Night: " + tn.shortForecast + ", low " + tn.temperature + "°F" });
          startIdx = 1;
        }
        for (var i = startIdx; i < periods.length; i += 2) {
          var day = periods[i], night = periods[i + 1];
          if (!day || !day.isDaytime) break;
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
        var om = res[2] && res[2].daily ? res[2].daily : null;
        var omOff = res[2] ? res[2].utc_offset_seconds : null;
        var precipDaily = null, astroDaily = null;
        if (om) {
          precipDaily = om.time.map(function (t, i) {
            return { date: t, precipIn: om.precipitation_sum[i], snowIn: om.snowfall_sum[i],
              pop: om.precipitation_probability_max[i], gustMph: om.wind_gusts_10m_max[i] };
          });
          astroDaily = om.time.map(function (t, i) {
            return { date: t, sunrise: withOffset(om.sunrise[i], omOff), sunset: withOffset(om.sunset[i], omOff), dayLengthSec: om.daylight_duration[i] };
          });
        }
        var issued = res[1].daily.generatedAt;
        return { town: town, current: cur, daily: days, hourly: hourly, precipDaily: precipDaily,
          astro: astroDaily && astroDaily[0] ? astroDaily[0] : null, astroDaily: astroDaily,
          issuedAt: issued, fetchedAt: new Date().toISOString(),
          sourceNote: "Source: National Weather Service (api.weather.gov), forecast issued " + fmtTime(issued, "America/New_York") +
            " ET" + staleBadge(issued, 360) + ". Precipitation/snow amounts are Open-Meteo model estimates (the NWS hourly feed publishes no amounts). " +
            "<a href=\"https://www.weather.gov/\" target=\"_blank\" rel=\"noopener\">National Weather Service &nearr;</a> Sun times: Open-Meteo." };
      });
    } else {
      p = omForecast(town).then(function (d) {
        var cur = normCurrentOM(d, town);
        var days = d.daily.time.map(function (t, i) {
          return { date: t, name: fmtDay(t, tzOf(town)), high: d.daily.temperature_2m_max[i], low: d.daily.temperature_2m_min[i],
            cond: WMO[d.daily.weather_code[i]] || "—",
            pop: d.daily.precipitation_probability_max[i],
            wind: "Wind up to " + Math.round(d.daily.wind_speed_10m_max[i]) + " mph, gusts " + Math.round(d.daily.wind_gusts_10m_max[i]) + " mph",
            detail: "Precip chance " + (d.daily.precipitation_probability_max[i] == null ? "—" : d.daily.precipitation_probability_max[i] + "%") +
              " · " + (d.daily.precipitation_sum[i] || 0) + " in precip, " + (d.daily.snowfall_sum[i] || 0) + " in snow (Open-Meteo model)" +
              "<br>Wind up to " + Math.round(d.daily.wind_speed_10m_max[i]) + " mph, gusts " + Math.round(d.daily.wind_gusts_10m_max[i]) + " mph" };
        });
        var hourly = [], nowMs = Date.now() - 3600e3;
        for (var i = 0; i < d.hourly.time.length && hourly.length < 48; i++) {
          if (new Date(withOffset(d.hourly.time[i], d.utc_offset_seconds) + ":00").getTime() < nowMs) continue;
          hourly.push({ time: withOffset(d.hourly.time[i], d.utc_offset_seconds), temp: d.hourly.temperature_2m[i],
            cond: WMO[d.hourly.weather_code[i]] || "—",
            pop: d.hourly.precipitation_probability[i],
            dewF: d.hourly.dew_point_2m[i],
            wind: Math.round(d.hourly.wind_speed_10m[i]) + " mph" });
        }
        var precipDaily = d.daily.time.map(function (t, i) {
          return { date: t, precipIn: d.daily.precipitation_sum[i], snowIn: d.daily.snowfall_sum[i],
            pop: d.daily.precipitation_probability_max[i], gustMph: d.daily.wind_gusts_10m_max[i] };
        });
        var astroDaily = d.daily.time.map(function (t, i) {
          return { date: t, sunrise: withOffset(d.daily.sunrise[i], d.utc_offset_seconds), sunset: withOffset(d.daily.sunset[i], d.utc_offset_seconds), dayLengthSec: d.daily.daylight_duration[i] };
        });
        return { town: town, current: cur, daily: days, hourly: hourly, precipDaily: precipDaily,
          astro: astroDaily[0], astroDaily: astroDaily,
          issuedAt: withOffset(d.current.time, d.utc_offset_seconds), fetchedAt: new Date().toISOString(),
          sourceNote: "Source: Open-Meteo (supplementary model data for " + town.state + " — not " + (town.country === "Canada" ? "an ECCC" : "an NWS") + " forecast). Times in " + tzLabel(town) + ". " +
            (town.eccc ? "Official text forecast: <a href=\"" + town.eccc + "\" target=\"_blank\" rel=\"noopener\">ECCC " + town.name + " &nearr;</a>" : "Official forecast: <a href=\"https://www.weather.gov/\" target=\"_blank\" rel=\"noopener\">National Weather Service &nearr;</a>") };
      });
    }
    if (town.source === "nws") {
      var nwsP = p;
      p = nwsP.catch(function () {
        /* BACKUP (Owen, Dec 18, 2026): NWS not responding -> Open-Meteo
           model, clearly labelled backup, never presented as NWS.
           Official backup checks: The Weather Channel + WeatherUSA.net. */
        var q = "latitude=" + town.lat + "&longitude=" + town.lon +
          "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,pressure_msl,dew_point_2m" +
          "&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m,wind_gusts_10m,dew_point_2m" +
          "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,snowfall_sum,weather_code,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset,daylight_duration" +
          "&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=America%2FNew_York&forecast_days=7";
        return fetchJSON("https://api.open-meteo.com/v1/forecast?" + q).then(function (d) {
          var cur = normCurrentOM(d, town);
          cur.source = "BACKUP — NWS feed not responding. Open-Meteo model data for " + town.name + ", not an NWS observation.";
          var days = d.daily.time.map(function (t, i) {
            return { date: t, name: fmtDay(t, "America/New_York"), high: d.daily.temperature_2m_max[i], low: d.daily.temperature_2m_min[i],
              cond: WMO[d.daily.weather_code[i]] || "—", pop: d.daily.precipitation_probability_max[i],
              wind: "Wind up to " + Math.round(d.daily.wind_speed_10m_max[i]) + " mph",
              detail: "BACKUP model forecast — NWS not responding." };
          });
          var hourly = [], nowMs = Date.now() - 3600e3;
          for (var i = 0; i < d.hourly.time.length && hourly.length < 48; i++) {
            if (new Date(withOffset(d.hourly.time[i], d.utc_offset_seconds) + ":00").getTime() < nowMs) continue;
            hourly.push({ time: withOffset(d.hourly.time[i], d.utc_offset_seconds), temp: d.hourly.temperature_2m[i],
              cond: WMO[d.hourly.weather_code[i]] || "—", pop: d.hourly.precipitation_probability[i],
              dewF: d.hourly.dew_point_2m[i], wind: Math.round(d.hourly.wind_speed_10m[i]) + " mph" });
          }
          var precipDaily = d.daily.time.map(function (t, i) {
            return { date: t, precipIn: d.daily.precipitation_sum[i], snowIn: d.daily.snowfall_sum[i],
              pop: d.daily.precipitation_probability_max[i], gustMph: d.daily.wind_gusts_10m_max[i] };
          });
          var astroDaily = d.daily.time.map(function (t, i) {
            return { date: t, sunrise: withOffset(d.daily.sunrise[i], d.utc_offset_seconds), sunset: withOffset(d.daily.sunset[i], d.utc_offset_seconds), dayLengthSec: d.daily.daylight_duration[i] };
          });
          return { town: town, current: cur, daily: days, hourly: hourly, precipDaily: precipDaily,
            astro: astroDaily[0], astroDaily: astroDaily, backup: true,
            issuedAt: withOffset(d.current.time, d.utc_offset_seconds), fetchedAt: new Date().toISOString(),
            sourceNote: "BACKUP MODE — the National Weather Service feed is not responding, so this panel is Open-Meteo model data, labelled as backup and never presented as NWS. " +
              "Official backup checks: <a href=\"https://weather.com/weather/today/l/Madawaska+ME\" target=\"_blank\" rel=\"noopener\">The Weather Channel</a> · " +
              "<a href=\"https://www.weatherusa.net/forecasts/ME/Madawaska\" target=\"_blank\" rel=\"noopener\">WeatherUSA.net</a> · " +
              "<a href=\"https://www.weather.gov/car/\" target=\"_blank\" rel=\"noopener\">NWS Caribou</a>" };
        });
      });
    }
    cache[town.id] = p;
    p.then(function (d) { lastGood[town.id] = { data: d, fetchedAt: new Date().toISOString() }; }).catch(function () {});
    return p;
  }

  /* --- Render helpers --- */
  function windHtml(cur) {
    if (cur.windMph == null) return "—";
    if (Math.round(cur.windMph) === 0) return "Calm";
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
    container.innerHTML = '<div class="table-wrap"><table><caption>Hourly — ' + town.name + ' (times ' + tzLabel(town) + ')</caption>' +
      "<thead><tr><th>Time</th><th>Temp</th><th>Desc</th><th>Precip %</th><th>Dew</th><th>Wind</th></tr></thead><tbody>" +
      rows.map(function (h) {
        return "<tr><td>" + fmtTime(h.time, tzOf(town)) + '</td><td class="num">' + tempHtml(h.temp) + "</td><td>" + h.cond +
          "</td><td>" + (h.pop == null ? "—" : h.pop + "%") + "</td><td>" + tempHtml(h.dewF) + "</td><td>" + h.wind + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }
  function renderPrecipTable(container, d) {
    if (!container) return;
    var rows = d.daily.map(function (day, i) {
      var pd = d.precipDaily ? d.precipDaily[i] : null;
      var pop = day.pop == null ? "—" : day.pop + "%";
      var rain = pd ? pd.precipIn.toFixed(2) + " in" : "—";
      var snow = pd ? (pd.snowIn > 0 ? pd.snowIn.toFixed(2) + " in" : "0.00 in — none") : "—";
      var gust = pd && pd.gustMph != null ? Math.round(pd.gustMph) + " mph" : "—";
      return "<tr><td><strong>" + day.name + "</strong></td><td>" + day.cond + "</td><td>" + pop + "</td><td>" + rain + "</td><td>" + snow + "</td><td>" + day.wind + "</td><td>" + gust + "</td></tr>";
    }).join("");
    container.innerHTML = '<div class="table-wrap"><table><caption>Precipitation, snow &amp; wind — ' + d.town.name + ' (next 7 days)</caption>' +
      "<thead><tr><th>Day</th><th>Conditions</th><th>Precip chance</th><th>Rain total</th><th>Snow total</th><th>Wind</th><th>Peak gust</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
      '<p class="data-note">Rain/snow totals and peak gusts are Open-Meteo model estimates for ' + d.town.name + ' — the NWS hourly feed publishes no precipitation amounts, so no NWS amount exists to show. Precip chance is ' +
      (d.town.source === "nws" ? "the NWS probability of precipitation." : "the Open-Meteo daily maximum probability.") +
      " “0.00 in — none” means the model forecasts no accumulation that day, not that snow is impossible.</p>";
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }
  function renderAstroAll(container, allData) {
    if (!container) return;
    var rows = allData.map(function (d) {
      var a = d.astro;
      return "<tr><td><strong>" + d.town.name + "</strong></td><td>" + (a ? fmtTimeShort(a.sunrise, tzOf(d.town)) : "—") + " " + tzLabel(d.town) + "</td><td>" + (a ? fmtTimeShort(a.sunset, tzOf(d.town)) : "—") + " " + tzLabel(d.town) + "</td><td>" + (a ? dayLengthHtml(a.dayLengthSec) : "—") + "</td></tr>";
    }).join("");
    container.innerHTML = '<div class="table-wrap"><table><caption>Sunrise, sunset &amp; day length — today, all coverage cities</caption>' +
      "<thead><tr><th>Town</th><th>Sunrise</th><th>Sunset</th><th>Day length</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
      '<p class="data-note">Sun times from Open-Meteo daily data, per town — each town uses its own times, in its own timezone (ET for Maine/New Hampshire/Vermont/Rhode Island and Québec, AST for New Brunswick/PEI/Nova Scotia). Open-Meteo publishes no moonrise/moonset, so none is shown.</p>';
  }
  function hourlySliceSummary(hourly, from, to) {
    var s = hourly.slice(from, to);
    if (!s.length) return null;
    var hi = Math.max.apply(null, s.map(function (h) { return h.temp; }));
    var lo = Math.min.apply(null, s.map(function (h) { return h.temp; }));
    var pop = Math.max.apply(null, s.map(function (h) { return h.pop == null ? 0 : h.pop; }));
    return { cond: s[0].cond, hi: hi, lo: lo, pop: pop, from: s[0].time, to: s[s.length - 1].time };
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
          renderWeeklyPreview();
          renderAstroAll(document.getElementById("astro-all"), AW.TOWNS.map(function (t) { return stripData[t.id]; }).filter(Boolean));
        }).catch(function () {
          b.querySelector(".tc-temp").textContent = "—";
          b.querySelector(".tc-cond").textContent = "Unavailable";
        });
      });
    });
  }

  /* --- Lead story + weekly preview, derived from the LIVE forecast --- */
  function dayLabel(d, town) { return fmtDay(d.date, tzOf(town)); }
  /* Valley Outlook is the dated Acadia Weather Outlook (CFWF format,
     Forecaster Jarvis, updated daily 8 PM ET) written into index.html
     between VALLEY-OUTLOOK markers — JS must not overwrite it. */
  function renderWeeklyPreview() {
    var el = document.getElementById("weekly-preview-live");
    if (!el) return;
    var m = stripData.madawaska, e = stripData.edmundston;
    if (!m || !e) return;
    el.innerHTML = "<strong>Live 7-day outlook: " + dayLabel(m.daily[0], m.town) + " – " + dayLabel(m.daily[m.daily.length - 1], m.town) + ".</strong> " +
      "Madawaska highs " + Math.min.apply(null, m.daily.map(function (x) { return x.high; })) + "–" + Math.max.apply(null, m.daily.map(function (x) { return x.high; })) + "°F; Edmundston highs " +
      Math.min.apply(null, e.daily.map(function (x) { return x.high; })) + "–" + Math.max.apply(null, e.daily.map(function (x) { return x.high; })) + "°F. " +
      "This section is generated from the live NWS + Open-Meteo feeds on every page load. The Dec 6–19 data pack is kept as a dated archive on the Weekly Outlook page — it is not the current forecast.";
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
    var stale = staleBadge(c.observed, 90);
    bigEl.innerHTML =
      '<div class="bc-head"><h2>' + t.name + ", " + t.state + '</h2><span class="status-pill"><span class="live-dot"></span> ' + (t.dual ? "NWS + ECCC" : (t.source === "nws" ? "NWS" : "OPEN-METEO")) + "</span></div>" +
      '<div class="bc-temp">' + tempHtml(c.tempF) + ' <small>feels ' + tempHtml(c.feelsF) + "</small></div>" +
      '<div class="bc-cond">' + c.cond + (stale ? "<br>" + stale : "") + "</div>" +
      '<table class="details-table"><caption style="display:none">Current details</caption><thead><tr><th>Dewpoint</th><th>Humidity</th><th>Feels like</th><th>Wind</th><th>Pressure</th></tr></thead>' +
      "<tbody><tr><td>" + tempHtml(c.dewF) + "</td><td>" + (c.humidity == null ? "—" : Math.round(c.humidity) + "%") + "</td><td>" + tempHtml(c.feelsF) +
      "</td><td>" + windHtml(c) + "</td><td>" + pressureHtml(c) + "</td></tr></tbody></table>" +
      '<p class="bc-obs">Observed ' + fmtTime(c.observed, tzOf(t)) + " " + tzLabel(t) + " (" + ageText(c.observed) + ")" + stale +
      " &middot; Source: " + c.source +
      (t.officialUrl ? ' &middot; <a href="' + t.officialUrl + '" target="_blank" rel="noopener">' + t.officialLabel + ' &nearr;</a>' : "") +
      (t.historyUrl ? ' &middot; <a href="' + t.historyUrl + '" target="_blank" rel="noopener">' + t.historyLabel + ' &nearr;</a>' : "") +
      (t.eccc ? ' &middot; <a href="' + t.eccc + '" target="_blank" rel="noopener">Official ECCC forecast &nearr;</a>' : "") +
      (t.wxcom ? ' &middot; <a href="' + t.wxcom + '" target="_blank" rel="noopener">weather.com 10-day &nearr;</a>' : "") + '</p>';
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }
  function renderAstro(d) {
    if (!astroEl) return;
    var a = d.astro, tz = tzOf(d.town);
    if (!a) { astroEl.innerHTML = '<p class="loading">Sunrise/sunset times are unavailable right now — the sun-times feed did not respond. No times are estimated.</p>'; return; }
    astroEl.innerHTML =
      '<article class="astro-card"><span class="lbl">Sunrise</span><div class="big">' + fmtTimeShort(a.sunrise, tz) + '</div><p>Today, ' + d.town.name + " (" + tzLabel(d.town) + ")</p></article>" +
      '<article class="astro-card"><span class="lbl">Sunset</span><div class="big">' + fmtTimeShort(a.sunset, tz) + '</div><p>Today, ' + d.town.name + " (" + tzLabel(d.town) + ")</p></article>" +
      '<article class="astro-card"><span class="lbl">Day length</span><div class="big">' + dayLengthHtml(a.dayLengthSec) + '</div><p>Sunrise to sunset today</p></article>' +
      '<article class="astro-card"><span class="lbl">Source</span><div class="big" style="font-size:16px">Open-Meteo</div><p>Sun times from the Open-Meteo daily feed, per town. No moonrise/moonset is published by this source, so none is shown.</p></article>';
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
        var wd = weekdayOf(x.date);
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
    var noteEl = document.getElementById("panel-source-note");
    if (tempsEl) {
      tempsEl.innerHTML = AW.TOWNS.map(function (t) {
        var d = stripData[t.id];
        return "<div>" + t.name + ": <strong>" + (d ? tempHtml(d.current.tempF) : "—") + "</strong>" + (d ? ' <span class="data-note">(' + ageText(d.current.observed) + ")</span>" : "") + "</div>";
      }).join("");
    }
    if (dewEl) {
      dewEl.innerHTML = AW.TOWNS.map(function (t) {
        var d = stripData[t.id];
        return "<div>" + t.name + ": <strong>" + (d ? tempHtml(d.current.dewF) : "—") + "</strong></div>";
      }).join("");
    }
    if (noteEl) {
      var any = AW.TOWNS.map(function (t) { return stripData[t.id]; }).filter(Boolean)[0];
      noteEl.textContent = any ? "Office/major U.S. cities and the valley Maine towns: NWS (valley towns use nearest station " + KFVE.id + ", Frenchville airport; Estcourt ESCM1 / Clayton K40B pinned). Other U.S. cities and all Canadian cities: Open-Meteo supplementary model data, labelled. Times shown are each city's own observation time." : "";
    }
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }
  function updateHourlyPanels(d) {
    [["panel-0-12", 0, 12, "Next 12 hours"], ["panel-12-24", 12, 24, "12–24 hours out"], ["panel-24-36", 24, 36, "24–36 hours out"]].forEach(function (cfg) {
      var el = document.getElementById(cfg[0]);
      if (!el) return;
      var s = hourlySliceSummary(d.hourly, cfg[1], cfg[2]);
      el.innerHTML = s ? '<div class="panel-val">' + tempHtml(s.lo) + " – " + tempHtml(s.hi) + "</div><p>" + s.cond + " &middot; up to " + s.pop + "% precip</p><p class=\"data-note\">" + fmtTime(s.from, tzOf(d.town)) + " – " + fmtTime(s.to, tzOf(d.town)) + " " + tzLabel(d.town) + ", " + d.town.name + "</p>" :
        "<p>Hourly data unavailable for this window.</p>";
    });
    if (window.AWUnit) window.AWUnit.apply(window.AWUnit.get());
  }
  function renderTownExtras(d) {
    renderPrecipTable(document.getElementById("forecast-precip"), d);
    var dailyEl = document.getElementById("forecast-daily");
    if (dailyEl) renderDaily(dailyEl, currentTab === "3day" ? d.daily.slice(0, 3) : currentTab === "weekend" ? d.daily.filter(function (x) { var wd = weekdayOf(x.date); return wd === 0 || wd === 6; }) : d.daily);
    var hourlyEl = document.getElementById("forecast-hourly");
    if (hourlyEl) renderHourlyTable(hourlyEl, d.town, d.hourly, 24);
    var noteEl = document.getElementById("forecast-note");
    if (noteEl) noteEl.innerHTML = d.sourceNote;
  }
  function selectTown(id, force) {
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
    loadTown(town, force).then(function (d) {
      renderBig(d); renderAstro(d); renderTab(d); updateHourlyPanels(d); renderTownExtras(d);
      setLastChecked();
    }).catch(function () {
      var lg = lastGood[town.id];
      if (lg) {
        renderBig(lg.data); renderAstro(lg.data); renderTab(lg.data); updateHourlyPanels(lg.data); renderTownExtras(lg.data);
        setRefreshNote("Could not refresh just now — showing the last good data, fetched " + ageText(lg.fetchedAt) + ". Nothing here is a new reading.");
      } else {
        if (bigEl) bigEl.innerHTML = errHtml("Live data did not respond for " + town.name + ".", town.source === "nws" ? "https://www.weather.gov/" : town.eccc, town.source === "nws" ? "National Weather Service" : "Official ECCC forecast");
        if (tabPanel) tabPanel.innerHTML = "";
      }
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
          else { dailyEl.style.display = ""; renderDaily(dailyEl, currentTab === "3day" ? d.daily.slice(0, 3) : currentTab === "weekend" ? d.daily.filter(function (x) { var wd = weekdayOf(x.date); return wd === 0 || wd === 6; }) : d.daily); }
        }
        var hourlyWrap = document.getElementById("forecast-hourly-wrap");
        if (hourlyWrap) hourlyWrap.style.display = currentTab === "hourly" ? "" : "none";
      });
    });
  });

  /* --- Auto-refresh: current every 10 min, full forecast every 30 min. --- */
  setInterval(function () {
    if (!document.hidden) {
      loadTown(selectedTown, true).then(function (d) {
        renderBig(d); renderAstro(d); renderTab(d); updateHourlyPanels(d); renderTownExtras(d);
        setLastChecked(); setRefreshNote("");
      }).catch(function () {
        var lg = lastGood[selectedTown.id];
        setRefreshNote(lg ? "Could not refresh just now — showing the last good data, fetched " + ageText(lg.fetchedAt) + "." : "Could not refresh just now — no earlier data to fall back on.");
      });
      /* Refresh the strip + panels in the background, keeping last good. */
      AW.TOWNS.forEach(function (t) {
        loadTown(t, true).then(function (d) {
          stripData[t.id] = d; updateDewPanels(); renderWeeklyPreview();
          document.querySelectorAll('.town-chip[data-town="' + t.id + '"] .tc-temp').forEach(function (el) { el.innerHTML = tempHtml(d.current.tempF); });
          document.querySelectorAll('.town-chip[data-town="' + t.id + '"] .tc-cond').forEach(function (el) { el.textContent = d.current.cond; });
        }).catch(function () {});
      });
    }
  }, 10 * 60 * 1000);
  setInterval(function () {
    if (!document.hidden) { setLastChecked(); }
  }, 30 * 60 * 1000);

  /* --- Homepage alert banner (WAGM-style lead alert) --- */
  var banner = document.getElementById("alert-banner");
  function loadBanner() {
    if (!banner) return;
    var checks = [];
    (AW.NWS_ALERT_AREAS || ["ME"]).forEach(function (area) {
      checks.push(fetch("https://api.weather.gov/alerts/active?area=" + area, { headers: { "Accept": "application/geo+json" } })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (d) {
          return (d.features || []).map(function (f) { return { id: f.id || f.properties.id, event: f.properties.event, severity: f.properties.severity, src: "NWS " + area }; });
        }).catch(function () { return null; }));
    });
    (AW.ECCC_ALERT_PROVINCES || ["NB", "QC", "PE", "NS"]).forEach(function (prov) {
      checks.push(fetch(AW.ECCC_ALERTS + "?f=json&province=" + prov + "&limit=500")
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (d) {
          return (d.features || []).map(function (f) { return { id: "eccc-" + prov + "-" + (f.id || f.properties.alert_code + f.properties.feature_name_en), event: f.properties.alert_name_en, severity: f.properties.alert_type, src: "ECCC " + prov }; });
        }).catch(function () { return null; }));
    });
    Promise.all(checks).then(function (res) {
      var stamp = "Last checked " + new Date().toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " ET";
      if (res.every(function (r) { return r === null; })) {
        banner.innerHTML = '<h2>Alert check unavailable</h2><p>The live alert feeds did not respond just now — this does not mean there are no alerts. Check <a href="alerts.html">the alerts page</a>, <a href="https://www.weather.gov/" target="_blank" rel="noopener">weather.gov</a> and <a href="https://weather.gc.ca/" target="_blank" rel="noopener">weather.gc.ca</a> directly.</p><p class="data-note">' + stamp + "</p>";
        return;
      }
      var seen = {}, all = [];
      res.forEach(function (r) { (r || []).forEach(function (a) { if (!seen[a.id]) { seen[a.id] = true; all.push(a); } }); });
      var failed = res.some(function (r) { return r === null; });
      if (!all.length) {
        banner.classList.remove("has-alert");
        banner.innerHTML = '<h2>No alerts in effect across Acadia Weather coverage</h2><p>No National Weather Service alert covers Maine, New Hampshire, Vermont or Rhode Island and no ECCC alert covers New Brunswick, Québec, PEI or Nova Scotia right now.' + (failed ? " One or more feeds did not respond, so this check is incomplete — see the alerts page." : "") + '</p><p class="data-note">' + stamp + ' &middot; <a href="alerts.html">See the alerts page &nearr;</a></p>';
      } else {
        banner.classList.add("has-alert");
        var titleCase = function (x) { return String(x || "").toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); }); };
        banner.innerHTML = '<h2>' + all.length + ' alert' + (all.length > 1 ? "s" : "") + ' in effect across Acadia Weather coverage</h2><p>' + all.slice(0, 6).map(function (a) { return titleCase(a.event) + " (" + a.src + ")"; }).join("<br>") + (all.length > 6 ? "<br>…and " + (all.length - 6) + " more on the alerts page." : "") + '</p><p class="data-note">' + stamp + (failed ? " &middot; one or more feeds did not respond — check incomplete" : "") + ' &middot; <a href="alerts.html">Full details on the alerts page &nearr;</a></p>';
      }
    });
  }
  if (banner) {
    banner.innerHTML = '<h2>Checking alerts…</h2><p>Checking the live National Weather Service (ME/NH/VT/RI) and ECCC (NB/QC/PEI/NS) feeds.</p>';
    loadBanner();
    setInterval(function () { if (!document.hidden) loadBanner(); }, 10 * 60 * 1000);
  }

  /* --- Init --- */
  buildStrip();
  updateDewPanels();
  setLastChecked();
  var sel = document.getElementById("forecast-town");
  if (sel) {
    (AW.OFFICES || []).forEach(function (off) {
      var g = document.createElement("optgroup");
      g.label = off.office + " office — " + off.territory;
      AW.TOWNS.filter(function (t) { return t.office === off.office; }).forEach(function (t) {
        var o = document.createElement("option"); o.value = t.id; o.textContent = t.name + ", " + t.state; g.appendChild(o);
      });
      sel.appendChild(g);
    });
    sel.addEventListener("change", function () { selectTown(sel.value); });
  }
  var homeSel = document.getElementById("home-forecast-town");
  if (homeSel) { homeSel.style.display = "none"; }
  if (bigEl || tabPanel || sel) selectTown(AW.TOWNS[0].id);

  /* Exposed for the Weekly Outlook page, which builds its live section
     from the same loaders instead of duplicating the API calls. */
  window.AWLive = { loadTown: loadTown, stripData: stripData, tzOf: tzOf, tzLabel: tzLabel, fmtDay: fmtDay, ageText: ageText };
})();
