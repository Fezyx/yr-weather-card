"""Weather platform for yr.no (MET.no) integration."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Any, List, Optional

from homeassistant.components.weather import (
    WeatherEntity,
    WeatherEntityFeature,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceEntryType
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.const import UnitOfTemperature, UnitOfSpeed, UnitOfPressure, UnitOfPrecipitation

from .const import DOMAIN, ATTRIBUTION

if TYPE_CHECKING:
    from .coordinator import YrWeatherCoordinator

_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up YR weather entity from a config entry."""
    coordinator: YrWeatherCoordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([YrWeatherEntity(coordinator, entry)], False)


class YrWeatherEntity(CoordinatorEntity[YrWeatherCoordinator], WeatherEntity):
    """YR weather entity backed by the MET Norway coordinator."""

    _attr_has_entity_name = False
    _attr_attribution = ATTRIBUTION

    def __init__(self, coordinator: YrWeatherCoordinator, entry: ConfigEntry) -> None:
        """Initialize the weather entity."""
        super().__init__(coordinator)
        self._entry = entry
        self._attr_name = entry.data.get("name", "Yr.no Weather")
        self._attr_unique_id = f"{DOMAIN}_{entry.entry_id}"
        self._attr_temperature_unit = UnitOfTemperature.CELSIUS
        self._attr_wind_speed_unit = UnitOfSpeed.KILOMETERS_PER_HOUR
        self._attr_pressure_unit = UnitOfPressure.HPA
        self._attr_precipitation_unit = UnitOfPrecipitation.MILLIMETERS
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=self._attr_name,
            manufacturer="MET Norway / yr.no",
            entry_type=DeviceEntryType.SERVICE,
        )

    @property
    def condition(self) -> Optional[str]:
        """Return the current condition."""
        return self.coordinator.data["attributes"].get("condition")

    @property
    def native_temperature(self) -> Optional[float]:
        """Return the current temperature."""
        return self.coordinator.data["attributes"].get("temperature")

    @property
    def native_pressure(self) -> Optional[float]:
        """Return the pressure in hPa."""
        return self.coordinator.data["attributes"].get("pressure")

    @property
    def humidity(self) -> Optional[float]:
        """Return the humidity."""
        return self.coordinator.data["attributes"].get("humidity")

    @property
    def native_wind_speed(self) -> Optional[float]:
        """Return the wind speed in km/h (MET gives m/s)."""
        speed = self.coordinator.data["attributes"].get("wind_speed")
        if speed is None:
            return None
        return round(speed * 3.6, 1)

    @property
    def wind_bearing(self) -> Optional[float]:
        """Return the wind bearing."""
        return self.coordinator.data["attributes"].get("wind_bearing")

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return extra state attributes for the card."""
        attrs = dict(self.coordinator.data["attributes"])
        attrs["hourly"] = self.coordinator.data["hourly"]
        attrs["hourly_forecast"] = self.coordinator.data["hourly"]
        attrs["forecast"] = self.coordinator.data["forecast"]
        wind_ms = attrs.get("wind_speed")
        attrs["wind_speed_kmh"] = round(wind_ms * 3.6, 1) if wind_ms is not None else None
        attrs["symbol_code"] = self.coordinator.data["attributes"].get("symbol_code")
        return attrs

    @property
    def supported_features(self) -> WeatherEntityFeature:
        """Return daily + hourly forecast support."""
        return WeatherEntityFeature.FORECAST_DAILY | WeatherEntityFeature.FORECAST_HOURLY

    async def async_forecast_daily(self) -> Optional[List[dict[str, Any]]]:
        """Return the daily forecast."""
        return self.coordinator.data["forecast"]

    async def async_forecast_hourly(self) -> Optional[List[dict[str, Any]]]:
        """Return the hourly forecast."""
        return self.coordinator.data["hourly"]