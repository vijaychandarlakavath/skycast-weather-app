# SkyCast — Real-Time Weather Application

A responsive weather dashboard built with HTML, CSS and vanilla JavaScript. It uses the Open-Meteo Geocoding and Forecast APIs, so no API key is required.

## Features
- Search for cities worldwide
- Current conditions and weather insights
- 24-hour hourly outlook and 7-day forecast
- Browser geolocation (permission required)
- Celsius/Fahrenheit toggle
- Responsive layout, loading states and error handling

## Run locally
1. Extract the ZIP.
2. Open `index.html` in a browser, or run a local server (recommended):
   - VS Code: use the Live Server extension
   - Python: `python -m http.server 8000`
3. Visit `http://localhost:8000`.

## Deploy free with GitHub Pages
1. Create a GitHub repository named `skycast-weather-app`.
2. Upload `index.html`, `style.css`, and `script.js` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. After GitHub Pages publishes the site, copy the generated `https://<username>.github.io/skycast-weather-app/` URL into your resume.

## APIs
- Geocoding: https://geocoding-api.open-meteo.com/v1/search
- Forecast: https://api.open-meteo.com/v1/forecast
- Weather data: Open-Meteo (https://open-meteo.com/)

## Resume entry
**Real-Time Weather Application | HTML, CSS, JavaScript, REST API**
- Developed a responsive weather dashboard using the Open-Meteo REST API to display live weather conditions and forecasts.
- Implemented city search, geolocation, hourly and 7-day forecasts, and Celsius/Fahrenheit conversion.
- Added dynamic UI rendering, loading states, and graceful error handling for invalid locations and API failures.
