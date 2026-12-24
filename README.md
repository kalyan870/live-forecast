<div align="center">

# Live Forecast

### Weather, at a glance.

**A responsive HTML, CSS, and JavaScript dashboard for current conditions, forecasts, air quality, and rain radar.**

[Open live app](https://kalyan-live-forecast.vercel.app/) | [OpenWeather](https://openweathermap.org/api) · [Run locally](#run-locally) · [Configure the API key](#configure-openweather)

</div>

## Live preview

![Live screenshot of Live Forecast](docs/screenshots/live-preview.png)

[Open the live app →](https://kalyan-live-forecast.vercel.app/)

## Live application output

![Live Forecast dashboard showing current conditions, UV and air quality, hourly and five-day forecasts, and the rain radar area](docs/screenshots/live-forecast-output.jpg)

![Live Forecast frontend data flow](docs/architecture.svg)

## What it includes

- Search by city, district, and state through OpenWeather's direct geocoding endpoint, or request browser location.
- Current temperature, feels-like temperature, humidity, wind, visibility, sunrise, and sunset.
- UV index from Open-Meteo, plus air-quality data from OpenWeather.
- An hourly forecast, five-day outlook, and embedded Windy rain radar.
- A time-based forecast comparison, saved places, theme preference, voice summary, and WhatsApp sharing.
- Responsive layouts, keyboard focus states, reduced-motion support, and screen-reader status announcements.

## Run locally

This is a static frontend with no build step and no Python application backend. From the project directory, start any static web server. For example:

```bash
python -m http.server 8000
```

Open <http://localhost:8000>. Use `localhost` when testing browser geolocation; opening the file directly may block browser API requests.

## Configure OpenWeather

1. Create an OpenWeather API key and ensure the required API products are enabled for your account.
2. Open **Weather API setup** in the page.
3. Paste the key and choose **Save key**.

For local development, copy `config.example.json` to `config.local.json` and set `openWeatherApiKey`. The local config file is ignored by Git. You can also enter the key in the page setup panel, which stores it in this browser's local storage.

The key is stored in this browser's local storage and is sent directly to OpenWeather for API requests. It is not included in this repository. A static client-side app cannot keep an API key secret from its browser user; use a key intended for client use, configure provider restrictions and usage limits where available, and rotate any key that was previously committed or shared. Remove it from local storage to clear it from this browser.

OpenWeather plan access can vary by endpoint. If air quality or another feed is unavailable, that section may show an unavailable state while the rest of the app continues to work. UV data comes from Open-Meteo's free API, which its terms restrict to non-commercial use and require CC BY 4.0 attribution. The page links to Open-Meteo in its footer; use an appropriate paid/commercial data plan before using this app commercially.

## Project map

```text
.
├── index.html              # Accessible page structure
├── style.css               # Original app styling
├── polish.css              # Responsive design system and theme refinements
├── script.js               # API requests and app interactions
├── docs/
│   └── architecture.svg    # Frontend and service flow
└── README.md
```

## Data and privacy

Search queries, coordinates, and the API key are sent to OpenWeather. Coordinates are sent to Open-Meteo for UV data. Browser geolocation is requested only when you choose **Use my location**. Theme, saved places, and the API key are held in local storage on the current browser. The project has no app server, account system, or analytics integration.

## Forecast limitations

Weather feeds can be delayed, incomplete, or unavailable. The outing planner compares the selected time with the nearest forecast interval; it is informational and cannot guarantee safety. Follow local authorities for severe weather and emergency decisions.

## Main services

- [OpenWeather Current Weather](https://openweathermap.org/current)
- [OpenWeather Geocoding](https://openweathermap.org/api/geocoding-api)
- [OpenWeather 5 Day / 3 Hour Forecast](https://openweathermap.org/forecast5)
- [OpenWeather Air Pollution](https://openweathermap.org/api/air-pollution)
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)
- [Windy](https://www.windy.com/)
