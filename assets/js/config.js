/* Acadia Weather — shared configuration.
   Verified values (Dec 9, 2026): Leaflet 1.9.4, ECCC GeoMet WMS layer
   RADAR_1KM_RRAI (confirmed in GetCapabilities), town coordinates and
   valley bounds carried over from the starter build. */
window.AW = {
  TOWNS: [
    { id: "madawaska",  name: "Madawaska",  state: "Maine", country: "USA",    lat: 47.3553, lon: -68.3217, source: "nws",
      wxcom: "https://weather.com/us/me/city/madawaska/tenday" },
    { id: "frenchville", name: "Frenchville", state: "Maine", country: "USA", lat: 47.2800, lon: -68.3831, source: "nws",
      wxcom: "https://weather.com/us/me/city/frenchville/tenday" },
    { id: "grand-isle", name: "Grand Isle", state: "Maine", country: "USA",   lat: 47.2931, lon: -68.1428, source: "nws",
      wxcom: "https://weather.com/us/me/city/grand-isle/tenday" },
    { id: "st-agatha",  name: "St. Agatha", state: "Maine", country: "USA",   lat: 47.2436, lon: -68.3153, source: "nws",
      wxcom: "https://weather.com/us/maine/city/st-agatha/tenday" },
    { id: "estcourt-station", name: "Estcourt Station", state: "Maine", country: "USA", lat: 47.4561, lon: -69.2275, source: "nws", dual: true, station: "ESCM1", iemNetwork: "ME_DCP", stationName: "Estcourt Station 4ESE MAWS (HADS network)", officialUrl: "https://www.weather.gov/wrh/timeseries?site=ESCM1&hours=72", officialLabel: "NWS ESCM1 Station History",
      eccc: "https://weather.gc.ca/en/location/index.html?coords=47.456,-69.228" },
    { id: "clayton-lake", name: "Clayton Lake", state: "Maine", country: "USA", lat: 46.6108, lon: -69.5222, source: "nws", dual: true, station: "K40B", iemNetwork: "ME_ASOS", iemStation: "40B", stationName: "Clayton Lake TG (NonFedAWOS)", officialUrl: "https://forecast.weather.gov/MapClick.php?lat=46.6208&lon=-69.5215", officialLabel: "NWS Clayton Lake forecast", historyUrl: "https://www.weather.gov/wrh/timeseries?site=K40B&hours=72", historyLabel: "NWS K40B Station History",
      eccc: "https://weather.gc.ca/en/location/index.html?coords=46.611,-69.522" },
    { id: "fort-kent", name: "Fort Kent", state: "Maine", country: "USA", lat: 47.2559, lon: -68.5905, source: "nws" },
    { id: "allagash", name: "Allagash", state: "Maine", country: "USA", lat: 47.0830, lon: -69.0427, source: "nws" },
    { id: "edmundston", name: "Edmundston", state: "New Brunswick", country: "Canada", lat: 47.3737, lon: -68.3251, source: "openmeteo",
      wxcom: "https://weather.com/ca/nb/city/edmundston/tenday",
      eccc: "https://weather.gc.ca/en/location/index.html?coords=47.364,-68.336" },
    { id: "riviere-verte", name: "Rivière-Verte", state: "New Brunswick", country: "Canada", lat: 47.2575, lon: -68.3375, source: "openmeteo",
      wxcom: "https://weather.com/ca/new-brunswick/city/edmundston/tenday",
      eccc: "https://www.weather.gc.ca/en/location/index.html?coords=47.32,-68.145",
      proxyNote: "weather.com serves Rivière-Verte from its Edmundston page." },
    { id: "baker-brook", name: "Baker Brook", state: "New Brunswick", country: "Canada", lat: 47.2936, lon: -68.5097, source: "openmeteo",
      wxcom: "https://weather.com/ca/new-brunswick/city/haut-madawaska/tenday",
      eccc: "https://weather.gc.ca/en/location/index.html?coords=47.302,-68.509" },
    { id: "sainte-anne", name: "Sainte-Anne-de-Madawaska", state: "New Brunswick", country: "Canada", lat: 47.2058, lon: -68.3078, source: "openmeteo",
      wxcom: "https://weather.com/ca/nb/city/vallee-des-rivieres/tenday",
      eccc: "https://weather.gc.ca/en/location/index.html?coords=47.249%2C-68.023&wbdisable=true" }
    ,{ id: "clair", name: "Clair", state: "New Brunswick", country: "Canada", lat: 47.2527, lon: -68.6034, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.253,-68.603" },
    { id: "grand-falls", name: "Grand Falls", state: "New Brunswick", country: "Canada", lat: 47.0476, lon: -67.7408, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.048,-67.741" },
    { id: "saint-leonard", name: "Saint-Léonard", state: "New Brunswick", country: "Canada", lat: 47.1652, lon: -67.9245, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.165,-67.924" },
    /* Québec towns (added Dec 16, 2026, Owen) — Pohénégamook office for the
       Québec side. Coordinates verified Dec 16, 2026 via Nominatim
       (OpenStreetMap), L'Islet/Témiscouata municipalities near Clayton Lake
       (same-name towns elsewhere in Québec/NB rejected). Québec is Eastern
       (America/Toronto), NOT Atlantic. */
    { id: "pohenegamook", name: "Pohénégamook", state: "Québec", country: "Canada", lat: 47.4552, lon: -69.2326, source: "openmeteo", office: "Pohénégamook", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.455,-69.233" },
    { id: "saint-adalbert", name: "Saint-Adalbert", state: "Québec", country: "Canada", lat: 46.8644, lon: -69.8985, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.864,-69.898" },
    { id: "saint-marcel", name: "Saint-Marcel", state: "Québec", country: "Canada", lat: 46.8980, lon: -70.0609, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.898,-70.061" },
    { id: "sainte-felicite", name: "Sainte-Félicité", state: "Québec", country: "Canada", lat: 46.9654, lon: -69.9495, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.965,-69.950" },
    { id: "saint-omer", name: "Saint-Omer", state: "Québec", country: "Canada", lat: 47.0598, lon: -69.7282, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.060,-69.728" },
    { id: "sainte-perpetue", name: "Sainte-Perpétue", state: "Québec", country: "Canada", lat: 47.0575, lon: -69.9273, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.057,-69.927" },
    { id: "saint-athanase", name: "Saint-Athanase", state: "Québec", country: "Canada", lat: 47.4387, lon: -69.4156, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=47.439,-69.416" },
    { id: "saint-pamphile", name: "Saint-Pamphile", state: "Québec", country: "Canada", lat: 46.9615, lon: -69.7804, source: "openmeteo", eccc: "https://weather.gc.ca/en/location/index.html?coords=46.962,-69.780" }
  ],
  LONG_LAKE: { lat: 47.194, lon: -68.25 },
  VALLEY_BOUNDS: [[46.35, -70.25], [47.60, -67.35]],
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
  ECCC_ALERTS_BBOX: "-70.2,46.4,-67.5,47.6", /* coverage: all 23 communities (8 Maine, 7 NB, 8 Québec) + Long Lake, Saint Agatha; expanded west Dec 16, 2026 for Québec towns (westernmost Saint-Marcel -70.061), existing coverage kept */
  NWS_ALERTS_ME: "https://api.weather.gov/alerts/active?area=ME",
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
    nextBroadcast: "Saturday, December 26, 2026, 8:30 PM ET",
    nextCoverage: "Sunday, December 27, 2026 – Saturday, January 2, 2027",
    lastBroadcast: "Saturday, December 19, 2026, 8:30 PM ET",
    lastCoverage: "Sunday, December 20 – Saturday, December 26, 2026",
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
  TERRITORY_WORDS: ["madawaska", "frenchville", "grand isle", "st. agatha", "st agatha",
    "aroostook", "northwest aroostook", "northeast aroostook", "fort kent", "allagash", "estcourt", "clayton lake"]
};
