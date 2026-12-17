# Acadia Weather — GitHub Pages site

Official website for **Acadia Weather (AW)**, an independent regional weather
information and broadcasting organization serving the Upper Saint John Valley
along the Maine–New Brunswick border.

> Acadia Weather is **not** a government weather agency and does not replace
> official warnings from the National Weather Service or Environment and
> Climate Change Canada.

## Official logo

`assets/images/acadia-weather-logo.jpg` (1170×780) is the official Acadia
Weather logo — oval badge with sun, clouds, rain, snowflake and lightning,
pine trees, mountains and the Saint John River, "ACADIA WEATHER / UPPER
SAINT JOHN VALLEY / MAINE • NEW BRUNSWICK", with the US flag and the
Canadian maple leaf. It is used in the site header on every page (in a
white rounded badge, cropped to its centre text band so it sits cleanly on
the navy header), large in the homepage hero, and on the About page. The
small inline-SVG "AW" mark remains only as a fallback if the image fails
to load. The logo is a local file — it is not hotlinked from anywhere.

## Coverage (exact — 23 communities, expanded Dec 16, 2026)

- **Maine, USA (8):** Madawaska, Frenchville, Grand Isle, St. Agatha,
  Estcourt Station, Clayton Lake (Maine communities surrounded by Canada —
  covered with BOTH NWS and ECCC at the same time; pinned stations
  ESCM1/K40B), Fort Kent, Allagash
- **New Brunswick, Canada (7):** Edmundston, Rivière-Verte, Baker Brook,
  Sainte-Anne-de-Madawaska, Clair, Grand Falls, Saint-Léonard (AST,
  America/Moncton)
- **Québec, Canada (8, added Dec 16, 2026):** Pohénégamook, Saint-Adalbert,
  Saint-Marcel, Sainte-Félicité, Saint-Omer, Sainte-Perpétue,
  Saint-Athanase, Saint-Pamphile (ET, America/Toronto; ECCC linked,
  Open-Meteo supplementary, one batched Canadian request)
- **Offices:** Madawaska main office; Clayton Lake remote office
  (Estcourt Station/Clayton Lake); Grand Falls remote office (New Brunswick
  side); Pohénégamook remote office (Québec side) — all side offices are
  remote offices. Edmundston is a covered town, not an office.
- **Features:** Saint John River (Fleuve Saint-Jean), Long Lake,
  Saint Agatha, Québec border region

Sainte-Anne-de-Madawaska is in New Brunswick; Madawaska is in Maine.

## History

Cyr Family Weather Forecast (CFWF) → Owen Weather Service (OWS) →
**Acadia Weather**.

**Official merger, effective December 12, 2026:** Baby Delta Weather
Service (BDWS) joins CFWF, and CFWF subsequently merges into Acadia
Weather. Acadia Weather is the unified regional weather organization,
inheriting CFWF's forecasting traditions, writing style, and source
register, while incorporating BDWS's operations and identity. BDWS's
historical identity and weather-project material are preserved in the
organizational family; its former independent identity is not to be
confused with the main Acadia Weather regional forecasting operation.
Full text: `ACADIA-WEATHER-MERGER-AND-STYLE.md` in this repo.

CFWF, BDWS, and OWS are historical identities only. The current
name is exactly **Acadia Weather** — never "Acadia Weather Service", "AWS",
or "Acadia Weather Network". Tagline: "CFWF's legacy. BDWS's integration.
Acadia Weather's future."

## Forecasting style & source register (Dec 12, 2026)

Acadia Weather MUST preserve the original CFWF writing style:
professional and meteorological; detailed but understandable; organized
into clearly labeled forecast periods; complete descriptive paragraphs
supplemented with specific meteorological bullet points; temperatures in
both °F and °C. Avoid overly casual language, unnecessary emojis, and
excessively shortened forecasts. Standard forecast format, standards
(time zones EDT/EST Maine, ADT/AST New Brunswick; wind gusts; precipitation
timing/type; hazards; forecast vs. observed; never issue an official
government warning for NWS/ECCC; flag uncertainty/disagreement; correct
geographic forecast per community) and the worked example are in
`ACADIA-WEATHER-MERGER-AND-STYLE.md`.

Official source register — Maine, USA: 1. National Weather Service (NWS)
– Caribou, 2. WeatherUSA, 3. WAGM, 4. The Weather Channel. New Brunswick,
Canada: 1. Environment and Climate Change Canada (ECCC), 2. AccuWeather,
3. The Weather Channel. Government agencies (NWS, ECCC) are the primary
authorities for official watches, warnings, and advisories; commercial
services and local media supplement. Never invent observations, forecasts,
warnings, or source information. Note: the Weather Channel Morning Brief
email set to East Side, RI is still never a source for local numbers.

## Pages

| Page | What it does |
|---|---|
| `daily.html` | **Acadia Weather Outlook** — the daily bulletin in CFWF style, issued by Forecaster Jarvis, generated and published every evening at 8:00 PM ET for the next day; bulletin HTML lives between `DAILY-BULLETIN-START/END` markers, homepage summary panel between `DAILY-PANEL-START/END` markers in `index.html` |
| `index.html` | Lead story, live alert banner, 8-town temperature strip, big current block with Details table, Hourly / 3-Day / 7-Day / Weekend tabs, hourly table, Astronomy, panels grid, weekly preview, coverage map |
| `forecast.html` | Town strip + big current block + the same tabs, full 7-day + hourly (with dew point), Astronomy |
| `weekly.html` | Weekly Outlook: the current week is GENERATED LIVE from the NWS + Open-Meteo 7-day feeds on every page load (10 sections), with a dated Dec 10, 2026 fresh-check correction note. Below it, the combined Dec 6–19, 2026 archive (14 days: Week 1 issued Dec 4, broadcast Dec 5; Week 2 pulled Dec 9, broadcast Dec 12) + archive week Nov 29–Dec 5, 2026, clearly date-stamped. Data only — no broadcast script, no video. |
| `radar.html` | Acadia Weather Radar — animated RainViewer primary (play/pause, frame scrubber, speed, frame timestamps) + ECCC GeoMet composite as second source, valley-only view |
| `alerts.html` | Live NWS alerts (area + zone + per-town point queries, de-duplicated, each labelled with its query) + live ECCC weather-alerts for the NB towns |
| `river.html` | Live USGS Saint John River gauge + flood-alert status |
| `cameras.html` | 3 live external cameras (Madawaska, KFVE Frenchville, Sainte-Anne-de-Madawaska) + 1 planned Long Lake, Saint Agatha slot, no fake feeds |
| `about.html` | History, official logo, coverage, broadcast schedule, full data-source table |

## Data sources — connected vs. link-only

### Live / client-side (verified Dec 9, 2026; re-verified Dec 10, 2026 — see “Always-accurate” below)

| Source | Endpoint | Powers |
|---|---|---|
| National Weather Service | `https://api.weather.gov/points/{lat},{lon}`, `/gridpoints/CAR/{x},{y}/forecast`, `/forecast/hourly`, `/alerts/active?area=ME`, `/alerts/active?zone=MEZ001`, `/alerts/active?zone=MEZ002`, `/alerts/active?point={lat},{lon}` | Maine current conditions (nearest station, incl. dew point + pressure), 7-day + hourly forecasts, live alerts. No key; browsers send their own User-Agent. The `limit` param is NOT recognised by the alerts API (returns 400) and is never used. Verified live for Madawaska (Caribou office CAR, grid 57,195) and station KFVE. |
| ECCC weather-alerts API | `https://api.weather.gc.ca/collections/weather-alerts/items?f=json&bbox=-69.5,46.8,-67.5,47.6&limit=20` | **Live Canadian alerts** for the valley (Edmundston, Rivière-Verte, Baker Brook, Sainte-Anne-de-Madawaska). No key, CORS `*`. Verified live Dec 9, 2026: 0 alerts in the valley bbox, 59 active Canada-wide. Re-verified Dec 10, 2026: 0 in the valley, 0 for NWS ME / MEZ001 / MEZ002. This replaces the old "no usable ECCC feed" note — the feed exists and is used. |
| RainViewer | `https://api.rainviewer.com/public/weather-maps.json`, tiles `{host}{path}/256/{z}/{x}/{y}/2/1_1.png` | **Animated radar** — 13 past frames, 10 min apart (~2 h). Free, no key, CORS `*`. Verified live Dec 9, 2026; re-verified Dec 10, 2026 (13 past frames, latest ~10 min old). Attribution "Weather data by RainViewer" is required and shown on the radar page. |
| ECCC GeoMet WMS | `https://geo.weather.gc.ca/geomet`, layer `RADAR_1KM_RRAI` | Radar overlay, second source. Layer confirmed present in GetCapabilities Dec 9, 2026 (GET returned 200; a HEAD request returned 500, so HEAD is not used as a health check). Latest composite frame only — animation comes from RainViewer. |
| Open-Meteo | `https://api.open-meteo.com/v1/forecast` | Current + 7-day + hourly for the 4 New Brunswick towns, plus sunrise/sunset/daylight_duration for all 8 towns, and rain/snow totals + peak gusts for ALL 8 towns (the NWS hourly feed publishes no precipitation amounts — checked Dec 10, 2026: 156 hourly periods, 0 with an amount). Clearly labelled supplementary model data — never presented as ECCC/NWS. Verified live for Edmundston Dec 9, 2026; re-verified Dec 10, 2026 (Edmundston current 33.2°F, 17:00 AST, timezone America/Moncton). Open-Meteo publishes no moonrise/moonset, so no moon times are shown anywhere. |
| USGS Instantaneous Values | `https://waterservices.usgs.gov/nwis/iv/?format=json&sites=01014000&parameterCd=00065,00060` | Saint John River gauge near Fort Kent (gage height + discharge). Verified live Dec 9, 2026 (7.99 ft, 15,500 ft³/s at 3:30 PM ET); re-verified Dec 10, 2026 (7.23 ft, 12,300 ft³/s at 3:30 PM ET — falling). |
| Leaflet 1.9.4 + OpenStreetMap | unpkg / tile.openstreetmap.org | Interactive maps. |

### Link-only (no CORS JSON feed usable from a static page — real outbound links)

| Source | Link | Notes |
|---|---|---|
| NWS Caribou Zone Forecast (ZFP), MEZ001/MEZ002 | `https://forecast.weather.gov/product.php?site=NWS&issuedby=CAR&product=ZFP&format=CI&version=1&glossary=0` | Verified HTTP 200 Dec 9, 2026. Correction Dec 10, 2026: ALL four Maine towns are in MEZ001 (verified via the NWS points response for each town); MEZ002 is not a valley zone. Gridpoints: Madawaska CAR 57,195; Frenchville 56,191; Grand Isle 63,194; St. Agatha 58,190. |
| NWS Caribou AFM, MEZ001 | `https://forecast.weather.gov/product.php?site=CHS&product=AFM&issuedby=CAR` | Area Forecast Matrix cross-check (Nov 29–Dec 5 week). |
| ECCC weather.gc.ca (4 NB towns) | Edmundston `?coords=47.364,-68.336`; Baker-Brook `?coords=47.302,-68.509`; Rivière-Verte `?coords=47.32,-68.145`; Sainte-Anne-de-Madawaska `?coords=47.249%2C-68.023&wbdisable=true` | Official Canadian text forecasts. |
| weather.com 10-day (8 towns) | Madawaska, Frenchville, Grand Isle, St. Agatha, Edmundston, Haut-Madawaska, Edmundston (Rivière-Verte), Vallée-des-Rivières — see `weekly.html` §10 | Used in the weekly reports. weather.com blocks automated checks (curl returns 404), so pages are linked, not scraped. |
| The Weather Network, Edmundston 7-day | `https://www.theweathernetwork.com/en/city/ca/new-brunswick/edmundston/7-days` | NB cross-check in the weekly reports. |
| WAGM / WeatherUSA / AccuWeather | `https://www.wagm.tv/weather/`, `https://www.weatherusa.com/`, `https://www.accuweather.com/` | Additional cross-checks named in the OWS reports; homepages linked (these sites block automated checks). |
| FAA WeatherCams, KFVE Frenchville | `https://weathercams.faa.gov/map/-68.84278,46.02883,-67.77162,47.25445/station/KFVE/details/camera/12219/loop` | Live camera 12219 at Northern Aroostook Regional Airport, Frenchville. Verified HTTP 200 Dec 9, 2026; re-verified Dec 10, 2026. |
| Four Seasons Trail, Madawaska Cam | `https://www.fourseasonstrail.org/web-cam-weather` | Madawaska webcam + weather, Four Seasons Trail Association. Verified HTTP 200 Dec 9, 2026; re-verified Dec 10, 2026. |
| Windy webcam, Sainte-Anne-de-Madawaska | `https://www.windy.com/-Webcams-Sainte-Anne-Parish/webcams/1793884636?48.351,-68.040,5` | Webcam 1793884636, Sainte-Anne Parish. Verified HTTP 200 Dec 9, 2026; re-verified Dec 10, 2026. |
| ECCC alerts (Canada) | `https://weather.gc.ca/` | Official ECCC alert pages — linked as well as fetched live via the weather-alerts API above. |
| USGS gauge page | `https://waterdata.usgs.gov/monitoring-location/01014000/` | ECCC hydrometric search: `https://wateroffice.ec.gc.ca/search/real_time_e.html` (verified 200). |

## Always-accurate (Dec 10, 2026)

Nothing that changes with the weather is hardcoded in HTML. Every live value comes from its API at page load and is re-fetched while the page is open: current conditions and alerts every 10 minutes, hourly/daily forecasts every 30 minutes, radar manifest every 10 minutes. Each live panel shows its source, observation/issue time, and age; data older than its normal refresh (observation >1 h, forecast issue >6 h, radar frame >30 min) is labelled STALE. A failed re-check keeps the last good value and marks it stale with a “could not refresh” note — never silently fresh, never invented. The homepage lead story and the Weekly Outlook “current week” are generated from the live 7-day feeds on load; the Dec 6–19 / Nov 29–Dec 5 material is a dated archive.

Fixes in this rebuild (verified Dec 10, 2026, ~4:00 PM ET):
- **Timezone bug:** New Brunswick used `America/Toronto` (Eastern) — NB times were shown 1 hour behind AST. Now `America/Moncton` everywhere (weather.js, radar frame times, ECCC alert times, Open-Meteo requests).
- **Fresh-check correction:** Dec 10 NWS + Open-Meteo disagree with the Dec 6–19 archive on Dec 11 (no snow, not 0.5–0.6 in), Dec 15 (52–56°F, not 48–50°F) and Dec 16 (no snow, not 1.3–1.8 in). Noted on the homepage and Weekly Outlook page; the archive was not rewritten.
- **Stations:** nearest NWS station for all four Maine towns is KFVE (Frenchville airport) — St. Agatha 2.9 mi, Frenchville 3.6 mi, Madawaska 4.9 mi, Grand Isle 7.7 mi. Each Maine town has its own NWS gridpoint, so live forecasts differ; the St. Agatha = Madawaska proxy applies only to the weather.com archive.
- **Precipitation amounts:** NWS hourly publishes none, so rain/snow totals and peak gusts are Open-Meteo model estimates for all 8 towns, labelled as such. Open-Meteo showed 60 mph gusts for Tue Dec 15 vs NWS sustained 9–17 mph — both shown, disagreement flagged.
- **New features:** precipitation/snow/wind table per town (Forecasts page), per-town sunrise/sunset/day-length table, 0–12/12–24/24–36 h panels with real time ranges, per-town Sources & Accuracy table and “How accuracy works” note (homepage + About), live-generated lead story and weekly preview, dynamic next-broadcast date (next Saturday, computed, not hardcoded).

## Honest limitations

- **Radar animation:** provided by RainViewer (13 frames, 10 min apart).
  The public GeoMet WMS layer itself serves a single latest frame only
  and is kept as the second source / fallback — if RainViewer fails, the
  page says so and shows GeoMet, and no animation is faked.
- **ECCC JSON forecasts:** no CORS-friendly public JSON forecast feed for
  client-side use — ECCC text forecasts are linked, and NB live data is
  Open-Meteo, labelled as such. **ECCC alerts, however, are live** via
  the weather-alerts API (see above).
- **Radar products:** only the verified RainViewer and GeoMet composites
  are shown. NWS RIDGE2 / NEXRAD KCBW products are linked, not embedded
  as live layers (no working KCBW tile URL was verified for a static page).
- **Cameras:** 3 live external cameras are linked (Madawaska, KFVE Frenchville, Sainte-Anne-de-Madawaska); they are hosted by their owners, not embedded here. Long Lake, Saint Agatha is still a planned slot only.
- **Long Lake, Saint Agatha:** no public dock/dam gauge exists. Level is NASA SWOT satellite altimetry (pass every 10–21 days, ~±0.5 ft) via https://lakeglance.com/lake/long-lake-aroostook-me/water — River page shows a dated snapshot between `LONG-LAKE-LEVEL-START/END` markers (579.87 ft EGM2008, pass Nov 12, 2026, checked Dec 12, 2026). NEVER use lakebrief.com/lake/long-lake-me — that is Long Lake in Cumberland County (Naples/Bridgton, ~264 ft, 44.03°N), a different lake; Saint Agatha's Long Lake is ~581 ft at 47.2°N.
- **Weekly Outlook pages are archived snapshots** (Dec 6–19 and Nov 29–Dec 5,
  2026), date-stamped as such. Dec 6–9 have already happened; the Dec 6–19
  pack is the forecast as pulled Dec 4 and Dec 9, not a live recheck. Live
  conditions/forecasts live only in the API-driven widgets on the homepage
  and Forecasts page.
- **No forecast or observation on this site is invented.** If a feed fails,
  the page shows an error state with a link to the official source.

## Broadcast schedule

Weekly broadcasts: **Saturdays at 8:30 PM ET**, covering Sunday–Saturday.
Maine times are ET; New Brunswick times are AST (1 hour ahead).
Next broadcast: **Saturday, December 12, 2026, 8:30 PM ET** — coverage
Sunday, December 13 – Saturday, December 19, 2026. The schedule lives in
`assets/js/config.js` (`AW.BROADCAST`) and is configurable, not a permanent
promise. Scripts are written from the data by ChatGPT (standing OWS role
split); this site publishes data only.

## Deploy with GitHub Pages

1. Create a GitHub repository (e.g. `acadia-weather`).
2. Upload the contents of this folder to the repository root. Keep
   `.github/workflows/deploy.yml` and `.nojekyll` in place.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment → Source**, select **GitHub Actions**.
5. Push to the `main` branch. The included workflow deploys automatically.
6. Your site will appear at
   `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

All paths are relative, so the site works at a project-pages subpath.
Static only — no backend, no keys, no credentials.

## Local check

```bash
python3 -m http.server 8000
# then open http://localhost:8000/ and each page
```

## File structure

```
/index.html /forecast.html /weekly.html /radar.html /alerts.html
/river.html /cameras.html /about.html
/assets/css/styles.css
/assets/js/config.js /assets/js/common.js /assets/js/weather.js
/assets/js/radar.js /assets/js/alerts.js /assets/js/river.js
/assets/js/weekly.js
/assets/images/favicon.svg /assets/images/acadia-weather-logo.jpg
/.nojekyll
/.github/workflows/deploy.yml
/README.md
```

## Design

Layout inspiration (style only — no branding, names, or images copied):
WAGM Presque Isle (lead story, big current block, Hourly / 3-Day / 7-Day /
Weekend tabs, hourly table, panels grid) and WeatherUSA (town temperature
strip, Details table, Astronomy). Acadia Weather keeps its own name, logo,
and navy/cyan palette, and the exact 8-town Upper Saint John Valley
coverage. No "First Alert Weather" name, no WAGM/WeatherUSA logos or
meteorologist names are used.

## Attribution

- Map tiles: © OpenStreetMap contributors
- Radar data: Environment and Climate Change Canada, Meteorological Service of Canada; animated radar by RainViewer
- U.S. weather data: National Weather Service / NOAA
- Canadian alerts: Environment and Climate Change Canada (api.weather.gc.ca)
- River data: U.S. Geological Survey
- New Brunswick supplementary data: Open-Meteo
- Maps: Leaflet 1.9.4
