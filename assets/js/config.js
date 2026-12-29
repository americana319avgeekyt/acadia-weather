/* Acadia Weather — shared configuration.
   Verified values (Dec 9, 2026): Leaflet 1.9.4, ECCC GeoMet WMS layer
   RADAR_1KM_RRAI (confirmed in GetCapabilities), town coordinates and
   valley bounds carried over from the starter build. */
window.AW = {
  TOWNS: [
    { id: "madawaska",  name: "Madawaska",  state: "Maine", country: "USA", territory: "Northern Maine", office: "Madawaska",    lat: 47.3553, lon: -68.3217, source: "nws",
      wxcom: "https://weather.com/us/me/city/madawaska/tenday" },
    { id: "frenchville", name: "Frenchville", state: "Maine", country: "USA", territory: "Northern Maine", office: "Madawaska", lat: 47.2800, lon: -68.3831, source: "nws",
      wxcom: "https://weather.com/us/me/city/frenchville/tenday" },
    { id: "grand-isle", name: "Grand Isle", state: "Maine", country: "USA", territory: "Northern Maine", office: "Madawaska",   lat: 47.2931, lon: -68.1428, source: "nws",
      wxcom: "https://weather.com/us/me/city/grand-isle/tenday" },
    { id: "st-agatha",  name: "St. Agatha", state: "Maine", country: "USA", territory: "Northern Maine", office: "Madawaska",   lat: 47.2436, lon: -68.3153, source: "nws",
      wxcom: "https://weather.com/us/maine/city/st-agatha/tenday" },
    { id: "estcourt-station", name: "Estcourt Station", state: "Maine", country: "USA", territory: "Northern Maine", office: "Madawaska", lat: 47.4561, lon: -69.2275, source: "nws", dual: true, station: "ESCM1", iemNetwork: "ME_DCP", stationName: "Estcourt Station 4ESE MAWS (HADS network)", officialUrl: "https://www.weather.gov/wrh/timeseries?site=ESCM1&hours=72", officialLabel: "NWS ESCM1 Station History",
      eccc: "https://weather.gc.ca/en/location/index.html?coords=47.456,-69.228" },
    { id: "clayton-lake", name: "Clayton Lake", state: "Maine", country: "USA", territory: "Northern Maine", office: "Madawaska", lat: 46.6108, lon: -69.5222, source: "nws", dual: true, station: "K40B", iemNetwork: "ME_ASOS", iemStation: "40B", stationName: "Clayton Lake TG (NonFedAWOS)", officialUrl: "https://forecast.weather.gov/MapClick.php?lat=46.6208&lon=-69.5215", officialLabel: "NWS Clayton Lake forecast", historyUrl: "https://www.weather.gov/wrh/timeseries?site=K40B&hours=72", historyLabel: "NWS K40B Station History",
      eccc: "https://weather.gc.ca/en/location/index.html?coords=46.611,-69.522" },
    { id: "fort-kent", name: "Fort Kent", state: "Maine", country: "USA", territory: "Northern Maine", office: "Madawaska", lat: 47.2559, lon: -68.5905, source: "nws" },
    { id: "allagash", name: "Allagash", state: "Maine", country: "USA", territory: "Northern Maine", office: "Madawaska", lat: 47.0830, lon: -69.0427, source: "nws" },
    { id: "edmundston", name: "Edmundston", state: "New Brunswick", country: "Canada", territory: "New Brunswick West", office: "Edmundston", lat: 47.3737, lon: -68.3251, source: "openmeteo",
      wxcom: "https://weather.com/ca/nb/city/edmundston/tenday",
      eccc: "https://weather.gc.ca/en/location/index.html?coords=47.364,-68.336" },
    { id: "riviere-verte", name: "Rivière-Verte", state: "New Brunswick", country: "Canada", territory: "New Brunswick West", office: "Edmundston", lat: 47.2575, lon: -68.3375, source: "openmeteo",
      wxcom: "https://weather.com/ca/new-brunswick/city/edmundston/tenday",
      eccc: "https://www.weather.gc.ca/en/location/index.html?coords=47.32,-68.145",
      proxyNote: "weather.com serves Rivière-Verte from its Edmundston page." },
    { id: "baker-brook", name: "Baker Brook", state: "New Brunswick", country: "Canada", territory: "New Brunswick West", office: "Edmundston", lat: 47.2936, lon: -68.5097, source: "openmeteo",
      wxcom: "https://weather.com/ca/new-brunswick/city/haut-madawaska/tenday",
      eccc: "https://weather.gc.ca/en/location/index.html?coords=47.302,-68.509" },
    { id: "sainte-anne", name: "Sainte-Anne-de-Madawaska", state: "New Brunswick", country: "Canada", territory: "New Brunswick West", office: "Edmundston", lat: 47.2058, lon: -68.3078, source: "openmeteo",
      wxcom: "https://weather.com/ca/nb/city/vallee-des-rivieres/tenday",
      eccc: "https://weather.gc.ca/en/location/index.html?coords=47.249%2C-68.023&wbdisable=true" }
    ,{ id: "clair", name: "Clair", state: "New Brunswick", country: "Canada", territory: "New Brunswick West", office: "Edmundston", lat: 47.2527, lon: -68.6034, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.253,-68.603" },
    { id: "grand-falls", name: "Grand Falls", state: "New Brunswick", country: "Canada", territory: "New Brunswick West", office: "Edmundston", lat: 47.0476, lon: -67.7408, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.048,-67.741" },
    { id: "saint-leonard", name: "Saint-Léonard", state: "New Brunswick", country: "Canada", territory: "New Brunswick West", office: "Edmundston", lat: 47.1652, lon: -67.9245, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.165,-67.924" },
    /* Québec valley towns (added Dec 16, 2026, Owen) — Montréal office since the
       Dec 28, 2026 coverage redo (Pohénégamook is a covered town, not an office). Coordinates verified Dec 16, 2026 via Nominatim
       (OpenStreetMap), L'Islet/Témiscouata municipalities near Clayton Lake
       (same-name towns elsewhere in Québec/NB rejected). Québec is Eastern
       (America/Toronto), NOT Atlantic. */
    { id: "pohenegamook", name: "Pohénégamook", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 47.4552, lon: -69.2326, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.455,-69.233" },
    { id: "saint-adalbert", name: "Saint-Adalbert", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 46.8644, lon: -69.8985, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.864,-69.898" },
    { id: "saint-marcel", name: "Saint-Marcel", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 46.8980, lon: -70.0609, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.898,-70.061" },
    { id: "sainte-felicite", name: "Sainte-Félicité", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 46.9654, lon: -69.9495, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.965,-69.950" },
    { id: "saint-omer", name: "Saint-Omer", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 47.0598, lon: -69.7282, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.060,-69.728" },
    { id: "sainte-perpetue", name: "Sainte-Perpétue", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 47.0575, lon: -69.9273, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.057,-69.927" },
    { id: "saint-athanase", name: "Saint-Athanase", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 47.4387, lon: -69.4156, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.439,-69.416" },
    { id: "saint-pamphile", name: "Saint-Pamphile", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 46.9615, lon: -69.7804, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.962,-69.780" },
    /* --- Coverage redo Dec 28, 2026 (Owen): all of ME, NH, VT, RI, NB, QC,
       PEI, NS under exactly 10 offices. Coordinates verified Dec 28, 2026
       via Open-Meteo Geocoding (Newport VT/RI + Québec City via Nominatim/OSM
       after geocoding returned wrong-state matches). Representative cities
       are labelled cities, NOT offices. US office/major cities use NWS;
       other US cities + all Canadian cities use clearly labelled
       Open-Meteo supplementary model data in ONE batched request, with the
       official ECCC location forecast linked for Canadian cities. --- */
    { id: "presque-isle", name: "Presque Isle", state: "Maine", country: "USA", territory: "Northern Maine", office: "Madawaska", lat: 46.6812, lon: -68.0159, source: "openmeteo" },
    { id: "bangor", name: "Bangor", state: "Maine", country: "USA", territory: "Northern Maine", office: "Madawaska", lat: 44.7988, lon: -68.7727, source: "nws" },
    { id: "augusta", name: "Augusta", state: "Maine", country: "USA", territory: "Southern Maine + NH/ME border", office: "Augusta", lat: 44.3106, lon: -69.7795, source: "nws" },
    { id: "portland-me", name: "Portland", state: "Maine", country: "USA", territory: "Southern Maine + NH/ME border", office: "Augusta", lat: 43.6574, lon: -70.2589, source: "nws" },
    { id: "lewiston", name: "Lewiston", state: "Maine", country: "USA", territory: "Southern Maine + NH/ME border", office: "Augusta", lat: 44.1004, lon: -70.2148, source: "openmeteo" },
    { id: "kittery", name: "Kittery", state: "Maine", country: "USA", territory: "Southern Maine + NH/ME border", office: "Augusta", lat: 43.0881, lon: -70.7362, source: "openmeteo" },
    { id: "portsmouth-nh", name: "Portsmouth", state: "New Hampshire", country: "USA", territory: "Southern Maine + NH/ME border", office: "Augusta", lat: 43.0770, lon: -70.7577, source: "openmeteo" },
    { id: "nashua", name: "Nashua", state: "New Hampshire", country: "USA", territory: "Rest of NH + Canadian-border VT", office: "Nashua", lat: 42.7654, lon: -71.4676, source: "nws" },
    { id: "manchester-nh", name: "Manchester", state: "New Hampshire", country: "USA", territory: "Rest of NH + Canadian-border VT", office: "Nashua", lat: 42.9956, lon: -71.4548, source: "nws" },
    { id: "concord-nh", name: "Concord", state: "New Hampshire", country: "USA", territory: "Rest of NH + Canadian-border VT", office: "Nashua", lat: 43.2081, lon: -71.5376, source: "openmeteo" },
    { id: "berlin-nh", name: "Berlin", state: "New Hampshire", country: "USA", territory: "Rest of NH + Canadian-border VT", office: "Nashua", lat: 44.4687, lon: -71.1851, source: "openmeteo" },
    { id: "newport-vt", name: "Newport", state: "Vermont", country: "USA", territory: "Rest of NH + Canadian-border VT", office: "Nashua", lat: 44.9367, lon: -72.2056, source: "openmeteo" },
    { id: "burlington-vt", name: "Burlington", state: "Vermont", country: "USA", territory: "Vermont", office: "Burlington", lat: 44.4759, lon: -73.2121, source: "nws" },
    { id: "montpelier", name: "Montpelier", state: "Vermont", country: "USA", territory: "Vermont", office: "Burlington", lat: 44.2601, lon: -72.5754, source: "openmeteo" },
    { id: "rutland", name: "Rutland", state: "Vermont", country: "USA", territory: "Vermont", office: "Burlington", lat: 43.6106, lon: -72.9726, source: "openmeteo" },
    { id: "brattleboro", name: "Brattleboro", state: "Vermont", country: "USA", territory: "Vermont", office: "Burlington", lat: 42.8509, lon: -72.5579, source: "openmeteo" },
    { id: "pawtucket", name: "Pawtucket", state: "Rhode Island", country: "USA", territory: "Rhode Island", office: "Pawtucket", lat: 41.8787, lon: -71.3826, source: "nws" },
    { id: "providence", name: "Providence", state: "Rhode Island", country: "USA", territory: "Rhode Island", office: "Pawtucket", lat: 41.8240, lon: -71.4128, source: "nws" },
    { id: "warwick-ri", name: "Warwick", state: "Rhode Island", country: "USA", territory: "Rhode Island", office: "Pawtucket", lat: 41.7001, lon: -71.4162, source: "openmeteo" },
    { id: "newport-ri", name: "Newport", state: "Rhode Island", country: "USA", territory: "Rhode Island", office: "Pawtucket", lat: 41.4900, lon: -71.3138, source: "openmeteo" },
    { id: "fredericton", name: "Fredericton", state: "New Brunswick", country: "Canada", territory: "New Brunswick West", office: "Edmundston", lat: 45.9454, lon: -66.6656, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=45.945,-66.666" },
    { id: "woodstock-nb", name: "Woodstock", state: "New Brunswick", country: "Canada", territory: "New Brunswick West", office: "Edmundston", lat: 46.1580, lon: -67.5838, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.158,-67.584" },
    { id: "oromocto", name: "Oromocto", state: "New Brunswick", country: "Canada", territory: "New Brunswick East", office: "Oromocto", lat: 45.8351, lon: -66.4792, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=45.835,-66.479" },
    { id: "moncton", name: "Moncton", state: "New Brunswick", country: "Canada", territory: "New Brunswick East", office: "Oromocto", lat: 46.0945, lon: -64.7965, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.095,-64.797" },
    { id: "saint-john-nb", name: "Saint John", state: "New Brunswick", country: "Canada", territory: "New Brunswick East", office: "Oromocto", lat: 45.2708, lon: -66.0562, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=45.271,-66.056" },
    { id: "bathurst", name: "Bathurst", state: "New Brunswick", country: "Canada", territory: "New Brunswick East", office: "Oromocto", lat: 47.6181, lon: -65.6511, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.618,-65.651" },
    { id: "miramichi", name: "Miramichi", state: "New Brunswick", country: "Canada", territory: "New Brunswick East", office: "Oromocto", lat: 47.0290, lon: -65.5019, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.029,-65.502" },
    { id: "montreal", name: "Montréal", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 45.5088, lon: -73.5878, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=45.509,-73.588" },
    { id: "quebec-city", name: "Québec City", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 46.8137, lon: -71.2084, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.814,-71.208" },
    { id: "rimouski", name: "Rimouski", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 48.4488, lon: -68.5240, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=48.449,-68.524" },
    { id: "sherbrooke", name: "Sherbrooke", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 45.4001, lon: -71.8991, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=45.400,-71.899" },
    { id: "trois-rivieres", name: "Trois-Rivières", state: "Québec", country: "Canada", territory: "Québec", office: "Montréal", lat: 46.3452, lon: -72.5477, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.345,-72.548" },
    { id: "charlottetown", name: "Charlottetown", state: "Prince Edward Island", country: "Canada", territory: "Prince Edward Island", office: "Charlottetown", lat: 46.2346, lon: -63.1256, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.235,-63.126" },
    { id: "summerside", name: "Summerside", state: "Prince Edward Island", country: "Canada", territory: "Prince Edward Island", office: "Charlottetown", lat: 46.3912, lon: -63.7887, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.391,-63.789" },
    { id: "amherst-ns", name: "Amherst", state: "Nova Scotia", country: "Canada", territory: "Nova Scotia", office: "Amherst", lat: 45.8335, lon: -64.1987, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=45.833,-64.199" },
    { id: "halifax", name: "Halifax", state: "Nova Scotia", country: "Canada", territory: "Nova Scotia", office: "Amherst", lat: 44.6427, lon: -63.5769, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=44.643,-63.577" },
    { id: "sydney-ns", name: "Sydney", state: "Nova Scotia", country: "Canada", territory: "Nova Scotia", office: "Amherst", lat: 46.1351, lon: -60.1831, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.135,-60.183" },
    { id: "truro", name: "Truro", state: "Nova Scotia", country: "Canada", territory: "Nova Scotia", office: "Amherst", lat: 45.3669, lon: -63.2654, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=45.367,-63.265" },
    { id: "yarmouth-ns", name: "Yarmouth", state: "Nova Scotia", country: "Canada", territory: "Nova Scotia", office: "Amherst", lat: 43.8335, lon: -66.1156, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=43.833,-66.116" }
  ],
  /* Exactly 10 offices (Owen, Dec 28, 2026) — do not swap in alternatives. */
  OFFICES: [
    { office: "Madawaska", territory: "Northern Maine" },
    { office: "Augusta", territory: "Southern Maine + NH/ME borderline and bordering communities" },
    { office: "Nashua", territory: "Rest of New Hampshire + Canadian-bordering parts of Vermont" },
    { office: "Burlington", territory: "Vermont" },
    { office: "Pawtucket", territory: "Rhode Island" },
    { office: "Edmundston", territory: "New Brunswick West" },
    { office: "Oromocto", territory: "New Brunswick East" },
    { office: "Montréal", territory: "Québec" },
    { office: "Charlottetown", territory: "Prince Edward Island" },
    { office: "Amherst", territory: "Nova Scotia" }
  ],
  STATES_PROVINCES: ["Maine", "New Hampshire", "Vermont", "Rhode Island", "New Brunswick", "Québec", "Prince Edward Island", "Nova Scotia"],
  LONG_LAKE: { lat: 47.194, lon: -68.25 },
  /* Whole coverage: ME/NH/VT/RI + NB/QC/PEI/NS (Dec 28, 2026 redo).
     VALLEY_BOUNDS name kept for radar.js; it is now the regional frame. */
  VALLEY_BOUNDS: [[41.30, -79.80], [52.00, -52.00]],
  HOME_VALLEY_BOUNDS: [[46.35, -70.25], [47.60, -67.35]],
  RIVER_POINTS: [[47.40, -68.40], [47.37, -68.34], [47.35, -68.29], [47.33, -68.24], [47.30, -68.19], [47.28, -68.14]],
  GEOMET_URL: "https://geo.weather.gc.ca/geomet",
  GEOMET_LAYER: "RADAR_1KM_RRAI",
  /* RainViewer — free, no key, CORS *. Verified live Dec 9, 2026:
     GET https://api.rainviewer.com/public/weather-maps.json returned
     13 past frames (10 min apart, ~2 h), host tilecache.rainviewer.com.
     Tile URL: {host}{path}/256/{z}/{x}/{y}/2/1_1.png . Attribution
     "Weather data by RainViewer" (link rainviewer.com) is required. */
  RAINVIEWER_MANIFEST: "https://api.rainviewer.com/public/weather-maps.json",
  RAINVIEWER_ATTRIBUTION: 'Weather data by <a href="https://www.rainviewer.com" target="_blank" rel="noopener">RainViewer</a>',
  /* ECCC weather-alerts (api.weather.gc.ca, OGC API). Verified live
     Dec 9, 2026: CORS *, bbox query works, 0 alerts in the valley bbox
     at check time, 59 active Canada-wide. Fields: alert_code,
     alert_type, alert_name_en, feature_name_en, province,
     publication_datetime, expiration_datetime, event_end_datetime,
     alert_text_en. No key. */
  ECCC_ALERTS: "https://api.weather.gc.ca/collections/weather-alerts/items",
  ECCC_ALERTS_BBOX: "-79.8,44.9,-52.0,62.6", /* NB/QC/PEI/NS frame (Dec 28, 2026); alerts.js queries ECCC by province (NB/QC/PE/NS) so no alert is truncated by a bbox limit */
  NWS_ALERTS_ME: "https://api.weather.gov/alerts/active?area=ME",
  NWS_ALERT_AREAS: ["ME", "NH", "VT", "RI"],
  ECCC_ALERT_PROVINCES: ["NB", "QC", "PE", "NS"],
  NWS_ZFP_CAR: "https://forecast.weather.gov/product.php?site=NWS&issuedby=CAR&product=ZFP&format=CI&version=1&glossary=0",
  USGS_GAUGE: { site: "01014000", name: "St. John River below Fish River, near Fort Kent, Maine",
    ivUrl: "https://waterservices.usgs.gov/nwis/iv/?format=json&sites=01014000&parameterCd=00065,00060&period=P1D",
    pageUrl: "https://waterdata.usgs.gov/monitoring-location/01014000/" },
  /* Weekly broadcast — historical / configurable schedule, not a permanent
     promise. Broadcasts are Saturdays at 8:30 PM ET, covering Sun–Sat.
     Maine is ET; New Brunswick is AST, 1 hour ahead. Scripts are written
     by ChatGPT from the data (standing OWS role split); this site shows data only. */
  BROADCAST: {
    day: "Saturday", time: "8:30 PM ET", coverage: "Sunday–Saturday",
    nextBroadcast: "Saturday, January 2, 2027, 8:30 PM ET",
    nextCoverage: "Sunday, January 3, 2027 – Saturday, January 9, 2027",
    lastBroadcast: "Saturday, December 26, 2026, 8:30 PM ET",
    lastCoverage: "Sunday, December 27, 2026 – Saturday, January 2, 2027",
    note: "Scheduled broadcast time. A broadcast script is prepared from the weekly data; the site publishes data, not a promise that a script is finished."
  },
  /* KFVE — nearest NWS reporting station for all four Maine towns
     (api.weather.gov/stations/KFVE, Dec 10, 2026): Northern Aroostook
     Regional Airport, Frenchville, lat 47.285, lon -68.30722.
     Distances: St. Agatha 2.9 mi, Frenchville 3.6 mi, Madawaska 4.9 mi,
     Grand Isle 7.7 mi. The same KFVE observation serves all four towns;
     each town has its own NWS gridpoint for forecasts. */
  KFVE: { id: "KFVE", lat: 47.285, lon: -68.30722 },
  /* TERRITORY filter for alerts: only these words mark an NWS alert as
     inside Acadia Weather territory. A Maine-wide alert is never presented
     as affecting every community. */
  TERRITORY_WORDS: ["maine", "new hampshire", "vermont", "rhode island", "aroostook", "madawaska", "estcourt", "clayton lake"]
};
