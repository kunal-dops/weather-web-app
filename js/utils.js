// Pure utility functions — no DOM access, no side effects.

function formatTime(unixTs, tzOffsetSeconds) {
  const d = new Date((unixTs + tzOffsetSeconds) * 1000);
  let h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

function formatHour(unixTs, tzOffsetSeconds) {
  const d = new Date((unixTs + tzOffsetSeconds) * 1000);
  let h = d.getUTCHours();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h} ${ampm}`;
}

function formatDateTime(unixTs, tzOffsetSeconds) {
  const d = new Date((unixTs + tzOffsetSeconds) * 1000);
  return d.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function getWindDirection(deg) {
  if (deg == null) return '';
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
}

function capitalizeWords(str) {
  return str.replace(/\b\w/g, c => c.toUpperCase());
}

function isNight(dt, sunrise, sunset) {
  return dt < sunrise || dt > sunset;
}

function getWeatherBgClass(id, night) {
  if (night) return 'bg-clear-night';
  if (id >= 200 && id < 300) return 'bg-thunderstorm';
  if (id >= 300 && id < 400) return 'bg-drizzle';
  if (id >= 500 && id < 600) return 'bg-rain';
  if (id >= 600 && id < 700) return 'bg-snow';
  if (id >= 700 && id < 800) return 'bg-mist';
  if (id === 800) return 'bg-clear-day';
  if (id >= 801 && id <= 804) return night ? 'bg-clouds-night' : 'bg-clouds-day';
  return 'bg-default';
}

function getWeatherInsight(data) {
  const id   = data.weather[0].id;
  const temp = data.main.temp;
  const wind = data.wind.speed;
  const hum  = data.main.humidity;

  if (id >= 200 && id < 300) return { icon: '⛈️', text: 'Severe thunderstorm warning. Stay indoors and away from windows.' };
  if (id >= 300 && id < 400) return { icon: '🌂', text: 'Light drizzle expected. A compact umbrella should do the trick.' };
  if (id >= 500 && id < 600) {
    if (id >= 502) return { icon: '🌧️', text: 'Heavy rain. Avoid flooded areas and drive carefully.' };
    return { icon: '☔', text: 'Rainy day. Grab your umbrella and waterproof footwear!' };
  }
  if (id >= 600 && id < 700) return { icon: '🧤', text: 'Snowy conditions. Bundle up in warm layers and allow extra travel time.' };
  if (id === 741 || id === 701) return { icon: '🌫️', text: 'Foggy. Drive with headlights on and maintain safe following distances.' };
  if (id >= 700 && id < 800) return { icon: '🌬️', text: 'Reduced visibility. Stay cautious and check local advisories.' };

  if (id === 800) {
    if (temp > 38) return { icon: '🥵', text: 'Extreme heat alert! Stay cool indoors, drink plenty of water, and avoid direct sunlight.' };
    if (temp > 30) return { icon: '☀️', text: 'Hot and sunny day. Apply sunscreen, stay hydrated, and seek shade midday.' };
    if (temp > 20) return { icon: '😎', text: 'Beautiful clear day! Perfect for outdoor activities — enjoy the sunshine.' };
    if (temp > 10) return { icon: '🧥', text: 'Clear skies but a little chilly. A light jacket is all you need.' };
    return { icon: '🥶', text: 'Cold and clear. Dress in warm layers and cover exposed skin.' };
  }

  // Cloudy
  if (wind > 10) return { icon: '🍃', text: 'Windy and overcast. Secure loose items and wear a windproof layer.' };
  if (hum > 85)  return { icon: '😮‍💨', text: 'Humid and cloudy. It may feel muggy — stay comfortable and hydrated.' };
  if (temp > 22) return { icon: '⛅', text: 'Warm and partly cloudy — a pleasant day to be outside.' };
  if (temp > 10) return { icon: '🌥️', text: 'Mild and overcast. Good conditions for a walk — bring a light layer.' };
  return { icon: '🧣', text: 'Cold and cloudy. Stay warm with a good coat and scarf.' };
}

// --- LocalStorage helpers ---

function getRecentSearches() {
  try { return JSON.parse(localStorage.getItem('wn_recent') || '[]'); }
  catch { return []; }
}

function saveRecentSearch(city) {
  const list = getRecentSearches().filter(s => s.toLowerCase() !== city.toLowerCase());
  list.unshift(city);
  localStorage.setItem('wn_recent', JSON.stringify(list.slice(0, 6)));
}

function clearRecentSearches() {
  localStorage.removeItem('wn_recent');
}

function getFavorites() {
  try { return JSON.parse(localStorage.getItem('wn_favs') || '[]'); }
  catch { return []; }
}

function isFavorite(city) {
  return getFavorites().some(f => f.toLowerCase() === city.toLowerCase());
}

function toggleFavorite(city) {
  const favs = getFavorites();
  const idx  = favs.findIndex(f => f.toLowerCase() === city.toLowerCase());
  if (idx >= 0) {
    favs.splice(idx, 1);
  } else {
    favs.push(city);
  }
  localStorage.setItem('wn_favs', JSON.stringify(favs));
  return idx < 0; // true = added, false = removed
}

// Groups forecast list into daily buckets for the 5-day display.
function processDailyForecast(list, tzOffsetSeconds) {
  const days = {};

  list.forEach(item => {
    const localDate = new Date((item.dt + tzOffsetSeconds) * 1000);
    const key = localDate.toISOString().slice(0, 10);

    if (!days[key]) {
      days[key] = {
        dayName: localDate.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        temps: [],
        icons: {},
        descs: {},
      };
    }

    days[key].temps.push(item.main.temp);

    const icon = item.weather[0].icon.replace('n', 'd');
    days[key].icons[icon] = (days[key].icons[icon] || 0) + 1;

    const desc = item.weather[0].description;
    days[key].descs[desc] = (days[key].descs[desc] || 0) + 1;
  });

  return Object.entries(days).slice(0, 5).map(([, day]) => ({
    dayName: day.dayName,
    maxTemp: Math.max(...day.temps),
    minTemp: Math.min(...day.temps),
    icon: Object.entries(day.icons).sort((a, b) => b[1] - a[1])[0][0],
    description: Object.entries(day.descs).sort((a, b) => b[1] - a[1])[0][0],
  }));
}
