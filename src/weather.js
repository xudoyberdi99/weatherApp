const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

// Errors whose message is meant for the user.
export class WeatherError extends Error {}

// WMO weather codes: https://open-meteo.com/en/docs
export function describeWeather(code) {
  if (code === 0) return { label: 'Clear', kind: 'clear' }
  if (code <= 2) return { label: 'Partly cloudy', kind: 'partly' }
  if (code === 3) return { label: 'Overcast', kind: 'cloudy' }
  if (code === 45 || code === 48) return { label: 'Fog', kind: 'fog' }
  if (code >= 51 && code <= 57) return { label: 'Drizzle', kind: 'rain' }
  if (code >= 61 && code <= 67) return { label: 'Rain', kind: 'rain' }
  if (code >= 71 && code <= 77) return { label: 'Snow', kind: 'snow' }
  if (code >= 80 && code <= 82) return { label: 'Rain showers', kind: 'rain' }
  if (code === 85 || code === 86) return { label: 'Snow showers', kind: 'snow' }
  if (code >= 95) return { label: 'Thunderstorm', kind: 'storm' }
  return { label: '', kind: 'cloudy' }
}

async function getJson(url, params) {
  const res = await fetch(`${url}?${new URLSearchParams(params)}`)
  if (res.status === 429) {
    throw new WeatherError('The weather service has reached its request limit. Try again later.')
  }
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
  return res.json()
}

export async function loadWeather(city) {
  const { results } = await getJson(GEOCODING_URL, { name: city, count: 1 })
  if (!results || !results.length) {
    throw new WeatherError(`No city called “${city}” was found. Check the spelling.`)
  }

  const { name, country, latitude, longitude } = results[0]
  const { current, daily } = await getJson(FORECAST_URL, {
    latitude,
    longitude,
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    wind_speed_unit: 'ms',
    timezone: 'auto',
    forecast_days: 7,
  })

  return {
    name,
    country: country || '',
    date: current.time.slice(0, 10),
    time: current.time.slice(11, 16),
    temp: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    wind: current.wind_speed_10m,
    isDay: current.is_day === 1,
    ...describeWeather(current.weather_code),
    days: daily.time.map((date, i) => ({
      date,
      min: daily.temperature_2m_min[i],
      max: daily.temperature_2m_max[i],
      ...describeWeather(daily.weather_code[i]),
    })),
  }
}

// Dates are the city's own calendar days, so they must not shift to the
// visitor's time zone.
export function formatDate(date, options) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(new Date(`${date}T00:00Z`))
}

export function formatTemp(value) {
  // "+ 0" turns -0 into 0.
  return `${Math.round(value) + 0}°`.replace('-', '−')
}
