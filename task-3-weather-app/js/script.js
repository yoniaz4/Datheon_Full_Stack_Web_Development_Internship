// Weather Dashboard: OpenWeatherMap current weather + 5-day forecast
const BASE = 'https://api.openweathermap.org/data/2.5';
let units = 'metric';   // 'metric' = °C, 'imperial' = °F
let lastCity = '';

const $ = (id) => document.getElementById(id);

// ---------- UI helpers ----------
const setLoading = (on) => { $('spinner').hidden = !on; };
const hideError = () => { $('error').hidden = true; };
function showError(msg) {
  $('error').textContent = msg;
  $('error').hidden = false;
  $('weather').hidden = true;
  $('hint').hidden = true;
}

// ---------- API ----------
async function fetchJson(path, city) {
  const url = `${BASE}/${path}?q=${encodeURIComponent(city)}&units=${units}&appid=${API_KEY}`;
  const res = await fetch(url);
  if (res.status === 404) throw new Error(`City "${city}" was not found. Check the spelling and try again.`);
  if (res.status === 401) throw new Error('The API key is invalid or not active yet. New keys can take up to 2 hours to activate.');
  if (res.status === 429) throw new Error('Too many requests. Wait a minute and try again.');
  if (!res.ok) throw new Error(`The weather service returned an error (${res.status}). Try again later.`);
  return res.json();
}

async function search(city) {
  city = city.trim();
  if (!city) return showError('Type a city name first.');
  if (typeof API_KEY === 'undefined') return showError('Missing config.js. Copy config.example.js to config.js and add your API key.');

  hideError();
  setLoading(true);
  try {
    const [current, forecast] = await Promise.all([
      fetchJson('weather', city),
      fetchJson('forecast', city)
    ]);
    lastCity = current.name;
    try { localStorage.setItem('lastCity', lastCity); } catch (e) {}
    render(current, forecast);
  } catch (err) {
    // fetch() throws a TypeError when the network is down
    showError(err instanceof TypeError ? 'Network problem. Check your internet connection and try again.' : err.message);
  } finally {
    setLoading(false);
  }
}

// ---------- Rendering ----------
const iconUrl = (code) => `https://openweathermap.org/img/wn/${code}@2x.png`;
const unitSymbol = () => (units === 'metric' ? '°C' : '°F');

function render(c, f) {
  const w = c.weather[0];
  $('city').textContent = `${c.name}, ${c.sys.country}`;
  $('desc').textContent = w.description;
  $('temp').textContent = `${Math.round(c.main.temp)}${unitSymbol()}`;
  $('feels').textContent = `Feels like ${Math.round(c.main.feels_like)}${unitSymbol()}`;
  $('icon').src = iconUrl(w.icon);
  $('icon').alt = w.description;
  $('humidity').textContent = `${c.main.humidity}%`;
  $('wind').textContent = units === 'metric'
    ? `${Math.round(c.wind.speed * 3.6)} km/h`   // API gives m/s in metric
    : `${Math.round(c.wind.speed)} mph`;
  $('pressure').textContent = `${c.main.pressure} hPa`;

  setBackground(c);

  $('forecast').innerHTML = dailyForecast(f.list, f.city.timezone).map((d, i) => `
    <div class="day">
      <p>${i === 0 ? 'Today' : d.label}</p>
      <img src="${iconUrl(d.icon)}" alt="${d.main}" width="56" height="56">
      <p class="hi">${Math.round(d.max)}°</p>
      <p class="lo">${Math.round(d.min)}°</p>
    </div>`).join('');

  $('hint').hidden = true;
  $('weather').hidden = false;
}

// The forecast API returns one entry every 3 hours: group them into days
function dailyForecast(list, tzOffset) {
  const days = {};
  list.forEach((item) => {
    const local = new Date((item.dt + tzOffset) * 1000);   // shift to the city's own time
    const key = local.toISOString().slice(0, 10);
    (days[key] = days[key] || []).push({ ...item, hour: local.getUTCHours() });
  });

  return Object.entries(days).slice(0, 5).map(([date, items]) => {
    const midday = items.reduce((a, b) => (Math.abs(b.hour - 12) < Math.abs(a.hour - 12) ? b : a));
    return {
      label: new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
      min: Math.min(...items.map((i) => i.main.temp_min)),
      max: Math.max(...items.map((i) => i.main.temp_max)),
      icon: midday.weather[0].icon.replace('n', 'd'),
      main: midday.weather[0].main
    };
  });
}

// Pick the background: night first, then rain, clouds, snow, mist, otherwise sunny
function setBackground(c) {
  const main = c.weather[0].main.toLowerCase();
  const isNight = c.dt < c.sys.sunrise || c.dt > c.sys.sunset;
  let cls = 'clear-day';
  if (isNight) cls = 'night';
  else if (['rain', 'drizzle', 'thunderstorm'].includes(main)) cls = 'rain';
  else if (main === 'clouds') cls = 'clouds';
  else if (main === 'snow') cls = 'snow';
  else if (['mist', 'fog', 'haze', 'smoke', 'dust', 'sand'].includes(main)) cls = 'mist';
  document.body.className = cls;
}

// ---------- Events ----------
$('search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  search($('city-input').value);
});

$('unit-btn').addEventListener('click', () => {
  units = units === 'metric' ? 'imperial' : 'metric';
  $('unit-btn').textContent = unitSymbol();
  if (lastCity) search(lastCity);   // reload in the new unit
});

// Reload the last searched city on page load
try {
  const saved = localStorage.getItem('lastCity');
  if (saved) { $('city-input').value = saved; search(saved); }
} catch (e) {}
