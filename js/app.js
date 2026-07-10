// App controller — state, event wiring, and coordination.

const app = (() => {
  const state = {
    city: null,
    unit: localStorage.getItem('wn_unit') || 'metric',
    theme: localStorage.getItem('wn_theme') || 'light',
  };

  function init() {
    applyTheme(state.theme);
    syncUnitButtons();

    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('cityInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') handleSearch();
    });
    document.getElementById('locationBtn').addEventListener('click', handleLocation);
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('celsiusBtn').addEventListener('click', () => setUnit('metric'));
    document.getElementById('fahrenheitBtn').addEventListener('click', () => setUnit('imperial'));
    document.getElementById('favoriteBtn').addEventListener('click', handleFavToggle);
    document.getElementById('retryBtn').addEventListener('click', () => {
      if (state.city) loadWeather(state.city);
    });

    refreshSidePanels();

    const defaultCity = localStorage.getItem('wn_lastCity') || 'London';
    loadWeather(defaultCity);
  }

  // --- Search & Location ---

  function handleSearch() {
    const input = document.getElementById('cityInput');
    const city  = input.value.trim();
    if (!city) {
      input.classList.add('shake');
      input.focus();
      setTimeout(() => input.classList.remove('shake'), 400);
      return;
    }
    input.value = '';
    loadWeather(city);
  }

  function handleLocation() {
    if (!navigator.geolocation) {
      showError('Not Supported', 'Your browser does not support geolocation.');
      return;
    }
    showLoading();
    navigator.geolocation.getCurrentPosition(
      pos => loadByCoords(pos.coords.latitude, pos.coords.longitude),
      err => {
        hideLoading();
        const msgs = {
          1: ['Location Denied', 'Please allow location access in your browser settings and try again.'],
          2: ['Location Unavailable', 'Your position could not be determined. Try searching by city name.'],
          3: ['Request Timed Out', 'Location request timed out. Please try again.'],
        };
        const [title, msg] = msgs[err.code] || ['Location Error', 'An unknown error occurred.'];
        showError(title, msg);
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  }

  // --- Data Loading ---

  async function loadWeather(city) {
    if (!isConfigured()) return;
    showLoading();
    try {
      const [weather, forecast] = await Promise.all([
        fetchWeatherByCity(city, state.unit),
        fetchForecastByCity(city, state.unit),
      ]);
      state.city = weather.name;
      localStorage.setItem('wn_lastCity', weather.name);
      saveRecentSearch(weather.name);
      renderAll(weather, forecast);
    } catch (err) {
      hideLoading();
      handleApiError(err, city);
    }
  }

  async function loadByCoords(lat, lon) {
    if (!isConfigured()) return;
    try {
      const [weather, forecast] = await Promise.all([
        fetchWeatherByCoords(lat, lon, state.unit),
        fetchForecastByCoords(lat, lon, state.unit),
      ]);
      state.city = weather.name;
      localStorage.setItem('wn_lastCity', weather.name);
      saveRecentSearch(weather.name);
      renderAll(weather, forecast);
    } catch (err) {
      hideLoading();
      showError('Weather Unavailable', 'Could not fetch weather for your location. Please try searching instead.');
    }
  }

  // --- Rendering ---

  function renderAll(weather, forecast) {
    renderCurrentWeather(weather, state.unit);
    renderInsight(weather);
    renderHourly(forecast, state.unit);
    renderDaily(forecast, state.unit);
    updateBackground(weather);
    updateFavButton(weather.name);
    showWeatherContent();
    refreshSidePanels();
  }

  function refreshSidePanels() {
    renderRecentSearches(getRecentSearches());
    renderFavorites(getFavorites());
  }

  // --- Unit Toggle ---

  function setUnit(unit) {
    if (state.unit === unit) return;
    state.unit = unit;
    localStorage.setItem('wn_unit', unit);
    syncUnitButtons();
    if (state.city) loadWeather(state.city);
  }

  function syncUnitButtons() {
    const c = document.getElementById('celsiusBtn');
    const f = document.getElementById('fahrenheitBtn');
    c.classList.toggle('active', state.unit === 'metric');
    f.classList.toggle('active', state.unit === 'imperial');
    c.setAttribute('aria-pressed', String(state.unit === 'metric'));
    f.setAttribute('aria-pressed', String(state.unit === 'imperial'));
  }

  // --- Theme ---

  function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('wn_theme', state.theme);
    applyTheme(state.theme);
  }

  function applyTheme(theme) {
    document.body.setAttribute('data-theme', theme);
  }

  // --- Favorites ---

  function handleFavToggle() {
    if (!state.city) return;
    toggleFavorite(state.city);
    updateFavButton(state.city);
    renderFavorites(getFavorites());
  }

  function removeFavorite(city) {
    if (isFavorite(city)) toggleFavorite(city);
    if (state.city && state.city.toLowerCase() === city.toLowerCase()) {
      updateFavButton(state.city);
    }
    renderFavorites(getFavorites());
  }

  // --- Recents ---

  function clearRecent() {
    clearRecentSearches();
    renderRecentSearches([]);
  }

  // --- Error handling ---

  function handleApiError(err, city) {
    if (err.status === 404) {
      showError('City Not Found', `"${city}" could not be found. Please check the spelling and try again.`);
    } else if (err.status === 401) {
      showError('Invalid API Key', 'Your OpenWeatherMap API key is invalid. Please check js/config.js.');
    } else if (err.status === 429) {
      showError('Rate Limit Reached', 'Too many requests. Please wait a moment and try again.');
    } else if (!navigator.onLine || err.message === 'Failed to fetch') {
      showError('No Internet Connection', 'Please check your connection and try again.');
    } else {
      showError('Unexpected Error', err.message || 'Something went wrong. Please try again.');
    }
  }

  function isConfigured() {
    if (typeof CONFIG === 'undefined' || !CONFIG.API_KEY || CONFIG.API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY') {
      showError(
        'API Key Required',
        'Please add your OpenWeatherMap API key to js/config.js. You can get a free key at openweathermap.org/api'
      );
      return false;
    }
    return true;
  }

  // Public API for inline onclick handlers in ui.js
  return { init, loadWeather, clearRecent, removeFavorite };
})();

document.addEventListener('DOMContentLoaded', app.init);
