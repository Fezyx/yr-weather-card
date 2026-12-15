# YR Weather Card – Home Assistant Integration

A Home Assistant custom integration for weather data from [yr.no](https://yr.no/) (MET Norway).
Provides a Lovelace custom card with current weather and a 5‑day forecast that expands to a 7‑day forecast with hourly details.
The card is highly customizable in dimensions, colors, functions, language, and other visual properties.

---

## Installation

### 1. Install the integration

Copy the `custom_components/yr_weather` folder into your Home Assistant configuration directory:

```bash
cp -r custom_components/yr_weather /path/to/homeassistant/config/
```

### 2. Restart Home Assistant

After copying the files, restart Home Assistant to load the new integration.

### 3. Add the integration

**Settings → Devices & Services → Add Integration → YR Weather**

### 4. Add the Lovelace card

**Edit mode → Add card → Custom: YR Weather Card**

---

## Configuration

### Integration configuration (UI)

After installation, the integration appears under **Settings → Devices & Services → Add Integration → YR Weather**.

The following parameters can be configured:

| Setting | Description | Default |
|---------|-------------|---------|
| **Name** | Display name for the entity | `Yr.no Weather` |
| **Location (click the map)** | Map picker – click to choose the coordinates; no manual typing | Auto from host settings |
| **Language** | Forecast language (`cs`, `en`, `de`) | `cs` |

> Coordinates are stored as `latitude` / `longitude` (same format as before),
> so legacy YAML imports and existing entries keep working.

> **No API key is required.** yr.no allows free access without a key — the only requirement is a descriptive `User-Agent` header (`yr-weather-card/1.0 (https://github.com/fezyx/yr-weather-card)`). The integration sets this header automatically.

Internal behavior (normally no need to change these; adjustable via YAML import if desired):

| Parameter | Description | Default |
|-----------|-------------|---------|
| `update_interval` | How often to fetch data from the MET Norway API | `300` seconds (5 min) |
| `hourly_hours` | Number of hourly forecast entries to prepare | `8` |
| `forecast_days_expanded` | Number of days in the expanded daily forecast | `7` |

The same location (regardless of name) forms a single `unique_id`, so duplicate entries are not possible.

### Lovelace card configuration

All card settings are optional — without any configuration the card works with default values and the `weather.yr_no` entity.

#### Data / functions

| Option | Description | Default |
|--------|-------------|---------|
| `entity` | Weather entity ID (`weather.*`) | `weather.yr_no` |
| `show_current` | Show current weather | `true` |
| `show_forecast_days` | Number of days in compact view (1–7) | `5` |
| `show_details_row` | Show details row (wind, precipitation, sunrise/sunset) | `true` |
| `show_wind` | Show wind speed | `true` |
| `show_precipitation` | Show precipitation | `true` |
| `show_sunrise_sunset` | Show sunrise/sunset (if available) | `true` |
| `show_feels_like` | Show "feels like" temperature (if available) | `true` |
| `show_minmax` | Show today's min/max | `true` |
| `show_humidity` | Show humidity in expanded view | `true` |
| `show_pressure` | Show pressure in expanded view | `true` |
| `hourly_hours` | Number of hours in hourly breakdown | `8` |
| `forecast_days_expanded` | Number of days in expanded table | `7` |

#### Interactivity

| Option | Description | Default |
|--------|-------------|---------|
| `expand_on_click` | Expand card on click | `true` |
| `expanded_mode` | How expansion works: `inline` \| `dialog` \| `navigate` | `inline` |
| `navigate_path` | Path when in `navigate` mode | `/weather` |

- `inline` — card expands below its original position
- `navigate` — click navigates to the given URL in HA

#### Units and format

| Option | Description | Default |
|--------|-------------|---------|
| `language` | Card language: `cs` \| `en` \| `de` | `cs` |
| `temperature_unit` | Temperature unit | `°C` |
| `wind_unit` | Wind speed unit | `km/h` |
| `pressure_unit` | Pressure unit | `hPa` |
| `precipitation_unit` | Precipitation unit | `mm` |
| `decimals` | Number of decimal places for temperatures | `0` |
| `title` | Card title text | *(empty)* |

#### Appearance

| Option | Description | Default |
|--------|-------------|---------|
| `background_color` | Main card background | `#121b28` |
| `card_background` | Inner card area (hourly items, sections) | `#16202e` |
| `inner_card_background` | Forecast mini-cards and sections background | `#1a2637` |
| `border_color` | Card border color | `#25344a` |
| `accent_color` | Highlight color (buttons, icons, links) | `#5b9cf5` |
| `sun_color` | Sun icon color | `#fd9801` |
| `temp_high_color` | High temperature color | `#fd9801` |
| `temp_low_color` | Low temperature color | `#5b9cf5` |
| `text_color` | Primary text color | `#ffffff` |
| `text_muted` | Secondary text color | `#7d8aa0` |
| `border_radius` | Corner rounding (px) | `16` |
| `icon_size_current` | Size of current weather icon (px) | `84` |
| `font_size_temp` | Size of main temperature text (px) | `64` |
| `padding` | Internal card padding (px) | `20` |
| `compact` | Simplified layout | `false` |

---

## Card Features

### Compact view (default)

- Current weather: temperature, condition icon, "feels like" temperature, today's min/max
- 5‑day forecast mini cards with day name, high/low, condition
- Collapsible details row: wind, precipitation, sunrise/sunset, humidity, pressure

### Expanded view (on click)

- **7‑day forecast table**: day, date, condition, min/max temp, precipitation, wind
- **Hourly forecast** for today: N hourly entries with time, temperature, precipitation probability
- **Details panel**: temperature high/low, wind gusts, precipitation, pressure, sunrise/sunset, humidity
- Click the back button or click again to collapse

### Customization highlights

- **Colors**: Full control over background, borders, accents, text, and icon colors
- **Sizes**: Adjustable padding, font sizes, icon sizes, border radius
- **Units**: Independent configuration of temperature, wind, pressure, and precipitation units
- **Language**: Full i18n support with Czech, English, German, and extensible structure
- **Expand modes**: `inline` (expands below card), `dialog` (modal-like), `navigate` (URL navigation)
- **Responsive**: Layout adapts from compact mobile view to full desktop width

---

## Entity attributes

The Weather entity (`weather.yr_no`) exposes the standard Home Assistant Weather platform attributes plus the following additional attributes for use by the card:

| Attribute | Value |
|-----------|-------|
| `temperature` | Current temperature (°C) |
| `condition` | HA condition format (`sunny`, `rainy`, `snowy`…) |
| `symbol_code` | Original yr.no symbol code (e.g. `partlycloudy_day`) |
| `humidity` | Humidity (%) |
| `pressure` | Pressure (hPa) |
| `wind_speed` | Wind speed (m/s — raw MET data) |
| `wind_speed_kmh` | Wind speed (km/h) |
| `wind_bearing` | Wind direction (°) |
| `precipitation` | Precipitation amount for the block (mm) |
| `visibility` | Visibility (m) |
| `cloudiness` | Cloudiness (%) |
| `hourly` | Hourly forecast array (same as `hourly_forecast`) |
| `hourly_forecast` | Hourly forecast array |
| `forecast` | Daily forecast array (same as forecast entity) |
| `location_name` | Name of the location |

Daily forecast is also available via standard Home Assistant Weather services
(`weather.get_forecasts` with `type: daily` or `type: hourly`) — the card works with other weather entities that provide `forecast` or `hourly` attributes.

---

## File structure

```
custom_components/yr_weather/
├── __init__.py       # Integration entry point, coordinator, entity setup
├── coordinator.py    # DataUpdateCoordinator — fetching and parsing MET API
├── weather.py        # WeatherEntity — HA weather platform entity
├── config_flow.py    # Configuration flow (Python-based UI form)
├── const.py          # Constants: domain, API URL, config keys, User-Agent
├── manifest.json     # Integration manifest
└── docs/
    └── README.md     # This documentation

www/
└── yr-weather-card.js  # Lovelace custom card (HTML/CSS/JS)
```

---

## Data source and API

- **API**: [MET Norway Locationforecast 2.0](https://api.met.no/weatherapi/locationforecast/2.0/documentation)
  (`.../complete`), endpoint with `lat` + `lon` parameters
- **Free without key** — only requirement is an identifiable `User-Agent`
  header (`yr-weather-card/1.0 (https://github.com/fezyx/yr-weather-card)`); MET blocks non-identifiable clients
- **Update interval**: default 300 seconds (5 min), fully compliant with MET conditions
- **API failures** are reported as `UpdateFailed` and the entity holds the last valid data

Data processing:

1. First timeseries item → current weather
2. Grouped by local date → daily forecast (max/min, total precipitation, average wind converted to km/h, symbol from noon value)
3. First N items → hourly forecast
4. Precipitation summed per block (1h / 6h / 12h) — no double counting when summing each entry once

yr.no `symbol_code` → HA `condition` mapping is in `coordinator.py`
(`_SYMBOL_MAP` + derivation of `_day` / `_night` / `_polartwilight` variants).

---

## Adding a new language

In `www/yr-weather-card.js` extend the `I18N` object with the new language code:

```javascript
const I18N = {
  cs: { ... },
  en: { ... },
  de: { ... },
  fr: {
    feelsLike: "Ressenti",
    todayMinMax: "aujourd'hui",
    wind: "Vent",
    precipitation: "Précipitations",
    // ... other labels (see existing languages for full structure)
    conditions: { sunny: "Ensoleillé", /* ... */ },
  },
};
```

Then set `language: fr` in the card configuration.

---

## Troubleshooting

**Card shows "No weather data"**
- Verify the `entity` in the card configuration matches an existing Weather entity
  (Developer Tools → States)
- Ensure the entity is configured with a YR.no source
- Check Home Assistant logs for API errors

**Card does not appear after installation**
- Restart Home Assistant and clear the browser cache (Ctrl+Shift+R)
- In the browser console (F12), there should be the log `YR-WEATHER-CARD 1.0.0`

**API errors in HA logs**
- MET requires an identifiable User-Agent with a contact URL (`USER_AGENT` in `const.py`); it must not start with `HomeAssistant/...` (MET rejects that with 403)
- Check access to `api.met.no` from your network (firewall, DNS)

**Expansion not working**
- `expand_on_click` must be `true`
- In `navigate` mode, `navigate_path` must point to a valid URL in your HA setup
- Check the browser console for JavaScript errors

---

## License

MIT License. Data provided by [yr.no](https://yr.no/) / MET Norway
(conditions: [met.no](https://www.met.no/en/free-of-charge-terms-for-use-of-data-from-met-norways-web-services)).
