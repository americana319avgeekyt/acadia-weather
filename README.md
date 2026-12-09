# Acadia Weather — GitHub Pages site

Official website for **Acadia Weather (AW)**, an independent regional weather
information and broadcasting organization serving the Upper Saint John Valley
along the Maine–New Brunswick border.

> Acadia Weather is **not** a government weather agency and does not replace
> official warnings from the National Weather Service or Environment and
> Climate Change Canada.

## Coverage (exact — do not expand)

- **Maine, USA:** Grand Isle, Madawaska, Frenchville, St. Agatha
- **New Brunswick, Canada:** Edmundston, Rivière-Verte, Baker Brook,
  Sainte-Anne-de-Madawaska
- **Features:** Saint John River (Fleuve Saint-Jean), Long Lake,
  Québec border region

Sainte-Anne-de-Madawaska is in New Brunswick; Madawaska is in Maine.

## History

Cyr Family Weather Forecast (CFWF) → Owen Weather Service (OWS) →
**Acadia Weather**. CFWF and OWS are historical identities only. The current
name is exactly **Acadia Weather** — never "Acadia Weather Service", "AWS",
or "Acadia Weather Network".

## Pages

| Page | What it does |
|---|---|
| `index.html` | Hero, live current conditions (8 towns), 7-day forecast selector, weekly outlook preview, coverage map |
| `forecast.html` | Full 7-day + hourly forecasts, location selector for all 8 towns |
| `weekly.html` | Weekly Outlook in the 10-section OWS format. Combined Dec 6–19, 2026 (14 days, two broadcast weeks: Week 1 issued Dec 4, broadcast Dec 5; Week 2 pulled Dec 9, broadcast Dec 12) + archive week Nov 29–Dec 5, 2026, clearly date-stamped. Data only — no broadcast script, no video. |
| `radar.html` | Acadia Weather Radar — ECCC GeoMet composite, valley-only view, working controls |
| `alerts.html` | Live NWS alerts filtered to the territory + official Canadian links |
| `river.html` | Live USGS Saint John River gauge + flood-alert status |
| `cameras.html` | 3 live external cameras (Madawaska, KFVE Frenchville, Sainte-Anne-de-Madawaska) + 1 planned Long Lake slot, no fake feeds |
| `about.html` | History, coverage, broadcast schedule, full data-source table |

## Data sources — connected vs. link-only

### Live / client-side (verified Dec 9, 2026)

| Source | Endpoint | Powers |
|---|---|---|
| National Weather Service | `https://api.weather.gov/points/{lat},{lon}`, `/gridpoints/CAR/{x},{y}/forecast`, `/forecast/hourly`, `/alerts/active?area=ME` | Maine current conditions (nearest station), 7-day + hourly forecasts, live alerts. No key; browsers send their own User-Agent. Verified live for Madawaska (Caribou office CAR, grid 57,195) and station KFVE. |
| ECCC GeoMet WMS | `https://geo.weather.gc.ca/geomet`, layer `RADAR_1KM_RRAI` | Radar overlay. Layer confirmed present in GetCapabilities Dec 9, 2026. Latest composite frame only. |
| Open-Meteo | `https://api.open-meteo.com/v1/forecast` | Current + 7-day + hourly for the 4 New Brunswick towns. Clearly labelled supplementary model data — never presented as ECCC/NWS. Verified live for Edmundston Dec 9, 2026. |
| USGS Instantaneous Values | `https://waterservices.usgs.gov/nwis/iv/?format=json&sites=01014000&parameterCd=00065,00060` | Saint John River gauge near Fort Kent (gage height + discharge). Verified live Dec 9, 2026 (7.99 ft, 15,500 ft³/s at 3:30 PM ET). |
| Leaflet 1.9.4 + OpenStreetMap | unpkg / tile.openstreetmap.org | Interactive maps. |

### Link-only (no CORS JSON feed usable from a static page — real outbound links)

| Source | Link | Notes |
|---|---|---|
| NWS Caribou Zone Forecast (ZFP), MEZ001/MEZ002 | `https://forecast.weather.gov/product.php?site=NWS&issuedby=CAR&product=ZFP&format=CI&version=1&glossary=0` | Verified HTTP 200 Dec 9, 2026. MEZ001 includes Madawaska + Frenchville; MEZ002 cross-check for Grand Isle. |
| NWS Caribou AFM, MEZ001 | `https://forecast.weather.gov/product.php?site=CHS&product=AFM&issuedby=CAR` | Area Forecast Matrix cross-check (Nov 29–Dec 5 week). |
| ECCC weather.gc.ca (4 NB towns) | Edmundston `?coords=47.364,-68.336`; Baker-Brook `?coords=47.302,-68.509`; Rivière-Verte `?coords=47.32,-68.145`; Sainte-Anne-de-Madawaska `?coords=47.249%2C-68.023&wbdisable=true` | Official Canadian text forecasts. |
| weather.com 10-day (8 towns) | Madawaska, Frenchville, Grand Isle, St. Agatha, Edmundston, Haut-Madawaska, Edmundston (Rivière-Verte), Vallée-des-Rivières — see `weekly.html` §10 | Used in the weekly reports. weather.com blocks automated checks (curl returns 404), so pages are linked, not scraped. |
| The Weather Network, Edmundston 7-day | `https://www.theweathernetwork.com/en/city/ca/new-brunswick/edmundston/7-days` | NB cross-check in the weekly reports. |
| WAGM / WeatherUSA / AccuWeather | `https://www.wagm.tv/weather/`, `https://www.weatherusa.com/`, `https://www.accuweather.com/` | Additional cross-checks named in the OWS reports; homepages linked (these sites block automated checks). |
| FAA WeatherCams, KFVE Frenchville | `https://weathercams.faa.gov/map/-68.84278,46.02883,-67.77162,47.25445/station/KFVE/details/camera/12219/loop` | Live camera 12219 at Northern Aroostook Regional Airport, Frenchville. Verified HTTP 200 Dec 9, 2026. |
| Four Seasons Trail, Madawaska Cam | `https://www.fourseasonstrail.org/web-cam-weather` | Madawaska webcam + weather, Four Seasons Trail Association. Verified HTTP 200 Dec 9, 2026. |
| Windy webcam, Sainte-Anne-de-Madawaska | `https://www.windy.com/-Webcams-Sainte-Anne-Parish/webcams/1793884636?48.351,-68.040,5` | Webcam 1793884636, Sainte-Anne Parish. Verified HTTP 200 Dec 9, 2026. |
| ECCC alerts (Canada) | `https://weather.gc.ca/` | No simple public JSON alerts feed for client-side use — link-only, stated on the alerts page. |
| USGS gauge page | `https://waterdata.usgs.gov/monitoring-location/01014000/` | ECCC hydrometric search: `https://wateroffice.ec.gc.ca/search/real_time_e.html` (verified 200). |

## Honest limitations

- **Radar animation:** not supported by the public GeoMet WMS layer used here
  (single latest frame only). No play/pause is offered and none is faked.
- **ECCC JSON forecasts/alerts:** no CORS-friendly public JSON feed for
  client-side use — ECCC content is linked, and NB live data is Open-Meteo,
  labelled as such.
- **Radar products:** only the verified GeoMet composite is shown. NWS
  RIDGE2 / NEXRAD KCBW products are linked, not embedded as live layers.
- **Cameras:** 3 live external cameras are linked (Madawaska, KFVE Frenchville, Sainte-Anne-de-Madawaska); they are hosted by their owners, not embedded here. Long Lake is still a planned slot only.
- **Long Lake:** no verified live gauge is connected; no level is shown.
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
/assets/images/favicon.svg
/.nojekyll
/.github/workflows/deploy.yml
/README.md
```

## Attribution

- Map tiles: © OpenStreetMap contributors
- Radar data: Environment and Climate Change Canada, Meteorological Service of Canada
- U.S. weather data: National Weather Service / NOAA
- River data: U.S. Geological Survey
- New Brunswick supplementary data: Open-Meteo
- Maps: Leaflet 1.9.4
