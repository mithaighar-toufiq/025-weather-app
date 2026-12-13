# #025 Weather App — Intermediate

A weather UI driven by a **SIMULATED DATA** engine. There is no weather API, no internet, and no real forecast — every value is generated on-device. Do not use it for real decisions.

## Features
- Built-in list of 26 cities (India + world), each with a typical base temperature, climate type, and rain bias.
- Search with live suggestions; unknown or empty searches produce clear error messages (no fake results).
- Deterministic seeded simulation: the same city on the same day always shows the same simulated weather; it changes day to day like a real forecast would.
- Current conditions (temperature, condition, humidity, wind, UV, rain chance), hourly temperature canvas chart with text equivalent, and a 7-day forecast.
- °C/°F unit toggle converting every displayed temperature; last city and unit persist in `localStorage`.
- Quick-pick city chips.

## How to run
Open `index.html` in any browser (works from `file://`). No server, API key, or internet needed.

## Tech
One self-contained HTML file: inline CSS, vanilla JavaScript, canvas chart, inline SVG logo, `localStorage` only. No CDN, external assets, APIs, or network calls.

## Honest limits
- All weather is simulated from per-city climate averages plus seeded randomness — it is not measured or forecast data and will not match the real sky.
- Only the 26 built-in cities exist; there is no geolocation or free-form place lookup.
- UV/humidity/wind are plausible simulated ranges, not observations.

Built by MITHAIGHAR TOUFIQ
