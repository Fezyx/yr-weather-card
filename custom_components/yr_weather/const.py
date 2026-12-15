"""Constants for yr_weather integration."""

DOMAIN = "yr_weather"

# Defaults
DEFAULT_NAME = "Yr.no Weather"
DEFAULT_UPDATE_INTERVAL = 300  # seconds
DEFAULT_LANGUAGE = "cs"
DEFAULT_HOURLY_HOURS = 8
DEFAULT_FORECAST_DAYS = 7

USER_AGENT = "yr-weather-card/1.0 (https://github.com/fezyx/yr-weather-card)"

# Configuration keys
CONF_LATITUDE = "latitude"
CONF_LONGITUDE = "longitude"
CONF_UPDATE_INTERVAL = "update_interval"
CONF_LANGUAGE = "language"
CONF_SHOW_CURRENT = "show_current"
CONF_SHOW_FORECAST_DAYS = "show_forecast_days"
CONF_EXPAND_ON_CLICK = "expand_on_click"
CONF_EXPANDED_MODE = "expanded_mode"
CONF_NAVIGATE_PATH = "navigate_path"
CONF_TITLE = "title"
CONF_TEMPERATURE_UNIT = "temperature_unit"
CONF_WIND_UNIT = "wind_unit"
CONF_PRESSURE_UNIT = "pressure_unit"
CONF_PRECIPITATION_UNIT = "precipitation_unit"
CONF_DECIMALS = "decimals"
CONF_SHOW_HUMIDITY = "show_humidity"
CONF_SHOW_PRESSURE = "show_pressure"
CONF_HOURLY_HOURS = "hourly_hours"
CONF_FORECAST_DAYS_EXPANDED = "forecast_days_expanded"
CONF_BACKGROUND_COLOR = "background_color"
CONF_CARD_BACKGROUND = "card_background"
CONF_INNER_CARD_BACKGROUND = "inner_card_background"
CONF_BORDER_COLOR = "border_color"
CONF_ACCENT_COLOR = "accent_color"
CONF_SUN_COLOR = "sun_color"
CONF_TEMP_HIGH_COLOR = "temp_high_color"
CONF_TEMP_LOW_COLOR = "temp_low_color"
CONF_TEXT_COLOR = "text_color"
CONF_TEXT_MUTED = "text_muted"
CONF_BORDER_RADIUS = "border_radius"
CONF_ICON_SIZE_CURRENT = "icon_size_current"
CONF_FONT_SIZE_TEMP = "font_size_temp"
CONF_PADDING = "padding"
CONF_COMPACT = "compact"

# Attributes
ATTR_FORECAST = "forecast"
ATTRIBUTION = "Data provided by yr.no and MET.no"

# yr.no / MET.no API endpoints
YR_LOCATION_FORECAST = "https://api.met.no/weatherapi/locationforecast/2.0/complete"