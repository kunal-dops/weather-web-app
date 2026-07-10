// All OpenWeatherMap API calls live here.

async function apiFetch(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

function weatherUrl(params) {
  const qs = new URLSearchParams({ ...params, appid: CONFIG.API_KEY });
  return `${CONFIG.BASE_URL}/weather?${qs}`;
}

function forecastUrl(params) {
  const qs = new URLSearchParams({ ...params, appid: CONFIG.API_KEY });
  return `${CONFIG.BASE_URL}/forecast?${qs}`;
}

async function fetchWeatherByCity(city, units = 'metric') {
  return apiFetch(weatherUrl({ q: city, units }));
}

async function fetchForecastByCity(city, units = 'metric') {
  return apiFetch(forecastUrl({ q: city, units }));
}

async function fetchWeatherByCoords(lat, lon, units = 'metric') {
  return apiFetch(weatherUrl({ lat, lon, units }));
}

async function fetchForecastByCoords(lat, lon, units = 'metric') {
  return apiFetch(forecastUrl({ lat, lon, units }));
}
