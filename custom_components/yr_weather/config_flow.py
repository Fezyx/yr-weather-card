"""Config flow for yr_weather integration."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN


class YrWeatherConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle a config flow for yr_weather."""

    VERSION = 1
    MINOR_VERSION = 0

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> dict[str, Any]:
        """Handle the initial step."""
        errors: dict[str, str] = {}

        if user_input is not None:
            name = (user_input.get("name") or "").strip()
            latitude = user_input.get("latitude")
            longitude = user_input.get("longitude")

            if not name:
                errors["name"] = "required_name"
            if latitude is None:
                latitude = self.hass.config.latitude
            if longitude is None:
                longitude = self.hass.config.longitude

            if not errors:
                await self.async_set_unique_id(f"{latitude}_{longitude}")
                self._abort_if_unique_id_configured()

                return self.async_create_entry(
                    title=name or "Yr.no Weather",
                    data={
                        "name": name or "Yr.no Weather",
                        "latitude": latitude,
                        "longitude": longitude,
                    },
                )

        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema(
                {
                    vol.Required("name"): str,
                    vol.Optional("latitude"): cv.latitude,
                    vol.Optional("longitude"): cv.longitude,
                }
            ),
            errors=errors,
        )

    async def async_step_import(self, user_input: dict[str, Any]) -> dict[str, Any]:
        """Import from YAML."""
        return await self.async_step_user(user_input=user_input)
