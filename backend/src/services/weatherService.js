import axios from 'axios';

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const weatherCache = new Map();

const CITY_COORDS = {
  Mumbai: { lat: 19.076, lon: 72.8777 },
  Bengaluru: { lat: 12.9716, lon: 77.5946 },
  Delhi: { lat: 28.6139, lon: 77.209 },
  Pune: { lat: 18.5204, lon: 73.8567 },
  Chennai: { lat: 13.0827, lon: 80.2707 },
};

function buildFallbackWeather(cityName) {
  const forecast = [
    { time: '06:00', rainfall: 4, tempC: 27, risk: 24 },
    { time: '09:00', rainfall: 9, tempC: 28, risk: 36 },
    { time: '12:00', rainfall: 14, tempC: 29, risk: 50 },
    { time: '15:00', rainfall: 22, tempC: 28, risk: 68 },
    { time: '18:00', rainfall: 26, tempC: 27, risk: 76 },
    { time: '21:00', rainfall: 18, tempC: 26, risk: 60 },
    { time: '00:00', rainfall: 10, tempC: 25, risk: 38 },
  ];

  return {
    city: cityName,
    temperatureC: 28,
    humidity: 84,
    windSpeedKmh: 18,
    condition: 'Moderate Rain',
    rainfallMm1h: 18,
    source: 'fallback',
    updatedAt: new Date().toISOString(),
    forecast,
  };
}

function formatHour(unixSeconds) {
  const d = new Date(unixSeconds * 1000);
  return `${String(d.getHours()).padStart(2, '0')}:00`;
}

export async function getWeatherData({ city = 'Mumbai', lat, lon } = {}) {
  const chosenCity = city?.trim() || 'Mumbai';
  const coords = CITY_COORDS[chosenCity] || CITY_COORDS.Mumbai;
  const hasLat = lat !== undefined && lat !== null && String(lat).trim() !== '' && Number.isFinite(Number(lat));
  const hasLon = lon !== undefined && lon !== null && String(lon).trim() !== '' && Number.isFinite(Number(lon));
  const queryLat = hasLat ? Number(lat) : coords.lat;
  const queryLon = hasLon ? Number(lon) : coords.lon;

  const cacheKey = `${chosenCity}:${queryLat.toFixed(2)},${queryLon.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.savedAt < CACHE_TTL_MS) {
    return cached.payload;
  }

  const apiKey = process.env.OPENWEATHER_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_openweather_api_key') {
    const fallback = buildFallbackWeather(chosenCity);
    weatherCache.set(cacheKey, { savedAt: Date.now(), payload: fallback });
    return fallback;
  }

  try {
    const baseParams = { lat: queryLat, lon: queryLon, units: 'metric', appid: apiKey };

    const [currentRes, forecastRes] = await Promise.all([
      axios.get('https://api.openweathermap.org/data/2.5/weather', {
        params: baseParams,
        timeout: 6000,
      }),
      axios.get('https://api.openweathermap.org/data/2.5/forecast', {
        params: baseParams,
        timeout: 6000,
      }),
    ]);

    const cur = currentRes.data;
    const rainfallMm1h = Number((cur.rain?.['1h'] ?? (cur.rain?.['3h'] ? cur.rain['3h'] / 3 : 0)).toFixed(1));

    const forecast = (forecastRes.data?.list || []).slice(0, 7).map((slot) => {
      const rainMm = Number((slot.rain?.['3h'] ? slot.rain['3h'] / 3 : 0).toFixed(1));
      const humidity = slot.main?.humidity ?? 70;
      const estimatedRisk = Math.min(98, Math.round(rainMm * 2.2 + humidity * 0.25));
      return {
        time: formatHour(slot.dt),
        rainfall: rainMm,
        tempC: Math.round(slot.main?.temp ?? 28),
        risk: estimatedRisk,
      };
    });

    const payload = {
      city: cur.name || chosenCity,
      temperatureC: Math.round(cur.main?.temp ?? 28),
      humidity: cur.main?.humidity ?? 80,
      windSpeedKmh: Math.round((cur.wind?.speed ?? 0) * 3.6),
      condition: cur.weather?.[0]?.main || 'Clear',
      rainfallMm1h,
      source: 'openweather',
      updatedAt: new Date().toISOString(),
      forecast,
    };

    weatherCache.set(cacheKey, { savedAt: Date.now(), payload });
    return payload;
  } catch (err) {
    console.warn(`[Weather] OpenWeather request failed (${err.message}) — using fallback data.`);
    return buildFallbackWeather(chosenCity);
  }
}
