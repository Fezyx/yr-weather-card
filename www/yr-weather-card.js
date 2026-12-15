/**
 * YR Weather Card – Home Assistant Lovelace custom card
 *
 * Aktuální počasí z yr.no (MET.no) s interaktivní rozšířenou předpovědí.
 * Kliknutím na kartu se rozbalí 7denní předpověď s hodinovým rozpisem.
 * Velmi nastavitelné: rozměry, barvy, jednotky, funkce, jazyk.
 *
 * @author Claude Code
 * @version 1.0.0
 */

const VERSION = "1.0.0";

const ICONS = {
  sunny: `<svg viewBox="0 0 24 24" fill="none" stroke="#fd9801" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  partlycloudy: `<svg viewBox="0 0 24 24" fill="none" stroke="#5b9cf5" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3"/><path d="M9 2v1.5M3.5 8H5M4.8 3.8l1 1M13.2 3.8l-1 1"/><path d="M7 21a3 3 0 0 1-3-3 4.5 4.5 0 0 1 2.2-4.2A5.5 5.5 0 0 1 12 12.5a4 4 0 0 1 3.5 6.5A3 3 0 0 1 14.5 21H7z"/></svg>`,
  cloudy: `<svg viewBox="0 0 24 24" fill="none" stroke="#5b9cf5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19a4.5 4.5 0 0 0 0-9 6.5 6.5 0 0 0-12.55 1.5A3.5 3.5 0 0 0 7 19h10.5z"/></svg>`,
  rain: `<svg viewBox="0 0 24 24" fill="none" stroke="#5b9cf5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 15a4.5 4.5 0 0 0 0-9 6.5 6.5 0 0 0-12.55 1.5A3.5 3.5 0 0 0 7 15h10.5z"/><path d="M8 18l-1 2.5M12.5 18l-1 2.5M17 18l-1 2.5"/></svg>`,
  snow: `<svg viewBox="0 0 24 24" fill="none" stroke="#5b9cf5" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v20M4 6l16 12M20 6L4 18M12 2l-2 3M12 2l2 3M12 22l-2-3M12 22l2-3"/><path d="M4 6l1 3.5M4 6l3.5 1M20 18l-3.5-1M20 18l-1-3.5M20 6l-3.5 1M20 6l-1 3.5M4 18l3.5-1M4 18l1-3.5"/></svg>`,
  sleet: `<svg viewBox="0 0 24 24" fill="none" stroke="#5b9cf5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 15a4.5 4.5 0 0 0 0-9 6.5 6.5 0 0 0-12.55 1.5A3.5 3.5 0 0 0 7 15h10.5z"/><path d="M8 19v.01M12 19v.01M16 19v.01M10 22v.01M14 22v.01"/></svg>`,
  showers: `<svg viewBox="0 0 24 24" fill="none" stroke="#5b9cf5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 15a4.5 4.5 0 0 0 0-9 6.5 6.5 0 0 0-12.55 1.5A3.5 3.5 0 0 0 7 15h10.5z"/><path d="M8 18l-1 2.5M12.5 18l-1 2.5M17 18l-1 2.5"/></svg>`,
  fog: `<svg viewBox="0 0 24 24" fill="none" stroke="#5b9cf5" stroke-width="1.8" stroke-linecap="round"><path d="M6 15h12M4 19h16M8 11h8"/></svg>`,
  night: `<svg viewBox="0 0 24 24" fill="none" stroke="#fd9801" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
};

const CONDITION_MAP = {
  "sunny": "sunny",
  "clear-night": "night",
  "partlycloudy": "partlycloudy",
  "cloudy": "cloudy",
  "overcast": "cloudy",
  "rain": "rain",
  "lightning-rainy": "rain",
  "pouring": "rain",
  "showers": "showers",
  "snowy": "snow",
  "snowy-rainy": "sleet",
  "fog": "fog",
  "windy": "partlycloudy",
};

const I18N = {
  cs: {
    feelsLike: "Pocitově", todayMinMax: "dnes",
    wind: "Vítr", precipitation: "Srážky", sunrise: "Východ", sunset: "Západ",
    forecastWeek: "Předpověď na týden ›", weather7days: "Předpověď na 7 dní",
    hourlyToday: "Dnes po hodinách", details: "Podrobnosti",
    day: "Den", date: "Datum", forecast: "Předpověď", min: "Min", max: "Max",
    precipShort: "Srážky", windShort: "Vítr",
    highToday: "Nejvyšší dnes", lowToday: "Nejnižší dnes",
    gusts: "Nárazy větru", precipToday: "Srážky dnes", pressure: "Tlak",
    sunriseFull: "Východ slunce", sunsetFull: "Západ slunce", humidityOut: "Vlhkost venku",
    loading: "Načítám počasí…", noData: "Žádná data počasí",
    conditions: { sunny: "Jasno", "clear-night": "Jasno", partlycloudy: "Polojasno", cloudy: "Zataženo", overcast: "Zataženo", rain: "Déšť", "rainy": "Déšť", showers: "Přeháňky", "lightning-rainy": "Bouřky", pouring: "Silný déšť", snowy: "Sníh", "snowy-rainy": "Déšť se sněhem", fog: "Mlha", windy: "Větrno", exceptional: "Mimořádné počasí" },
  },
  en: {
    feelsLike: "Feels like", todayMinMax: "today",
    wind: "Wind", precipitation: "Precipitation", sunrise: "Sunrise", sunset: "Sunset",
    forecastWeek: "7-day forecast ›", weather7days: "7-day forecast",
    hourlyToday: "Hourly today", details: "Details",
    day: "Day", date: "Date", forecast: "Forecast", min: "Min", max: "Max",
    precipShort: "Precipitation", windShort: "Wind",
    highToday: "High today", lowToday: "Low today",
    gusts: "Wind gusts", precipToday: "Precipitation today", pressure: "Pressure",
    sunriseFull: "Sunrise", sunsetFull: "Sunset", humidityOut: "Humidity outside",
    loading: "Loading weather…", noData: "No weather data",
    conditions: { sunny: "Sunny", "clear-night": "Clear night", partlycloudy: "Partly cloudy", cloudy: "Cloudy", overcast: "Overcast", rain: "Rain", "rainy": "Rain", showers: "Showers", "lightning-rainy": "Thunderstorms", pouring: "Heavy rain", snowy: "Snow", "snowy-rainy": "Sleet", fog: "Fog", windy: "Windy", exceptional: "Exceptional" },
  },
  de: {
    feelsLike: "Gefühlt", todayMinMax: "heute",
    wind: "Wind", precipitation: "Niederschlag", sunrise: "Sonnenaufgang", sunset: "Sonnenuntergang",
    forecastWeek: "7-Tage-Vorhersage ›", weather7days: "7-Tage-Vorhersage",
    hourlyToday: "Stündlich heute", details: "Details",
    day: "Tag", date: "Datum", forecast: "Vorhersage", min: "Min", max: "Max",
    precipShort: "Niederschlag", windShort: "Wind",
    highToday: "Höchst heute", lowToday: "Tiefst heute",
    gusts: "Windböen", precipToday: "Niederschlag heute", pressure: "Luftdruck",
    sunriseFull: "Sonnenaufgang", sunsetFull: "Sonnenuntergang", humidityOut: "Luftfeuchte außen",
    loading: "Lade Wetter…", noData: "Keine Wetterdaten",
    conditions: { sunny: "Sonnig", "clear-night": "Klare Nacht", partlycloudy: "Teilweise bewölkt", cloudy: "Bewölkt", overcast: "Bedeckt", rain: "Regen", "rainy": "Regen", showers: "Regenschauer", "lightning-rainy": "Gewitter", pouring: "Starker Regen", snowy: "Schnee", "snowy-rainy": "Schneeregen", fog: "Nebel", windy: "Windig", exceptional: "Außergewöhnlich" },
  },
};
class YrWeatherCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._expanded = false;
    this._loading = false;
    this._hass = null;
    this._config = {};
    this._renderScheduled = false;
  }

  static getConfigElement() {
    return document.createElement("yr-weather-card-editor");
  }

  static getStubConfig() {
    return { entity: "weather.yr_no" };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    const base = {
      entity: "weather.yr_no",
      show_current: true,
      show_forecast_days: 5,
      show_details_row: true,
      show_wind: true,
      show_precipitation: true,
      show_sunrise_sunset: true,
      show_feels_like: true,
      show_minmax: true,
      expand_on_click: true,
      expanded_mode: "inline", // 'inline' | 'dialog' | 'navigate'
      navigate_path: "/weather",
      title: "",
      language: "cs",
      temperature_unit: "°C",
      wind_unit: "km/h",
      pressure_unit: "hPa",
      precipitation_unit: "mm",
      decimals: 0,
      show_humidity: true,
      show_pressure: true,
      hourly_hours: 8,
      forecast_days_expanded: 7,
      // vzhled / barvy
      background_color: "#121b28",
      card_background: "#16202e",
      inner_card_background: "#1a2637",
      border_color: "#25344a",
      accent_color: "#5b9cf5",
      sun_color: "#fd9801",
      temp_high_color: "#fd9801",
      temp_low_color: "#5b9cf5",
      text_color: "#ffffff",
      text_muted: "#7d8aa0",
      border_radius: 16,
      icon_size_current: 84,
      font_size_temp: 64,
      padding: 20,
      compact: false,
    };
    this._config = { ...base, ...config };
  }

  set hass(hass) {
    this._hass = hass;
    if (this._renderScheduled) return;
    this._renderScheduled = true;
    requestAnimationFrame(() => {
      this._renderScheduled = false;
      this._render();
    });
  }

  get _t() {
    const lang = (this._config.language || "cs").split("-")[0];
    return I18N[lang] || I18N.cs;
  }

  _fmt(value, unit = "", decimals = null) {
    if (value === null || value === undefined || value === "" || Number.isNaN(Number(value))) return "–";
    const dec = decimals !== null ? decimals : (this._config.decimals ?? 0);
    const fixed = Number(value).toFixed(dec).replace(".", ",");
    return unit ? `${fixed} ${unit}` : fixed;
  }

  _fmtTemp(value, withUnit = false) {
    if (value === null || value === undefined) return "–";
    const dec = this._config.decimals ?? 0;
    const unit = this._config.temperature_unit || "°C";
    const n = Number(value).toFixed(dec).replace(".", ",");
    return withUnit ? `${n} ${unit}` : `${n}°`;
  }

  _conditionKey(condition) {
    if (!condition) return "sunny";
    return CONDITION_MAP[condition] || "sunny";
  }

  _conditionText(condition) {
    return this._t.conditions?.[condition] || condition || "";
  }

  _icon(cond, size = 40, large = false) {
    const key = this._conditionKey(cond);
    const svg = ICONS[key] || ICONS.sunny;
    // škálování podle velikosti
    const px = large ? (this._config.icon_size_current || 84) : size;
    return `<span style="display:inline-flex;width:${px}px;height:${px}px;flex:0 0 auto;">${svg.replace("<svg", `<svg width="${px}" height="${px}"`)}</span>`;
  }

  _windDir(deg) {
    if (deg === null || deg === undefined) return "";
    const dirs = ["S", "SV", "V", "JV", "J", "JZ", "Z", "SZ"];
    // zkrácené české směry používané v HA/ČHMÚ stylu
    const idx = Math.round((Number(deg) % 360) / 45) % 8;
    return dirs[idx];
  }

  _windValue(a) {
    // Prefer km/h attribute if available, else convert from m/s
    if (a.wind_speed_kmh !== undefined && a.wind_speed_kmh !== null) return a.wind_speed_kmh;
    if (a.wind_speed !== undefined && a.wind_speed !== null) return Number(a.wind_speed) * 3.6;
    return null;
  }

  _getWeatherData() {
    const entityId = this._config.entity;
    const state = this._hass?.states?.[entityId];
    if (!state) return null;
    return state;
  }

  _getForecast() {
    const state = this._getWeatherData();
    if (!state) return [];
    const fc = state.attributes?.forecast;
    if (Array.isArray(fc)) return fc;
    // Některé integrace ukládají hourly zvlášť
    return [];
  }

  _render() {
    const c = this._config;
    const state = this._getWeatherData();
    const t = this._t;

    if (!this._hass) {
      this.shadowRoot.innerHTML = `<style>${this._styles()}</style><div class="card loading">${t.loading}</div>`;
      return;
    }

    if (!state) {
      this.shadowRoot.innerHTML = `
        <style>${this._styles()}</style>
        <div class="card error">
          <div class="error-title">${t.noData}</div>
          <div class="error-sub">Entita <code>${c.entity}</code> nebyla nalezena.<br>Zkontroluj název weather entity (např. <code>weather.yr_no</code>).</div>
        </div>`;
      return;
    }

    const a = state.attributes || {};
    const temp = a.temperature ?? (state.state && !Number.isNaN(Number(state.state)) ? Number(state.state) : null);
    const condition = a.condition || state.state;
    const condText = this._conditionText(condition);

    const forecast = this._getForecast();
    const today = forecast[0] || null;

    const tempHigh = a.temperature_high ?? today?.temperature ?? today?.templow;
    const tempLow = a.temperature_low ?? today?.templow;

    const feels = a.apparent_temperature ?? a.feels_like;

    const html = this._expanded ? this._expandedTemplate(state, a, forecast) : this._compactTemplate(state, a, forecast, { temp, condition, condText, tempHigh, tempLow, feels });

    this.shadowRoot.innerHTML = `<style>${this._styles()}</style>${html}`;
    this._attachEvents();
  }

  _compactTemplate(state, a, forecast, d) {
    const c = this._config;
    const t = this._t;

    const days = forecast.slice(0, c.show_forecast_days ?? 5);

    let detailsHtml = "";
    if (c.show_details_row) {
      const items = [];
      if (c.show_wind && (a.wind_speed_kmh !== undefined || a.wind_speed !== undefined)) {
        const dir = a.wind_bearing !== undefined ? ` ${this._windDir(a.wind_bearing)}` : "";
        let windVal = this._windValue(a);
        items.push(detailItem(`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="${c.accent_color}" stroke-width="1.8" stroke-linecap="round"><path d="M3 8h9a3 3 0 1 0-3-3M2 12h13a3 3 0 1 1-3 3M3 16h6"/></svg>`, t.wind, `${this._fmt(windVal, c.wind_unit)}${dir}`));
      }
      if (c.show_precipitation && a.precipitation !== undefined) {
        items.push(detailItem(`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="${c.accent_color}" stroke-width="1.8"><path d="M12 3c3.5 4 6 7 6 10a6 6 0 1 1-12 0c0-3 2.5-6 6-10z"/></svg>`, t.precipitation, this._fmt(a.precipitation, ` ${c.precipitation_unit}`, 1)));
      }
      if (c.show_sunrise_sunset) {
        if (a.sunrise) items.push(detailItem(`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="${c.accent_color}" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v3M5 20c1.5-3 4-4.5 7-4.5S17.5 17 19 20M3 20h18M12 9l3-2M12 9L9 7"/></svg>`, t.sunrise, this._fmtTime(a.sunrise)));
        if (a.sunset) items.push(detailItem(`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="${c.accent_color}" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v3M5 20c1.5-3 4-4.5 7-4.5S17.5 17 19 20M3 20h18M12 9l3-2M12 9L9 7"/></svg>`, t.sunset, this._fmtTime(a.sunset)));
      }
      if (items.length) detailsHtml = `<div class="details-row">${items.join("")}</div>`;
    }

    const subParts = [];
    if (c.show_feels_like && d.feels !== undefined && d.feels !== null) subParts.push(`${t.feelsLike} ${this._fmtTemp(d.feels, true)}`);
    if (c.show_minmax && (d.tempLow !== undefined || d.tempHigh !== undefined)) subParts.push(`${t.todayMinMax} ${this._fmtTemp(d.tempLow)} / ${this._fmtTemp(d.tempHigh)}`);
    const subtitle = subParts.join(" · ");

    const forecastHtml = days.length ? `
      <div class="forecast-mini">
        ${days.map(day => `
          <div class="day-mini">
            <div class="day-name">${this._dayShort(day.datetime)}</div>
            ${this._icon(day.condition, 36)}
            <div class="day-high">${this._fmtTemp(day.temperature ?? day.temp_high)}</div>
            <div class="day-low">${this._fmtTemp(day.templow ?? day.temp_low)}</div>
            <div class="day-cond">${this._conditionText(day.condition)}</div>
          </div>`).join("")}
      </div>` : "";

    return `
      <ha-card>
        <div class="card ${c.expand_on_click ? "clickable" : ""}" data-action="toggle">
          ${c.title ? `<div class="card-title">${c.title}</div>` : ""}
          <div class="weather-main">
            <div class="current-left">
              ${this._icon(d.condition, 84, true)}
              <div class="temp-block">
                <div class="big-temp">${this._fmtTemp(d.temp, true)}</div>
                <div class="cond-text">${d.condText}</div>
                ${subtitle ? `<div class="subtitle">${subtitle}</div>` : ""}
              </div>
            </div>
            ${forecastHtml ? `<div class="right-col">${forecastHtml}${c.expand_on_click ? `<div class="expand-link">${t.forecastWeek}</div>` : ""}</div>` : ""}
          </div>
          ${detailsHtml}
        </div>
      </ha-card>`;
  }

  _expandedTemplate(state, a, forecast) {
    const c = this._config;
    const t = this._t;

    // hodinová předpověď – pokus z attributes.hourly, jinak z forecast (pokud má čas)
    const hourlyRaw = (a.hourly && Array.isArray(a.hourly) && a.hourly.length) ? a.hourly : null;
    const hourly = hourlyRaw ? hourlyRaw.slice(0, c.hourly_hours ?? 8) : [];

    const daily = forecast.slice(0, c.forecast_days_expanded ?? 7);

    const details = [];
    if (a.temperature_high !== undefined || daily[0]?.temperature !== undefined) details.push([t.highToday, this._fmtTemp(a.temperature_high ?? daily[0]?.temperature, true), "thermo"]);
    if (a.temperature_low !== undefined || daily[0]?.templow !== undefined) details.push([t.lowToday, this._fmtTemp(a.temperature_low ?? daily[0]?.templow, true), "thermo"]);
    if (a.wind_speed_gust !== undefined) details.push([t.gusts, this._fmt(a.wind_speed_gust, c.wind_unit), "wind"]);
    else if (a.wind_gust !== undefined) details.push([t.gusts, this._fmt(a.wind_gust, c.wind_unit), "wind"]);
    if (a.precipitation !== undefined) details.push([t.precipToday, this._fmt(a.precipitation, ` ${c.precipitation_unit}`, 1), "drop"]);
    if (a.pressure !== undefined) details.push([t.pressure, this._fmt(a.pressure, ` ${c.pressure_unit}`), "gauge"]);
    if (a.sunrise) details.push([t.sunriseFull, this._fmtTime(a.sunrise), "sunrise"]);
    if (a.sunset) details.push([t.sunsetFull, this._fmtTime(a.sunset), "sunset"]);
    if (a.humidity !== undefined) details.push([t.humidityOut, this._fmt(a.humidity, " %"), "drop"]);

    const detailIcon = (kind) => {
      const stroke = c.accent_color;
      if (kind === "wind") return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"><path d="M3 8h9a3 3 0 1 0-3-3M2 12h13a3 3 0 1 1-3 3M3 16h6"/></svg>`;
      if (kind === "drop") return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="${stroke}" stroke-width="1.8"><path d="M12 3c3.5 4 6 7 6 10a6 6 0 1 1-12 0c0-3 2.5-6 6-10z"/></svg>`;
      if (kind === "thermo") return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"><path d="M10 4a2 2 0 0 1 4 0v8.3a4 4 0 1 1-4 0V4z"/><circle cx="12" cy="17" r="1.5" fill="${stroke}"/></svg>`;
      if (kind === "gauge") return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"><path d="M4 16a8 8 0 1 1 16 0M12 16l4-5M4 20h16"/></svg>`;
      if (kind === "sunrise") return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v3M5 20c1.5-3 4-4.5 7-4.5S17.5 17 19 20M3 20h18"/></svg>`;
      return "";
    };

    return `
      <ha-card>
        <div class="card expanded">
          <div class="expanded-header">
            <button class="back-btn" data-action="toggle" aria-label="Zpět">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${c.text_color}" stroke-width="2" stroke-linecap="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>
            </button>
            <div class="expanded-title">${t.weather7days}</div>
            <div class="expanded-location">${a.location_name || a.friendly_name || ""}</div>
          </div>

          <div class="expanded-grid">
            <div class="expanded-main">
              ${hourly.length ? `
              <div class="section-box">
                <div class="section-title">${t.hourlyToday}</div>
                <div class="hourly-row">
                  ${hourly.map(h => `
                    <div class="hour-item">
                      <div class="hour-time">${this._fmtTime(h.datetime)}</div>
                      ${this._icon(h.condition, 30)}
                      <div class="hour-temp">${this._fmtTemp(h.temperature)}</div>
                      <div class="hour-precip">${h.precipitation_probability !== undefined ? `${h.precipitation_probability} %` : (h.precipitation !== undefined ? this._fmt(h.precipitation, "", 0) + " %" : "")}</div>
                    </div>`).join("")}
                </div>
              </div>` : ""}

              <div class="section-box table-box">
                <table class="daily-table">
                  <thead><tr><th>${t.day}</th><th>${t.date}</th><th>${t.forecast}</th><th>${t.min}</th><th>${t.max}</th><th>${t.precipShort}</th><th>${t.windShort}</th></tr></thead>
                  <tbody>
                    ${daily.map(day => `
                      <tr>
                        <td class="cell-day">${this._dayShort(day.datetime)}</td>
                        <td class="cell-date">${this._dateShort(day.datetime)}</td>
                        <td class="cell-cond">${this._icon(day.condition, 26)}<span>${this._forecastDescription(day)}</span></td>
                        <td class="cell-low">${this._fmtTemp(day.templow ?? day.temp_low)}</td>
                        <td class="cell-high">${this._fmtTemp(day.temperature ?? day.temp_high)}</td>
                        <td class="cell-precip">${day.precipitation !== undefined ? this._fmt(day.precipitation, ` ${c.precipitation_unit}`, 1) : "–"}</td>
                        <td class="cell-wind">${day.wind_speed !== undefined ? this._fmt(day.wind_speed, ` ${c.wind_unit}`) : "–"}</td>
                      </tr>`).join("")}
                  </tbody>
                </table>
              </div>
            </div>

            <aside class="details-panel">
              <div class="section-title">${t.details}</div>
              ${details.map(([label, value, kind]) => `
                <div class="detail-row-item">
                  <span class="detail-row-icon">${detailIcon(kind)}</span>
                  <span class="detail-row-label">${label}</span>
                  <span class="detail-row-value">${value}</span>
                </div>`).join("")}
            </aside>
          </div>
        </div>
      </ha-card>`;
  }

  _forecastDescription(day) {
    // yr.no / HA forecast může mít popis; jinak odvodíme z podmínky
    if (day.description) return day.description;
    return this._conditionText(day.condition);
  }

  _dayShort(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    const lang = (this._config.language || "cs");
    return d.toLocaleDateString(lang === "cs" ? "cs-CZ" : lang, { weekday: "short" }).replace(/\./g, "");
  }

  _dateShort(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return `${d.getDate()}. ${d.getMonth() + 1}.`;
  }

  _fmtTime(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return String(dateStr).slice(11, 16);
    return d.toLocaleTimeString("cs-CZ", { hour: "2-digit", minute: "2-digit" });
  }

  _attachEvents() {
    const root = this.shadowRoot;
    const card = root.querySelector(".card.clickable, .card.expanded .back-btn, [data-action='toggle']");
    root.querySelectorAll("[data-action='toggle']").forEach(el => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        this._onToggle();
      });
    });
  }

  _onToggle() {
    const c = this._config;
    if (!c.expand_on_click) return;
    if (c.expanded_mode === "navigate" && !this._expanded) {
      // navigace v HA
      const path = c.navigate_path || "/weather";
      window.history.pushState(null, "", path);
      window.dispatchEvent(new PopStateEvent("popstate"));
      return;
    }
    this._expanded = !this._expanded;
    this._render();
  }

  _styles() {
    const c = this._config;
    return `
      :host { display: block; }
      ha-card {
        background: ${c.background_color || "#121b28"};
        border: 1px solid ${c.border_color || "#25344a"};
        border-radius: ${c.border_radius ?? 16}px;
        overflow: hidden;
        display: block;
      }
      .card { padding: ${c.padding ?? 20}px; color: ${c.text_color || "#fff"}; font-family: var(--primary-font-family, Roboto, sans-serif); }
      .card.clickable { cursor: pointer; }
      .card.clickable:hover { filter: brightness(1.06); }
      .card-title { font-size: 18px; font-weight: 500; margin-bottom: 12px; }
      .weather-main { display: flex; gap: 24px; flex-wrap: wrap; align-items: flex-start; }
      .current-left { display: flex; gap: 18px; align-items: flex-start; }
      .big-temp { font-size: ${c.font_size_temp || 64}px; line-height: 1; font-weight: 700; letter-spacing: -1px; }
      .cond-text { font-size: 20px; margin-top: 6px; }
      .subtitle { color: ${c.text_muted || "#7d8aa0"}; font-size: 14px; margin-top: 8px; }
      .details-row {
        display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px;
      }
      .right-col { flex: 1 1 320px; min-width: 280px; }
      .forecast-mini {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(72px, 1fr)); gap: 10px;
      }
      .day-mini {
        background: ${c.inner_card_background || "#1a2637"};
        border: 1px solid ${c.border_color};
        border-radius: 12px;
        padding: 12px 8px;
        text-align: center;
      }
      .day-name { font-weight: 600; margin-bottom: 6px; color: ${c.text_muted}; font-size: 13px; text-transform: capitalize; }
      .day-high { color: ${c.temp_high_color || c.sun_color}; font-size: 20px; font-weight: 700; margin-top: 6px; }
      .day-low { color: ${c.temp_low_color || c.accent_color}; font-size: 15px; }
      .day-cond { color: ${c.text_muted}; font-size: 12px; margin-top: 3px; }
      .expand-link { text-align: right; color: ${c.text_muted}; font-size: 13px; margin-top: 10px; }
      /* expanded */
      .expanded-header { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
      .back-btn {
        background: ${c.inner_card_background}; border: 1px solid ${c.border_color};
        border-radius: 10px; width: 44px; height: 36px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .expanded-title { font-size: 22px; font-weight: 700; flex: 1; }
      .expanded-location { color: ${c.text_muted}; font-size: 14px; }
      .expanded-grid { display: grid; grid-template-columns: 1.7fr 1fr; gap: 16px; }
      @media (max-width: 800px) { .expanded-grid { grid-template-columns: 1fr; } }
      .section-box {
        background: ${c.inner_card_background}; border: 1px solid ${c.border_color};
        border-radius: 14px; padding: 16px; margin-bottom: 14px;
      }
      .section-title { font-size: 16px; font-weight: 700; margin-bottom: 12px; }
      .hourly-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(64px, 1fr)); gap: 8px; }
      .hour-item {
        background: ${c.card_background || "#16202e"}; border-radius: 10px; padding: 10px 6px; text-align: center;
      }
      .hour-time { color: ${c.text_muted}; font-size: 12px; margin-bottom: 4px; }
      .hour-temp { font-size: 18px; font-weight: 700; margin-top: 4px; }
      .hour-precip { color: ${c.accent_color}; font-size: 12px; margin-top: 2px; }
      .daily-table { width: 100%; border-collapse: collapse; font-size: 14px; }
      .daily-table th { color: ${c.text_muted}; font-weight: 500; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; padding: 8px 8px; border-bottom: 1px solid ${c.border_color}; }
      .daily-table td { padding: 10px 8px; border-bottom: 1px solid rgba(255,255,255,.06); vertical-align: middle; }
      .cell-day { font-weight: 700; font-size: 16px; }
      .cell-date { color: ${c.text_muted}; }
      .cell-cond { display: flex; align-items: center; gap: 10px; }
      .cell-high { color: ${c.temp_high_color || "#fd9801"}; font-weight: 700; font-size: 16px; }
      .cell-low { color: ${c.temp_low_color || "#5b9cf5"}; }
      .cell-precip { color: ${c.accent_color}; }
      .cell-wind { color: ${c.text_muted}; }
      .details-panel {
        background: ${c.inner_card_background}; border: 1px solid ${c.border_color};
        border-radius: 14px; padding: 16px; height: fit-content;
      }
      .detail-row-item {
        display: flex; align-items: center; gap: 10px;
        background: ${c.card_background || "#16202e"}; border-radius: 12px;
        padding: 14px 12px; margin-bottom: 8px;
      }
      .detail-row-label { color: ${c.text_muted}; flex: 1; font-size: 14px; }
      .detail-row-value { font-weight: 700; font-size: 16px; }
      .error { text-align: center; padding: 28px 16px; }
      .error-title { font-size: 18px; font-weight: 700; margin-bottom: 8px; }
      .error-sub { color: ${c.text_muted}; font-size: 13px; line-height: 1.6; }
      .loading { padding: 24px; color: ${c.text_muted}; text-align: center; }
    `;
  }

  getCardSize() {
    return this._expanded ? 8 : 4;
  }
}

function detailItem(icon, label, value) {
  return `<div class="detail-chip"><span class="detail-chip-icon">${icon}</span><span class="detail-chip-text"><span class="detail-chip-label">${label}</span><span class="detail-chip-value">${value}</span></span></div>`;
}

// Inject extra styles for detail chips via a style element per shadow root
const _origStyles = YrWeatherCard.prototype._styles;
YrWeatherCard.prototype._styles = function() {
  return _origStyles.call(this) + `
    .detail-chip {
      display: inline-flex; align-items: center; gap: 10px;
      background: ${this._config.inner_card_background || "#1a2637"};
      border: 1px solid ${this._config.border_color || "#25344a"};
      border-radius: 12px; padding: 10px 14px;
    }
    .detail-chip-label { display: block; font-size: 11px; color: ${this._config.text_muted || "#7d8aa0"}; text-transform: uppercase; letter-spacing: .05em; }
    .detail-chip-value { display: block; font-size: 15px; font-weight: 600; margin-top: 2px; }
  `;
};

customElements.define("yr-weather-card", YrWeatherCard);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "yr-weather-card",
  name: "YR Weather Card",
  description: "Počasí z yr.no (MET.no) s interaktivní rozšířenou předpovědí. Kliknutí rozbalí 7denní předpověď s hodinovým rozpisem.",
  preview: true,
});
console.info(`%c YR-WEATHER-CARD %c ${VERSION} `, "color: white; background: #5b9cf5;", "color: #5b9cf5; background: white;");
