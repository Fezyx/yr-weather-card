# YR Weather Card – integrace pro Home Assistant

Vlastní integrace + interaktivní Lovelace karta pro počasí z [yr.no](https://yr.no/) (MET Norway).

- **Aktuální počasí** a 5denní předpověď přímo na kartě
- **Interaktivní rozbalení** – kliknutím se karta rozvine do 7denní předpovědi s hodinovým rozpisem
- **Data zdarma** z MET Norway Locationforecast 2.0 API – bez API klíče
- **Velmi nastavitelné**: rozměry, barvy, jednotky, funkce, jazyk (cs / en / de)

![verze](https://img.shields.io/badge/verze-1.0.3-5b9cf5)

---

## Obsah

1. [Instalace](#instalace)
2. [Nastavení integrace](#nastavení-integrace)
3. [Lovelace karta – konfigurace](#lovelace-karta--konfigurace)
4. [Příklad YAML](#příklad-yaml)
5. [Atributy entity](#atributy-entity)
6. [Struktura souborů](#struktura-souborů)
7. [Zdroj dat a API](#zdroj-dat-a-api)
8. [Přidání nového jazyka](#přidání-nového-jazyka)
9. [Řešení problémů](#řešení-problémů)
10. [Licence](#licence)

---

## Instalace

### A. Integrace přes HACS (doporučeno)

1. Otevřete HACS → **⋮ (menu) → Custom repositories**.
2. Vložte adresu `https://github.com/fezyx/yr-weather-card` a zvolte kategorii **Integration** → **Add**.
3. Vyhledejte **YR Weather Card** → **Download**.
4. Restartujte Home Assistant.

> HACS instaluje pouze integraci do `custom_components/`. Lovelace kartu přidejte ručně podle bodu C níže.

### B. Integrace ručně

Do `config/custom_components/yr_weather/` zkopírujte celou složku `custom_components/yr_weather/` z repozitáře.

### C. Lovelace karta (ručně)

Soubor `www/yr-weather-card.js` stáhněte z repozitáře a uložte do `config/www/yr-weather-card.js`.
Pak ho přidejte jako zdroj: **Settings → Dashboards → ⋮ → Resources → Add** s URL `/local/yr-weather-card.js`.

---

### 1. Zkopírujte soubory

Do konfiguračního adresáře Home Assistanta (tam, kde je `configuration.yaml`) zkopírujte:

```
config/
├── custom_components/yr_weather/     # integrace (celá složka)
└── www/yr-weather-card.js            # Lovelace karta
```

Výsledné cesty musí být `config/custom_components/yr_weather/manifest.json` a `config/www/yr-weather-card.js`.

### 2. Restartujte Home Assistant

Integrace se registruje při startu. Po restartu vymažte také cache prohlížeče
(Ctrl+Shift+R), aby se načetla nová verze JS karty.

### 3. Přidejte integraci

**Settings → Devices & Services → Add Integration → YR Weather Card**

### 4. Přidejte kartu na dashboard

**Edit mode → Add card → Custom: YR-Weather-Card**

---

## Nastavení integrace

Integrace se nastavuje přes UI (config flow). Políčka:

| Políčko | Popis | Výchozí |
|---------|-------|---------|
| **Název** | Zobrazovaný název entity a lokality | `Yr.no Weather` |
| **Poloha (klikni na mapu)** | Mapa – kliknutím vybereš souřadnice; nic se nevypisuje ručně | podle nastavení HA |

> Souřadnice se do formuláře ukládají jako `latitude` / `longitude` (stejný
> formát jako dřív), takže staré YAML importy i už vytvořené záznamy fungují beze změny.

Interní chování (nastavitelné přes YAML import, běžně netřeba měnit):

| Parametr | Popis | Výchozí |
|----------|-------|---------|
| `update_interval` | Interval aktualizace dat ze API | 300 s |
| `hourly_hours` | Kolik hodin hodinové předpovědi se připraví | 8 |
| `forecast_days_expanded` | Kolik dní denní předpovědi se připraví | 7 |

Data se stahují z MET Norway API každých 5 minut (výchozí). Stejná lokace
(nezávisle na názvu) tvoří jeden `unique_id`, takže duplicitní záznamy nejsou možné.

---

## Lovelace karta – konfigurace

Karta je v `www/yr-weather-card.js`. Všechny volby jsou nepovinné – bez
jakékoli konfigurace karta funguje s výchozími hodnotami a entitou `weather.yr_no`.

### Data / funkce

| Volba | Popis | Výchozí |
|-------|-------|---------|
| `entity` | Weather entita (`weather.*`) | `weather.yr_no` |
| `show_current` | Zobrazit aktuální počasí | `true` |
| `show_forecast_days` | Počet dní v kompaktním zobrazení (1–7) | `5` |
| `show_details_row` | Zobrazit řádek detailů (vítr, srážky, slunce) | `true` |
| `show_wind` | Zobrazit rychlost větru | `true` |
| `show_precipitation` | Zobrazit srážky | `true` |
| `show_sunrise_sunset` | Zobrazit východ/západ slunce (pokud je k dispozici) | `true` |
| `show_feels_like` | Zobrazit pocitovou teplotu (pokud je k dispozici) | `true` |
| `show_minmax` | Zobrazit dnešní min/max | `true` |
| `show_humidity` | Zobrazit vlhkost v rozbaleném zobrazení | `true` |
| `show_pressure` | Zobrazit tlak v rozbaleném zobrazení | `true` |
| `hourly_hours` | Počet hodin v rozbaleném hodinovém rozpisu | `8` |
| `forecast_days_expanded` | Počet dní v rozbalené tabulce | `7` |

### Interaktivita

| Volba | Popis | Výchozí |
|-------|-------|---------|
| `expand_on_click` | Kliknutím rozbalit 7denní předpověď | `true` |
| `expanded_mode` | Jak se rozbalí: `inline` \| `dialog` \| `navigate` | `inline` |
| `navigate_path` | Cesta při módu `navigate` | `/weather` |

- `inline` – karta se rozbalí na místě
- `navigate` – kliknutí přejde na zadanou URL v HA (např. samostatná stránka počasí)

### Jednotky a formát

| Volba | Popis | Výchozí |
|-------|-------|---------|
| `language` | Jazyk karty: `cs` \| `en` \| `de` | `cs` |
| `temperature_unit` | Jednotka teploty | `°C` |
| `wind_unit` | Jednotka větru | `km/h` |
| `pressure_unit` | Jednotka tlaku | `hPa` |
| `precipitation_unit` | Jednotka srážek | `mm` |
| `decimals` | Počet desetinných míst | `0` |
| `title` | Nadpis karty | *(prázdné)* |

### Vzhled

| Volba | Popis | Výchozí |
|-------|-------|---------|
| `background_color` | Pozadí karty | `#121b28` |
| `card_background` | Pozadí vnitřních ploch (hodinové položky, detaily) | `#16202e` |
| `inner_card_background` | Pozadí mini-karet předpovědi a sekcí | `#1a2637` |
| `border_color` | Barva rámečků | `#25344a` |
| `accent_color` | Zvýraznění (ikony, srážky, odkazy) | `#5b9cf5` |
| `sun_color` | Barva slunečních ikon | `#fd9801` |
| `temp_high_color` | Barva maximálních teplot | `#fd9801` |
| `temp_low_color` | Barva minimálních teplot | `#5b9cf5` |
| `text_color` | Barva hlavního textu | `#ffffff` |
| `text_muted` | Barva sekundárního textu | `#7d8aa0` |
| `border_radius` | Zaoblení rohů (px) | `16` |
| `icon_size_current` | Velikost ikony aktuálního počasí (px) | `84` |
| `font_size_temp` | Velikost hlavní teploty (px) | `64` |
| `padding` | Vnitřní odsazení karty (px) | `20` |
| `compact` | Zjednodušené rozložení | `false` |

---

## Příklad YAML

Minimální konfigurace:

```yaml
type: custom:yr-weather-card
entity: weather.yr_no
```

Kompletní konfigurace:

```yaml
type: custom:yr-weather-card
entity: weather.yr_no
title: Praha
language: cs
show_forecast_days: 5
forecast_days_expanded: 7
hourly_hours: 8
expand_on_click: true
expanded_mode: inline
temperature_unit: "°C"
wind_unit: km/h
pressure_unit: hPa
precipitation_unit: mm
decimals: 0
# vzhled
background_color: "#121b28"
card_background: "#16202e"
inner_card_background: "#1a2637"
border_color: "#25344a"
accent_color: "#5b9cf5"
sun_color: "#fd9801"
temp_high_color: "#fd9801"
temp_low_color: "#5b9cf5"
text_color: "#ffffff"
text_muted: "#7d8aa0"
border_radius: 16
icon_size_current: 84
font_size_temp: 64
padding: 20
```

---

## Atributy entity

Weather entita (např. `weather.yr_no`) vystavuje kromě standardních atributů
HA Weather platformy i rozšířené atributy pro kartu:

| Atribut | Obsah |
|---------|-------|
| `temperature` | Aktuální teplota (°C) |
| `condition` | Stav v HA formátu (`sunny`, `rainy`, `snowy`…) |
| `symbol_code` | Původní kód symbolu yr.no (např. `partlycloudy_day`) |
| `humidity` | Vlhkost (%) |
| `pressure` | Tlak (hPa) |
| `wind_speed` | Rychlost větru (m/s – surová data MET) |
| `wind_speed_kmh` | Rychlost větru (km/h) |
| `wind_bearing` | Směr větru (°) |
| `precipitation` | Srážky za nejbližší blok (mm) |
| `visibility` | Viditelnost (m) |
| `cloudiness` | Oblačnost (%) |
| `hourly` | Pole hodinové předpovědi (stejné jako `hourly_forecast`) |
| `hourly_forecast` | Pole hodinové předpovědi |
| `forecast` | Pole denní předpovědi (stejné jako forecast entity) |
| `location_name` | Název lokality |

Denní předpověď je dostupná i standardně přes služby Weather platformy
(`weather.get_forecasts` s `type: daily` i `hourly`) – karta funguje i s jinými
weather entitami, pokud mají atribut `forecast` nebo `hourly`.

---

## Struktura souborů

```
custom_components/yr_weather/
├── __init__.py       # Vstupní bod integrace, správa coordinatoru
├── coordinator.py    # DataUpdateCoordinator – stahování a parsování MET API
├── weather.py        # WeatherEntity – entita pro HA weather platformu
├── config_flow.py    # Konfigurační formulář (UI)
├── const.py          # Konstanty: doména, API URL, User-Agent, klíče
├── manifest.json     # Manifest integrace
└── docs/             # Lokální dokumentace
www/
└── yr-weather-card.js  # Lovelace custom karta
docs/
└── README.md           # Detailní dokumentace
```

---

## Zdroj dat a API

- **API**: [MET Norway Locationforecast 2.0](https://api.met.no/weatherapi/locationforecast/2.0/documentation)
  (`.../complete`), endpoint `lat` + `lon`
- **Zdarma bez klíče** – podmínkou je identifikovatelný `User-Agent`
  (`yr-weather-card/1.0 (https://github.com/fezyx/yr-weather-card)`); MET blokuje neidentifikované klienty
- **Interval**: výchozí 300 s (5 min), plně v souladu s podmínkami MET
- **Selhání API** se hlásí jako `UpdateFailed` a entita drží poslední platná data

Zpracování dat:

1. První položka timeseries → aktuální počasí
2. Skupiny podle lokálního data → denní předpověď (max/min, úhrn srážek,
   průměrný vítr přepočtený na km/h, symbol z polední hodnoty)
3. Prvních N položek → hodinová předpověď
4. Srážky se sčítají po blocích (1h / 6h / 12h) – bez dvojitého počítání

Mapování `symbol_code` yr.no → HA `condition` je v `coordinator.py`
(`_SYMBOL_MAP` + odvození `_day` / `_night` / `_polartwilight` variant).

---

## Přidání nového jazyka

V `www/yr-weather-card.js` rozšiřte objekt `I18N` o nový kód jazyka:

```javascript
const I18N = {
  cs: { ... },
  en: { ... },
  de: { ... },
  fr: {
    feelsLike: "Ressenti", todayMinMax: "aujourd'hui",
    wind: "Vent", precipitation: "Précipitations",
    // ... další štítky (viz existující jazyky)
    conditions: { sunny: "Ensoleillé", /* ... */ },
  },
};
```

Pak stačí v konfiguraci karty nastavit `language: fr`.

---

## Řešení problémů

**Karta hlásí „Žádná data počasí"**
- Ověřte, že `entity` v konfiguraci karty odpovídá skutečnému ID entity
  (Developer Tools → States)
- Ověřte, že integrace má platné souřadnice a entita není `unavailable`

**Karta se nezobrazuje po instalaci**
- Restartujte HA a vymažte cache prohlížeče (Ctrl+Shift+R)
- V konzoli prohlížeče (F12) musí být log `YR-WEATHER-CARD 1.0.0`

**Chyby API v logu HA**
- MET vyžaduje identifikovatelný User-Agent s kontaktem; v `const.py` je `USER_AGENT` s odkazem na GitHub – neměňte ho na tvar `HomeAssistant/...`, takový UA MET blokuje (403)
- Zkontrolujte přístup na `api.met.no` z vaší sítě (firewall, DNS)

**Rozbalení nefunguje**
- `expand_on_click` musí být `true`
- Při módu `navigate` musí `navigate_path` ukazovat na existující cestu v HA

---

## Licence

MIT License. Data poskytuje [yr.no](https://yr.no/) / MET Norway
(podmínky: [met.no](https://www.met.no/en/free-of-charge-terms-for-use-of-data-from-met-norways-web-services)).
