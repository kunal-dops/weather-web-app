// All DOM rendering functions. Pure UI — no fetch, no state.

function showLoading() {
  document.getElementById('loadingSkeleton').classList.remove('hidden');
  document.getElementById('weatherContent').classList.add('hidden');
  document.getElementById('errorState').classList.add('hidden');
}

function hideLoading() {
  document.getElementById('loadingSkeleton').classList.add('hidden');
}

function showError(title, message) {
  document.getElementById('loadingSkeleton').classList.add('hidden');
  document.getElementById('weatherContent').classList.add('hidden');
  document.getElementById('errorState').classList.remove('hidden');
  document.getElementById('errorTitle').textContent = title;
  document.getElementById('errorMessage').textContent = message;
}

function showWeatherContent() {
  document.getElementById('errorState').classList.add('hidden');
  document.getElementById('loadingSkeleton').classList.add('hidden');
  const content = document.getElementById('weatherContent');
  content.classList.remove('hidden');
  // Trigger animation
  content.classList.remove('visible');
  void content.offsetWidth; // reflow
  content.classList.add('visible');
}

function renderCurrentWeather(data, unit) {
  const sym = unit === 'metric' ? '°C' : '°F';
  const windUnit = unit === 'metric' ? 'm/s' : 'mph';

  document.getElementById('cityName').textContent = data.name;
  document.getElementById('countryName').textContent = data.sys.country;
  document.getElementById('currentDate').textContent = formatDateTime(data.dt, data.timezone);
  document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}${sym}`;
  document.getElementById('feelsLike').textContent = `Feels like ${Math.round(data.main.feels_like)}${sym}`;
  document.getElementById('weatherDesc').textContent = capitalizeWords(data.weather[0].description);

  const icon = document.getElementById('weatherIcon');
  icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
  icon.alt = data.weather[0].description;

  // Details
  document.getElementById('humidity').textContent = `${data.main.humidity}%`;
  document.getElementById('windSpeed').textContent =
    `${data.wind.speed} ${windUnit} ${getWindDirection(data.wind.deg)}`;
  document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
  document.getElementById('visibility').textContent = data.visibility != null
    ? `${(data.visibility / 1000).toFixed(1)} km`
    : 'N/A';
  document.getElementById('sunrise').textContent = formatTime(data.sys.sunrise, data.timezone);
  document.getElementById('sunset').textContent  = formatTime(data.sys.sunset,  data.timezone);
}

function renderInsight(data) {
  const { icon, text } = getWeatherInsight(data);
  document.getElementById('insightIcon').textContent = icon;
  document.getElementById('insightText').textContent = text;
}

function renderHourly(forecastData, unit) {
  const sym = unit === 'metric' ? '°C' : '°F';
  const tz  = forecastData.city.timezone;
  const items = forecastData.list.slice(0, 8); // next 24 h at 3-h intervals

  document.getElementById('hourlyForecast').innerHTML = items.map((item, i) => {
    const pop = item.pop > 0 ? `${Math.round(item.pop * 100)}%` : '';
    return `
      <div class="hourly-item${i === 0 ? ' current-hour' : ''}" role="listitem">
        <span class="hourly-time">${i === 0 ? 'Now' : formatHour(item.dt, tz)}</span>
        <img class="hourly-icon" src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png"
             alt="${item.weather[0].description}" loading="lazy">
        <span class="hourly-temp">${Math.round(item.main.temp)}${sym}</span>
        <span class="hourly-pop">${pop}</span>
      </div>`;
  }).join('');
}

function renderDaily(forecastData, unit) {
  const sym  = unit === 'metric' ? '°C' : '°F';
  const tz   = forecastData.city.timezone;
  const days = processDailyForecast(forecastData.list, tz);

  document.getElementById('dailyForecast').innerHTML = days.map((day, i) => `
    <div class="daily-item" role="listitem">
      <span class="daily-day">${i === 0 ? 'Today' : day.dayName}</span>
      <img class="daily-icon"
           src="https://openweathermap.org/img/wn/${day.icon}@2x.png"
           alt="${day.description}" loading="lazy">
      <span class="daily-desc">${capitalizeWords(day.description)}</span>
      <div class="daily-temps">
        <span class="daily-high">${Math.round(day.maxTemp)}${sym}</span>
        <span class="temp-divider">/</span>
        <span class="daily-low">${Math.round(day.minTemp)}${sym}</span>
      </div>
    </div>`
  ).join('');
}

function updateBackground(weatherData) {
  const id    = weatherData.weather[0].id;
  const night = isNight(weatherData.dt, weatherData.sys.sunrise, weatherData.sys.sunset);
  const cls   = getWeatherBgClass(id, night);
  const layer = document.getElementById('bgLayer');
  layer.className = `bg-layer ${cls}`;
}

function renderRecentSearches(searches) {
  const el = document.getElementById('recentSearches');
  if (!searches.length) { el.innerHTML = ''; return; }

  el.innerHTML =
    `<span class="recent-label">Recent:</span>` +
    searches.map(city =>
      `<button class="recent-chip" onclick="app.loadWeather('${escapeHtml(city)}')">${escapeHtml(city)}</button>`
    ).join('') +
    `<button class="recent-clear" onclick="app.clearRecent()">Clear</button>`;
}

function renderFavorites(favorites) {
  const section = document.getElementById('favoritesSection');
  const list    = document.getElementById('favoritesList');

  if (!favorites.length) { section.classList.add('hidden'); return; }
  section.classList.remove('hidden');

  list.innerHTML = favorites.map(city => `
    <div class="favorite-chip" role="listitem">
      <button style="background:none;border:none;cursor:pointer;color:inherit;font-family:inherit;font-size:inherit;font-weight:inherit;display:flex;align-items:center;gap:6px;"
              onclick="app.loadWeather('${escapeHtml(city)}')">
        📍 ${escapeHtml(city)}
      </button>
      <button class="remove-fav" aria-label="Remove ${escapeHtml(city)} from favorites"
              onclick="app.removeFavorite('${escapeHtml(city)}')">×</button>
    </div>`
  ).join('');
}

function updateFavButton(city) {
  const fav  = isFavorite(city);
  const btn  = document.getElementById('favoriteBtn');
  document.getElementById('favIcon').textContent = fav ? '★' : '☆';
  document.getElementById('favText').textContent = fav ? 'Saved' : 'Save';
  btn.classList.toggle('favorited', fav);
  btn.setAttribute('aria-pressed', String(fav));
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c =>
    ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])
  );
}
