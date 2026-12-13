# Live Forecast

A lightweight weather dashboard built with plain HTML, CSS, and JavaScript. This repository is the standalone frontend project from the `live forecast` folder; it is separate from the Python weather project.

## Features

- Search by city, district, or state, or use browser geolocation.
- Current conditions, humidity, wind, visibility, UV, and air quality.
- 24-hour and 5-day forecast views with an embedded rain radar.
- Weather-based outing guidance, saved favourite cities, theme toggle, voice summary, and WhatsApp sharing.
- Responsive glass-style interface with a live clock.

## Run locally

Open `index.html` in a browser or serve this directory with any static web server, for example:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## API key setup

The app uses the OpenWeather Current Weather, 5 Day / 3 Hour Forecast, UV Index, and Air Pollution APIs. Create an API key with OpenWeather and enter it under **Weather API setup** in the app. The key is saved in the current browser's local storage and is not included in this repository. A browser-based app necessarily sends that key to OpenWeather with requests; use a key with appropriate restrictions and usage limits. Never commit a live key.

Some OpenWeather endpoints may require an eligible plan or active API access. If an individual data card is unavailable, the rest of the dashboard may still work.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and weather setup panel |
| `style.css` | Responsive interface and light/dark themes |
| `script.js` | OpenWeather requests, forecasts, radar, favorites, and interactions |

## Data flow

![Frontend architecture](docs/architecture.svg)

## Notes

This is a frontend project with no Python backend. Weather values and alerts are informational and can be delayed or unavailable; use official local sources for emergency decisions.
