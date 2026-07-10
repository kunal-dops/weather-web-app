# WeatherNow — Live Weather Dashboard

A modern, production-ready weather application that delivers real-time conditions, hourly forecasts, and 5-day outlooks in a beautiful glassmorphism interface. Built with vanilla JavaScript — no frameworks, no build tools, just fast and clean code.

---

## Features

- **Current Weather** — Temperature, feels-like, condition, weather icon
- **Full Details** — Humidity, wind speed & direction, pressure, visibility, sunrise & sunset
- **24-Hour Forecast** — Scrollable hourly cards for the next 24 hours
- **5-Day Forecast** — Daily high/low temperatures with condition icons
- **Smart Insights** — Contextual weather tips (e.g. "Carry an umbrella", "Apply sunscreen")
- **Geolocation** — One-click weather for your current location
- **City Search** — Instant search for any city worldwide
- **Recent Searches** — Quickly re-visit previously searched cities
- **Saved Locations** — Pin favourite cities for fast access (persisted in localStorage)
- **°C / °F Toggle** — Switch temperature units at any time
- **Dark / Light Mode** — Full theme support, preference remembered
- **Dynamic Backgrounds** — Background gradient changes to match weather conditions (rain, snow, thunderstorm, clear day/night, etc.)
- **Responsive Design** — Works on all screen sizes from 320 px up
- **Skeleton Loading** — Smooth animated placeholders while data loads
- **Error Handling** — Clear messages for city-not-found, no internet, invalid key, rate limits

---

## Tech Stack

| Layer      | Technology                            |
|------------|---------------------------------------|
| Frontend   | HTML5, CSS3 (Custom Properties, Grid, Flexbox), Vanilla JavaScript (ES6+) |
| API        | OpenWeatherMap (Current Weather + 5-Day Forecast) |
| Fonts       | Inter — Google Fonts                 |
| Storage    | localStorage (preferences, recents, favourites) |
| Build      | None — open `index.html` directly or serve with any static server |

---

## Screenshots

> Add screenshots here after deployment.

| Dashboard (Light) | Dashboard (Dark) |
|---|---|
| ![Light Mode](screenshots/light.png) | ![Dark Mode](screenshots/dark.png) |

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-username/weather-web-app.git
cd weather-web-app
```

### 2. Get a free API key

1. Sign up at [openweathermap.org](https://openweathermap.org/api)
2. Navigate to **API Keys** in your account dashboard
3. Copy your key (it activates within ~2 hours of account creation)

### 3. Configure the API key

```bash
cp js/config.example.js js/config.js
```

Open `js/config.js` and replace the placeholder:

```js
const CONFIG = {
  API_KEY: 'paste_your_key_here',   // ← your real key
  BASE_URL: 'https://api.openweathermap.org/data/2.5',
};
```

### 4. Run the app

Open `index.html` directly in your browser — or serve it with a local server for the best experience:

```bash
# Python
python -m http.server 8080

# Node (npx)
npx serve .

# VS Code — use the Live Server extension
```

Then visit `http://localhost:8080`.

---

## Environment Variables

This is a pure client-side app — there is no `.env` file. The API key lives in `js/config.js`, which is excluded from version control via `.gitignore`.

| Variable | Description |
|----------|-------------|
| `CONFIG.API_KEY` | Your OpenWeatherMap API key |
| `CONFIG.BASE_URL` | API base URL (no need to change) |

> **Security note:** Because this is a client-side app, the API key is visible in the browser. For production use, proxy API calls through a small backend or serverless function to keep the key private.

---

## Folder Structure

```
weather-web-app/
├── index.html              # App entry point
├── css/
│   └── style.css           # All styles (CSS variables, glassmorphism, responsive)
├── js/
│   ├── config.js           # ← Your API key (git-ignored)
│   ├── config.example.js   # Template — commit this, not config.js
│   ├── utils.js            # Pure helpers: time formatting, insights, localStorage
│   ├── api.js              # OpenWeatherMap fetch wrappers
│   ├── ui.js               # DOM rendering (no state or fetch)
│   └── app.js              # App controller: state, events, orchestration
├── .gitignore
└── README.md
```

---

## API Usage

Two OpenWeatherMap endpoints are used:

### Current Weather
```
GET /data/2.5/weather?q={city}&appid={key}&units=metric
GET /data/2.5/weather?lat={lat}&lon={lon}&appid={key}&units=metric
```

Returns: temperature, feels-like, humidity, pressure, visibility, wind, sunrise/sunset, weather condition code + icon.

### 5-Day Forecast (3-hour intervals)
```
GET /data/2.5/forecast?q={city}&appid={key}&units=metric
```

Returns: 40 data points × 3 hours = 5 days. The app slices the first 8 for the 24-hour view and groups the rest by local date for the 5-day view.

Both requests fire in parallel with `Promise.all` so the UI updates in a single pass.

---

## Future Enhancements

- [ ] Air quality index (AQI) via OpenWeatherMap Air Pollution API
- [ ] UV index display
- [ ] Weather maps / radar overlay
- [ ] Push notifications for severe weather alerts
- [ ] PWA support (offline caching via Service Worker)
- [ ] Multiple saved locations with background sync
- [ ] Animated weather icons (Lottie)
- [ ] Chart for temperature trend (hourly line graph)
- [ ] Backend proxy to protect the API key in production

---

## Author

**Kunal Narwat**

---

## License

[MIT](LICENSE) — free to use, modify, and distribute.
