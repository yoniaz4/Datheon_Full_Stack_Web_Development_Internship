# Weather Dashboard

**Live demo:** https://YOUR-WEATHER-SITE.netlify.app

Search any city to get live weather and a 5-day forecast.

## Features
- Current temperature, conditions with dynamic icons, humidity, wind speed and pressure
- 5-day forecast cards (high and low per day)
- Background gradient changes for sunny, cloudy, rainy, snowy, misty and night
- Loading spinner and clear errors for unknown cities, invalid keys and network failure
- °C / °F toggle and the last city is remembered
- Responsive, mobile-first layout

## Tech
JavaScript (async/await, Fetch API), OpenWeatherMap API, CSS Flexbox and Grid

## Run locally
1. Get a free key at https://openweathermap.org/api
2. Copy `config.example.js` to `config.js` and paste your key
3. Open `index.html` with VS Code Live Server

`config.js` is git-ignored so the key is never committed.
