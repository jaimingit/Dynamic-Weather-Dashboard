const apiKey = '98e027721603ca32cead5457312b406a';
const weatherBox = document.getElementById('weather');
const forecastBox = document.getElementById('forecast');
const cityForm = document.getElementById('city-form');
const cityInput = document.getElementById('city-input');
const geoBtn = document.getElementById('geo-btn');

function renderWeather(data) {
  weatherBox.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <div><b>${Math.round(data.main.temp)}°C</b> | ${data.weather[0].main}</div>
    <div>Humidity: ${data.main.humidity}%</div>
    <div>Wind: ${data.wind.speed} m/s</div>
  `;
}

function renderForecast(data) {
  forecastBox.innerHTML = '';
  const days = {};
  data.list.forEach(item => {
    const date = item.dt_txt.split(' ')[0];
    if (!days[date] && Object.keys(days).length < 5) days[date] = item;
  });
  Object.values(days).forEach(item => {
    const div = document.createElement('div');
    div.className = 'forecast-day';
    div.innerHTML = `
      <div>${item.dt_txt.split(' ')[0]}</div>
      <div><b>${Math.round(item.main.temp)}°C</b></div>
      <div>${item.weather[0].main}</div>
    `;
    forecastBox.appendChild(div);
  });
}

async function fetchWeather(city) {
  weatherBox.textContent = 'Loading...';
  forecastBox.innerHTML = '';
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`);
    const data = await res.json();
    if (data.cod !== 200) throw new Error(data.message);
    renderWeather(data);
    fetchForecast(city);
  } catch (err) {
    weatherBox.textContent = 'Error: ' + err.message;
  }
}

async function fetchForecast(city) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`);
    const data = await res.json();
    if (data.cod !== "200") throw new Error(data.message);
    renderForecast(data);
  } catch (err) {
    forecastBox.textContent = 'Forecast error.';
  }
}

cityForm.onsubmit = function(e) {
  e.preventDefault();
  if (cityInput.value.trim()) fetchWeather(cityInput.value.trim());
};

geoBtn.onclick = function() {
  if (!navigator.geolocation) return alert('Geolocation not supported');
  navigator.geolocation.getCurrentPosition(async pos => {
    const { latitude, longitude } = pos.coords;
    weatherBox.textContent = 'Loading...';
    forecastBox.innerHTML = '';
    try {
      const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`);
      const data = await res.json();
      if (data.cod !== 200) throw new Error(data.message);
      renderWeather(data);
      fetchForecastByCoords(latitude, longitude);
    } catch (err) {
      weatherBox.textContent = 'Error: ' + err.message;
    }
  });
};

async function fetchForecastByCoords(lat, lon) {
  try {
    // Use the provided working API URL for forecast by coordinates
    const res = await fetch(`http://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&cnt=200&appid=${apiKey}&units=metric`);
    const data = await res.json();
    if (data.cod !== "200") throw new Error(data.message);
    renderForecast(data);
  } catch (err) {
    forecastBox.textContent = 'Forecast error.';
  }
}
