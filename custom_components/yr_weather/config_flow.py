"""Config flow for yr_weather integration."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.helpers import config_validation as cv, selector

from .const import DEFAULT_NAME, DOMAIN


class YrWeatherConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle a config flow for yr_weather."""

    VERSION = 1
    MINOR_VERSION = 0

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> dict[str, Any]:
        """Handle the initial step (name + location picked on a map)."""
        errors: dict[str, str] = {}

        if user_input is not None:
            name = (user_input.get("name") or "").strip()
            location = user_input.get("location")
            if not isinstance(location, dict):
                # YAML import / legacy data: plain latitude / longitude keys
                location = {
                    "latitude": user_input.get("latitude"),
                    "longitude": user_input.get("longitude"),
                }
            latitude = location.get("latitude")
            longitude = location.get("longitude")
            if latitude is None:
                latitude = self.hass.config.latitude
            if longitude is None:
                longitude = self.hass.config.longitude

            if not name:
                errors["name"] = "required_name"
            try:
                latitude = cv.latitude(latitude)
                longitude = cv.longitude(longitude)
            except vol.Invalid:
                errors["location"] = "invalid_location"

            if not errors:
                await self.async_set_unique_id(f"{latitude}_{longitude}")
                self._abort_if_unique_id_configured()

                return self.async_create_entry(
                    title=name,
                    data={
                        "name": name,
                        "latitude": latitude,
                        "longitude": longitude,
                    },
                )

        data_schema = vol.Schema(
            {
                vol.Required("name", default=DEFAULT_NAME): str,
                vol.Required("location"): selector.LocationSelector(),
            }
        )

        return self.async_show_form(
            step_id="user",
            data_schema=self.add_suggested_values_to_schema(
                data_schema,
                {
                    "location": {
                        "latitude": self.hass.config.latitude,
                        "longitude": self.hass.config.longitude,
                    }
                },
            ),
            errors=errors,
        )

    async def async_step_import(self, import_input: dict[str, Any]) -> dict[str, Any]:
        """Import from YAML (legacy latitude / longitude keys)."""
        data = dict(import_input)
        if "location" not in data:
            data["location"] = {
                "latitude": data.get("latitude"),
                "longitude": data.get("longitude"),
            }
        return await self.async_step_user(user_input=data)
