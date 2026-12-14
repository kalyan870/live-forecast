// Local development may load a private config.local.json (gitignored).
// The setup panel remains available for deployments and fresh browsers.
let API_KEY = localStorage.getItem('liveForecastApiKey') || '';
const isLocalDevelopment = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const localConfigReady = (isLocalDevelopment
  ? fetch('./config.local.json', { cache: 'no-store' }).then(response => response.ok ? response.json() : {})
  : Promise.resolve({}))
  .catch(() => ({}))
  .then(config => {
    if (config.openWeatherApiKey) API_KEY = config.openWeatherApiKey.trim();
    if (API_KEY) document.getElementById('apiKeyStatus').textContent = 'An API key is configured in this browser.';
  });

const fetchJson = async url => {
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok || (data.cod && Number(data.cod) !== 200)) {
    throw new Error(data.message || `Weather service returned ${response.status}`);
  }
  return data;
};

document.getElementById('citySearchForm').addEventListener('submit', event => {
  event.preventDefault();
  searchFlexibleLocation();
});

document.getElementById('apiKeyForm').addEventListener('submit', event => {
  event.preventDefault();
  saveWeatherApiKey();
});

function saveWeatherApiKey() {
  const input = document.getElementById('apiKeyInput');
  const status = document.getElementById('apiKeyStatus');
  const key = input.value.trim();
  if (!key) {
    status.textContent = 'Enter a key before saving.';
    return;
  }
  API_KEY = key;
  localStorage.setItem('liveForecastApiKey', key);
  input.value = '';
  status.textContent = 'Key saved in this browser. Search for a city to load weather.';
}

let lat = null, lon = null;
let forecastData = null;

// Live Clock + Date
setInterval(() => {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const date = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  document.getElementById('liveClock').innerHTML = `${time}<br><small>${date}</small>`;
}, 1000);

// Theme Toggle
document.getElementById('themeToggle').onclick = () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  localStorage.setItem('liveForecastTheme', isDark ? 'dark' : 'light');
  document.getElementById('themeToggle').setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  document.getElementById('themeToggle').innerHTML = isDark
    ? '<i class="fas fa-sun"></i>'
    : '<i class="fas fa-moon"></i>';
};

if (localStorage.getItem('liveForecastTheme') === 'dark') {
  document.body.classList.add('dark');
  document.getElementById('themeToggle').setAttribute('aria-label', 'Switch to light theme');
  document.getElementById('themeToggle').innerHTML = '<i class="fas fa-sun" aria-hidden="true"></i>';
}

if (API_KEY) {
  document.getElementById('apiKeyStatus').textContent = 'An API key is saved in this browser.';
}

// Search
function searchFlexibleLocation() {
  const city = document.getElementById('city').value.trim();
  const district = document.getElementById('district').value.trim();
  const state = document.getElementById('state').value.trim();
  const q = [city, district, state].filter(Boolean).join(', ') || 'Mumbai';
  loadByCity(q);
}

// Location
function getLocationWeather() {
  if (!API_KEY) {
    document.getElementById('apiKeyStatus').textContent = 'Add your OpenWeather API key above to load forecasts.';
    document.getElementById('apiSettings').open = true;
    return;
  }
  if (!navigator.geolocation) {
    loadByCity("Mumbai");
    return;
  }
  document.getElementById('loading').classList.remove('hidden');
  navigator.geolocation.getCurrentPosition(
    p => {
      lat = p.coords.latitude;
      lon = p.coords.longitude;
      loadAllData();
    },
    () => loadByCity("Mumbai")
  );
}

function loadByCity(city) {
  if (!API_KEY) {
    document.getElementById('apiKeyStatus').textContent = 'Add your OpenWeather API key above to load forecasts.';
    document.querySelector('.api-settings').open = true;
    return;
  }
  document.getElementById('loading').classList.remove('hidden');
  const country = document.getElementById('country').value || 'IN';
  fetchJson(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(`${city},${country}`)}&limit=1&appid=${encodeURIComponent(API_KEY)}`)
    .then(matches => {
      if (!matches.length) throw new Error('Place not found');
      lat = matches[0].lat;
      lon = matches[0].lon;
      loadAllData();
    })
    .catch(error => {
      document.getElementById('loading').textContent = /city not found|not found/i.test(error.message)
        ? 'We could not find that place. Check the spelling and try again.'
        : `Weather could not load: ${error.message}. Check your API key and connection.`;
    });
}

// MAIN
function loadAllData() {
  fetchJson(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`)
    .then(d => {
      document.getElementById('weatherInfo').classList.remove('hidden');
      document.getElementById('currentIcon').innerHTML =
        `<img src="https://openweathermap.org/img/wn/${d.weather[0].icon}@4x.png">`;
      document.getElementById('temp').innerHTML =
        `${Math.round(d.main.temp)}°C<br><small>Feels like ${Math.round(d.main.feels_like)}°C</small>`;
      document.getElementById('minMax').innerHTML =
        `Today: ${Math.round(d.main.temp_min)}° – ${Math.round(d.main.temp_max)}°`;
      document.getElementById('description').textContent = d.weather[0].description;
      document.getElementById('location').innerHTML =
        `${d.name}, ${d.sys.country}<br>
         <small>Sunrise ${new Date(d.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
         • Sunset ${new Date(d.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>`;
      document.getElementById('humidity').textContent = d.main.humidity;
      document.getElementById('wind').textContent = d.wind.speed.toFixed(1);
      document.getElementById('visibility').textContent = (d.visibility / 1000).toFixed(1);

      let uvValue = null;
      let aqiLevel = 1;

      const uvFetch = fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=uv_index&timezone=auto`)
        .then(u => {
          uvValue = u.current.uv_index;
          const c = uvValue < 3 ? "#2ed573" : uvValue < 7 ? "#ffa502" : "#ff4757";
          document.getElementById('uvBadge').innerHTML =
            `<div style="background:${c};">UV Index: ${Number(uvValue).toFixed(1)}</div>`;
        })
        .catch(() => {
          document.getElementById('uvBadge').innerHTML = "UV N/A";
        });

      const aqiFetch = fetchJson(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
        .then(aqi => {
          aqiLevel = aqi.list[0].main.aqi;
          const quality = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
          const colors = ["#2ed573", "#7bed9f", "#ffa502", "#ff6348", "#ff4757"];
          document.getElementById('aqiBadge').innerHTML =
            `<div style="background:${colors[aqiLevel - 1]};">
              Air Quality: ${quality[aqiLevel - 1]}
             </div>`;
        })
        .catch(() => {
          document.getElementById('aqiBadge').innerHTML = "AQI N/A";
        });

      // Clear extra features
      document.getElementById('extraFeatures').innerHTML = '';

      // Wind Direction
      const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
      const deg = d.wind.deg || 0;
      const index = Math.round(deg / 22.5) % 16;
      const windDiv = document.createElement('div');
      windDiv.className = 'extra-feature';
      windDiv.innerHTML = `<strong>🧭 Wind Direction</strong><br>
        <div style="font-size:60px;">${directions[index]} ↑</div>
        Wind from ${directions[index]}`;
      document.getElementById('extraFeatures').appendChild(windDiv);

      // Sunrise & Sunset Bar
      const sunriseTime = new Date(d.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const sunsetTime = new Date(d.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const dayLength = Math.floor((d.sys.sunset - d.sys.sunrise) / 3600) + "h " + Math.floor(((d.sys.sunset - d.sys.sunrise) % 3600) / 60) + "m";
      const sunDiv = document.createElement('div');
      sunDiv.className = 'extra-feature';
      sunDiv.innerHTML = `
        <strong>☀️ Sunrise & Sunset</strong><br>
        <div style="display:flex;align-items:center;justify-content:space-between;margin:15px 0;">
          <span>🌅 ${sunriseTime}</span>
          <div style="flex:1;height:10px;background:rgba(255,255,255,0.3);border-radius:10px;margin:0 15px;">
            <div style="width:60%;height:100%;background:linear-gradient(90deg, #ffe66d, #ff9f43);border-radius:10px;"></div>
          </div>
          <span>🌇 ${sunsetTime}</span>
        </div>
        Day length: ${dayLength}
      `;
      document.getElementById('extraFeatures').appendChild(sunDiv);

      // Weather Alerts
      Promise.all([uvFetch, aqiFetch]).then(() => {
        let alerts = [];
        if (d.main.temp > 40) alerts.push("🔥 Heatwave Alert");
        if (d.main.temp < 5) alerts.push("❄️ Cold Wave Alert");
        if (d.weather[0].main.toLowerCase().includes('thunder')) alerts.push("⚡ Thunderstorm Alert");
        if (d.weather[0].main.toLowerCase().includes('rain') && d.wind.speed > 15) alerts.push("🌧️ Heavy Rain & Wind Alert");
        if (uvValue > 8) alerts.push("☀️ Extreme UV Alert");
        if (aqiLevel > 4) alerts.push("😷 Severe Pollution Alert");

        if (alerts.length > 0) {
          document.getElementById('alertBanner').classList.remove('hidden');
          document.getElementById('alertText').textContent = alerts.join(" • ");

          const alertCard = document.createElement('div');
          alertCard.className = 'extra-feature';
          alertCard.style.background = 'linear-gradient(135deg, #ff4757, #c44569)';
          alertCard.style.color = 'white';
          alertCard.style.border = 'none';
          alertCard.innerHTML = `<strong>🚨 Active Weather Alerts</strong><br>${alerts.join("<br>")}`;
          document.getElementById('extraFeatures').insertBefore(alertCard, document.getElementById('extraFeatures').firstChild);
        } else {
          document.getElementById('alertBanner').classList.add('hidden');
        }
      });

      // Health Cautions
      Promise.all([uvFetch, aqiFetch]).then(() => {
        let cautions = [];
        if (d.main.temp > 35) cautions.push("🔥 Extreme heat — stay indoors, drink plenty of water");
        if (d.main.temp < 10) cautions.push("❄️ Cold weather — wear warm layers");
        if (d.main.humidity > 80) cautions.push("💧 High humidity — may cause discomfort");
        if (d.main.humidity < 30) cautions.push("🏜️ Dry air — use moisturizer");
        if (uvValue > 7) cautions.push("☀️ High UV — apply SPF 50+");
        if (aqiLevel > 3) cautions.push("😷 Poor air quality — limit outdoor time");
        if (d.wind.speed > 12) cautions.push("💨 Strong wind — drive carefully");
        if (d.weather[0].main.toLowerCase().includes('rain')) cautions.push("☔ Rain expected — avoid slippery areas");

        if (cautions.length > 0) {
          const cautionDiv = document.createElement('div');
          cautionDiv.className = 'extra-feature';
          cautionDiv.innerHTML = `<strong>⚠️ Health Cautions</strong><br>${cautions.join("<br>")}`;
          document.getElementById('extraFeatures').appendChild(cautionDiv);
        }
      });

      // Live Rain Radar (Windy.com embed — shows real rain data)
      const windyUrl = `https://embed.windy.com/embed2.html?lat=${lat}&lon=${lon}&detailLat=${lat}&detailLon=${lon}&zoom=9&level=radar&overlay=rain&product=ecmwf&menu=&message=true&marker=true&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=default&metricTemp=°C&radarRange=-1`;
      document.getElementById('windyRadar').src = windyUrl;

      // Forecast
      fetchJson(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`)
        .then(f => {
          forecastData = f.list;
          const forecastStart = new Date(f.list[0].dt * 1000).toISOString().slice(0, 10);
          const forecastEnd = new Date(f.list[f.list.length - 1].dt * 1000).toISOString().slice(0, 10);
          document.getElementById('visitDate').min = forecastStart;
          document.getElementById('visitDate').max = forecastEnd;

          // 24-Hour Forecast
          let h = document.getElementById('hourlyForecast'); h.innerHTML = "";
          f.list.slice(0,8).forEach(i => {
            h.innerHTML += `<div class="hour-card">
              <div>${new Date(i.dt*1000).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div>
              <img src="https://openweathermap.org/img/wn/${i.weather[0].icon}@2x.png">
              <div>${Math.round(i.main.temp)}°</div>
              <div class="rain-chance">${Math.round((i.pop||0)*100)}% rain</div>
            </div>`;
          });

          // 5-Day Forecast
          let days = {}, daily = document.getElementById('dailyForecast'); daily.innerHTML = "";
          f.list.forEach(i => {
            let k = new Date(i.dt*1000).toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short'});
            if (!days[k]) days[k] = {temp: [], icon: {}};
            days[k].temp.push(i.main.temp);
            days[k].icon[i.weather[0].icon] = (days[k].icon[i.weather[0].icon] || 0) + 1;
          });
          Object.keys(days).slice(0,5).forEach(day => {
            let high = Math.round(Math.max(...days[day].temp));
            let low = Math.round(Math.min(...days[day].temp));
            let ic = Object.keys(days[day].icon).sort((a,b)=>days[day].icon[b]-days[day].icon[a])[0];
            daily.innerHTML += `<div class="day-card">
              <div class="day">${day}</div>
              <img src="https://openweathermap.org/img/wn/${ic}@2x.png">
              <div class="temps"><span class="high">${high}°</span> / <span class="low">${low}°</span></div>
            </div>`;
          });

          document.getElementById('loading').classList.add('hidden');
        })
        .catch(error => {
          document.getElementById('loading').textContent = `Forecast could not load: ${error.message}`;
        });
    })
    .catch(error => {
      document.getElementById('loading').classList.remove('hidden');
      document.getElementById('loading').textContent = `Current conditions could not load: ${error.message}`;
    });
}

// Compare a selected date and time with the nearest available forecast.
function checkForecastOutlook() {
  if (!forecastData) {
    document.getElementById('recommendation').textContent = 'Load a forecast first to see the outlook.';
    return;
  }
  let date = document.getElementById('visitDate').value;
  let time = document.getElementById('visitTime').value || "12:00";
  if (!date) {
    document.getElementById('recommendation').textContent = 'Choose a date to see the forecast outlook.';
    document.getElementById('visitDate').focus();
    return;
  }
  let target = new Date(`${date}T${time}:00`).getTime() / 1000;
  document.getElementById('recommendation').innerHTML = "Checking...";
  document.getElementById('recommendation').className = "";
  let closest = forecastData.reduce((a, b) => Math.abs(a.dt - target) < Math.abs(b.dt - target) ? a : b);
  if (target < forecastData[0].dt - 10800 || target > forecastData[forecastData.length - 1].dt + 10800) {
    document.getElementById('recommendation').textContent = 'That time is outside the available five-day forecast. Choose a date within the forecast window.';
    document.getElementById('recommendation').className = 'neutral';
    return;
  }
  let t = Math.round(closest.main.temp);
  let r = Math.round((closest.pop || 0) * 100);
  let desc = closest.weather[0].description.toLowerCase();
  let msg, cls;
  if (r > 70 || desc.includes('storm') || desc.includes('thunder')) {
    msg = "Storm or high rain chance";
    cls = "danger";
  } else if (r > 40 || t > 38 || t < 8) {
    msg = "Plan for possible rain or temperature extremes";
    cls = "warning";
  } else {
    msg = "No major weather concern indicated";
    cls = "good";
  }
  document.getElementById('recommendation').innerHTML = `<strong>Weather outlook</strong><br><br>${msg}<br><small>${t}°C · ${r}% precipitation · ${desc}</small>`;
  document.getElementById('recommendation').className = cls;
}

// Voice Summary
function speakWeather() {
  if (document.getElementById('weatherInfo').classList.contains('hidden')) return;
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    document.getElementById('recommendation').textContent = 'Voice summaries are not supported in this browser.';
    return;
  }
  const text = `Current temperature is ${document.getElementById('temp').innerText}. ${document.getElementById('description').textContent}. In ${document.getElementById('location').innerText}.`;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-IN';
  speechSynthesis.speak(utter);
}

// Save Favorite
function saveCurrentLocation() {
  const name = document.getElementById('location').innerText.split(',')[0].trim();
  if (!name || name === '-') {
    document.getElementById('recommendation').textContent = 'Load a place before saving it to favorites.';
    return;
  }
  let favs = JSON.parse(localStorage.getItem('weatherFavs') || '[]');
  if (!favs.includes(name)) {
    favs.push(name);
    localStorage.setItem('weatherFavs', JSON.stringify(favs));
    alert(name + " saved as favorite!");
  } else alert("Already saved");
}

// Show Favorites
function showFavorites() {
  const favs = JSON.parse(localStorage.getItem('weatherFavs') || '[]');
  if (favs.length === 0) return alert("No favorites yet");
  const choice = prompt("Favorites:\n" + favs.join('\n') + "\n\nType city name to load:");
  if (choice && favs.includes(choice.trim())) {
    document.getElementById('city').value = choice;
    searchFlexibleLocation();
  }
}

// Share
function shareWeather() {
  const text = `Kalyan Live Weather\n${document.getElementById('location').innerText}\n${document.getElementById('temp').innerText}\n${document.getElementById('description').textContent}\n\nCheck: ${location.href}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
}

// Auto load
window.onload = async () => {
  await localConfigReady;
  getLocationWeather();
};
