"""DataUpdateCoordinator for yr_weather integration (MET Norway / yr.no)."""

from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .const import (
    DOMAIN,
    YR_LOCATION_FORECAST,
    USER_AGENT,
    DEFAULT_UPDATE_INTERVAL,
    DEFAULT_HOURLY_HOURS,
    DEFAULT_FORECAST_DAYS,
)

_LOGGER = logging.getLogger(__name__)

# MET Norway symbol_code -> Home Assistant condition.
# Full codes are looked up first; then the /_day/_night/_polartwilight suffix
# is stripped and the base code is looked up.
_SYMBOL_MAP: dict[str, str] = {
    "clearsky": "sunny",
    "partlycloudy": "partlycloudy",
    "cloudy": "cloudy",
    "fog": "fog",
    # rain
    "lightrain": "rain",
    "rain": "rain",
    "heavyrain": "pouring",
    "rainshowers": "showers",
    "lightrainshowers": "showers",
    "heavyrainshowers": "showers",
    # snow
    "lightsnow": "snowy",
    "snow": "snowy",
    "heavysnow": "snowy",
    "snowshowers": "snowy",
    "lightsnowshowers": "snowy",
    "heavysnowshowers": "snowy",
    # sleet
    "lightssleet": "sleet",
    "sleet": "sleet",
    "heavysleet": "sleet",
    "sleetshowers": "sleet",
    "lightssleetshowers": "sleet",
    "heavyssleetshowers": "sleet",
    # thunder
    "rainandthunder": "lightning-rainy",
    "lightrainandthunder": "lightning-rainy",
    "heavyrainandthunder": "lightning-rainy",
    "sleetandthunder": "lightning-rainy",
    "snowandthunder": "lightning-rainy",
    "thunder": "lightning-rainy",
}


def symbol_to_condition(symbol_code: str | None) -> str:
    """Map a MET Norway symbol_code to a Home Assistant condition."""
    if not symbol_code:
        return "partlycloudy"
    code = symbol_code.strip().lower()
    if code in _SYMBOL_MAP:
        return _SYMBOL_MAP[code]
    # clearsky_day / clearsky_night / partlycloudy_polartwilight ...
    base = code
    for suffix in ("_day", "_night", "_polartwilight"):
        if base.endswith(suffix):
            base = base[: -len(suffix)]
            break
    if base == "clearsky":
        if code.endswith("_night") or code.endswith("_polartwilight"):
            return "clear-night"
        return "sunny"
    return _SYMBOL_MAP.get(base, "partlycloudy")


def _summary(entry: dict[str, Any]) -> dict[str, Any]:
    """Return the forecast summary of a timeseries entry (1h/6h/12h block)."""
    data = entry.get("data", {}) or {}
    for key in ("next_1_hours", "next_6_hours", "next_12_hours"):
        block = data.get(key) or {}
        summary = block.get("summary") or {}
        if summary:
            return summary
    return {}


def _precip_block(entry: dict[str, Any]) -> tuple[float, str]:
    """Return (amount_mm, block_kind) for a timeseries entry.

    MET gives precipitation_amount as the total for the whole block:
    next_1_hours = 1 h total, next_6_hours = 6 h total, next_12_hours = 12 h.
    Summing the block of every entry therefore totals the day without
    double counting, as long as each entry is taken once.
    """
    data = entry.get("data", {}) or {}
    for key, kind in (
        ("next_1_hours", "1h"),
        ("next_6_hours", "6h"),
        ("next_12_hours", "12h"),
    ):
        block = data.get(key)
        if block:
            amount = (block.get("summary") or {}).get("precipitation_amount")
            return (float(amount) if amount is not None else 0.0), kind
    return 0.0, "none"


def _precip_probability(entry: dict[str, Any]) -> float | None:
    """Precipitation probability (%) if the API provides it."""
    data = entry.get("data", {}) or {}
    for key in ("next_1_hours", "next_6_hours", "next_12_hours"):
        block = data.get(key) or {}
        details = block.get("details") or {}
        if details.get("probability_of_precipitation") is not None:
            return float(details["probability_of_precipitation"])
    return None


def _parse_dt(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        return dt_util.parse_datetime(value)
    except (ValueError, TypeError):
        return None


class YrWeatherCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Coordinate weather data fetching from MET Norway."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        """Initialize the coordinator."""
        config = entry.data or {}
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=DOMAIN,
            update_interval=timedelta(
                seconds=int(
                    config.get("update_interval", DEFAULT_UPDATE_INTERVAL) or DEFAULT_UPDATE_INTERVAL
                )
            ),
        )
        self._config: dict[str, Any] = config
        self.latitude: float = float(config["latitude"])
        self.longitude: float = float(config["longitude"])
        self.location_name: str = str(config.get("name") or "Yr.no Weather")
        self.hourly_hours: int = int(config.get("hourly_hours", DEFAULT_HOURLY_HOURS) or DEFAULT_HOURLY_HOURS)
        self.forecast_days: int = int(
            config.get("forecast_days_expanded", DEFAULT_FORECAST_DAYS) or DEFAULT_FORECAST_DAYS
        )

    async def _async_update_data(self) -> dict[str, Any]:
        """Fetch data from the MET Norway Locationforecast API."""
        session = async_get_clientsession(self.hass)
        try:
            async with session.get(
                YR_LOCATION_FORECAST,
                params={"lat": self.latitude, "lon": self.longitude},
                headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
                timeout=10,
            ) as response:
                if response.status != 200:
                    body = await response.text()
                    raise UpdateFailed(
                        f"MET Norway API error {response.status}: {body[:200]}"
                    )
                data = await response.json()
        except UpdateFailed:
            raise
        except Exception as err:  # noqa: BLE001
            raise UpdateFailed(f"Error fetching MET Norway data: {err}") from err

        timeseries = (data.get("properties") or {}).get("timeseries") or []
        if not timeseries:
            raise UpdateFailed("Empty timeseries from MET Norway API")
        return self._parse_data(timeseries)

    def _parse_data(self, timeseries: list[dict[str, Any]]) -> dict[str, Any]:
        """Parse MET timeseries into attributes / daily forecast / hourly.

        Units inside this dict are always metric as delivered by MET:
        temperature °C, wind m/s, pressure hPa, precipitation mm.
        The weather entity converts wind to km/h for HA; the Lovelace
        card converts from metric to its configured units.
        """
        first = timeseries[0]
        instant = (first.get("data", {}) or {}).get("instant", {}).get("details", {}) or {}
        first_summary = _summary(first)
        first_precip, _ = _precip_block(first)

        attributes: dict[str, Any] = {
            "temperature": instant.get("air_temperature"),
            "temperature_unit": "°C",
            "condition": symbol_to_condition(first_summary.get("symbol_code")),
            "symbol_code": first_summary.get("symbol_code"),
            "humidity": instant.get("relative_humidity"),
            "pressure": instant.get("air_pressure_at_sea_level"),
            "wind_speed": instant.get("wind_speed"),  # m/s (raw MET)
            "wind_bearing": instant.get("wind_from_direction"),
            "precipitation": first_precip,
            "visibility": instant.get("visibility"),
            "cloudiness": instant.get("cloud_area_fraction"),
            "location_name": self.location_name,
            "latitude": self.latitude,
            "longitude": self.longitude,
        }

        # --- daily forecast, grouped by local calendar date ---
        by_date: dict[str, list[dict[str, Any]]] = {}
        for entry in timeseries:
            dt_utc = _parse_dt(entry.get("time"))
            if dt_utc is None:
                continue
            local = dt_util.as_local(dt_utc) if dt_util.DEFAULT_TIME_ZONE else dt_utc
            by_date.setdefault(local.strftime("%Y-%m-%d"), []).append(entry)

        forecast: list[dict[str, Any]] = []
        for date_key in sorted(by_date)[: self.forecast_days]:
            entries = by_date[date_key]
            temps = [
                float(d["air_temperature"])
                for e in entries
                if (d := (e.get("data", {}) or {}).get("instant", {}).get("details", {}) or {}).get(
                    "air_temperature"
                )
                is not None
            ]
            winds_ms = [
                float(d["wind_speed"])
                for e in entries
                if (d := (e.get("data", {}) or {}).get("instant", {}).get("details", {}) or {}).get(
                    "wind_speed"
                )
                is not None
            ]
            precip_total = round(sum(_precip_block(e)[0] for e in entries), 1)

            # Representative symbol: daytime entry (~12:00 local) if present,
            # otherwise the middle entry of the day.
            chosen = None
            for e in entries:
                dt_local = dt_util.as_local(_parse_dt(e.get("time"))) if _parse_dt(e.get("time")) else None
                if dt_local is not None and dt_local.hour == 12:
                    chosen = e
                    break
            if chosen is None:
                chosen = entries[len(entries) // 2]
            symbol = _summary(chosen).get("symbol_code")

            first_dt = _parse_dt(entries[0].get("time"))
            forecast.append(
                {
                    "datetime": entries[0].get("time"),
                    "temperature": round(max(temps), 1) if temps else None,
                    "templow": round(min(temps), 1) if temps else None,
                    "temperature_unit": "°C",
                    "condition": symbol_to_condition(symbol),
                    "weathercode": symbol,
                    "precipitation": precip_total if precip_total else 0.0,
                    "precipitation_unit": "mm",
                    # mean wind, converted m/s -> km/h (HA native unit)
                    "wind_speed": round(sum(winds_ms) / len(winds_ms) * 3.6, 1) if winds_ms else None,
                    "wind_bearing": (
                        (entries[0].get("data", {}) or {}).get("instant", {}).get("details", {}) or {}
                    ).get("wind_from_direction"),
                }
            )

        # --- hourly forecast: next N entries ---
        hourly: list[dict[str, Any]] = []
        for entry in timeseries[: self.hourly_hours]:
            details = (entry.get("data", {}) or {}).get("instant", {}).get("details", {}) or {}
            summary = _summary(entry)
            precip, _kind = _precip_block(entry)
            wind_ms = details.get("wind_speed")
            hourly.append(
                {
                    "datetime": entry.get("time"),
                    "temperature": details.get("air_temperature"),
                    "temperature_unit": "°C",
                    "condition": symbol_to_condition(summary.get("symbol_code")),
                    "weathercode": summary.get("symbol_code"),
                    "precipitation": precip,
                    "precipitation_unit": "mm",
                    "precipitation_probability": _precip_probability(entry),
                    "wind_speed": round(float(wind_ms) * 3.6, 1) if wind_ms is not None else None,
                    "wind_bearing": details.get("wind_from_direction"),
                    "humidity": details.get("relative_humidity"),
                }
            )

        return {
            "attributes": attributes,
            "forecast": forecast,
            "hourly": hourly,
            "fetched_at": datetime.now(timezone.utc).isoformat(),
        }
