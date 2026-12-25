<template>
  <div class="app" :class="{ warm: isWarm }">
    <main>
      <form class="search-box" @submit.prevent="showWeather">
        <input
          type="text"
          class="search-bar"
          placeholder="Search..."
          aria-label="City"
          v-model="query"
        >
        <p v-if="error" class="message" role="alert">{{ error }}</p>
        <p v-else-if="loading" class="message">Loading...</p>
      </form>
      <div class="weather-wrap" v-if="weather">
        <div class="location-box">
          <div class="location">{{ weather.place }}</div>
          <div class="date">{{ formatDate() }}</div>
        </div>
        <div class="weather-box">
          <div class="temp">{{ Math.round(weather.temp) }}°</div>
          <div class="weather">{{ weather.condition }}</div>
        </div>
      </div>
    </main>
    <footer class="credit">
      Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a>
    </footer>
  </div>
</template>

<script>
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

// WMO weather codes: https://open-meteo.com/en/docs
function describeWeather(code) {
  if (code === 0) return 'Clear'
  if (code <= 2) return 'Partly cloudy'
  if (code === 3) return 'Overcast'
  if (code === 45 || code === 48) return 'Fog'
  if (code >= 51 && code <= 57) return 'Drizzle'
  if (code >= 61 && code <= 67) return 'Rain'
  if (code >= 71 && code <= 77) return 'Snow'
  if (code >= 80 && code <= 82) return 'Rain showers'
  if (code === 85 || code === 86) return 'Snow showers'
  if (code >= 95) return 'Thunderstorm'
  return ''
}

async function getJson(url, params) {
  const res = await fetch(`${url}?${new URLSearchParams(params)}`)
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
  return res.json()
}

export default {
  name: 'App',
  data() {
    return {
      query: '',
      weather: null,
      error: '',
      loading: false,
    }
  },
  computed: {
    isWarm() {
      return this.weather !== null && this.weather.temp > 15
    },
  },
  methods: {
    async showWeather() {
      const city = this.query.trim()
      if (!city || this.loading) return

      this.error = ''
      this.loading = true
      try {
        const { results } = await getJson(GEOCODING_URL, { name: city, count: 1 })
        if (!results || !results.length) {
          this.weather = null
          this.error = 'City not found.'
          return
        }

        const { name, country_code, latitude, longitude } = results[0]
        const { current } = await getJson(FORECAST_URL, {
          latitude,
          longitude,
          current: 'temperature_2m,weather_code',
        })
        this.weather = {
          place: [name, country_code].filter(Boolean).join(', '),
          temp: current.temperature_2m,
          condition: describeWeather(current.weather_code),
        }
      } catch {
        this.weather = null
        this.error = 'Could not load the weather. Try again later.'
      } finally {
        this.loading = false
      }
    },
    formatDate() {
      const d = new Date()
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
    },
  },
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: system-ui, sans-serif;
}
.app {
  position: relative;
  background-image: linear-gradient(160deg, #4b79a1, #283e51);
}
.app.warm {
  background-image: linear-gradient(160deg, #f6a04d, #c8452f);
}
main {
  display: grid;
  grid-template-columns: 50% 50%;
  min-height: 100vh;
  padding: 25px;
  background-image: linear-gradient(rgba(0,0,0,.2),rgba(0,0,0,.5));
}
.search-box {
  width: 90%;
}
.search-box .search-bar {
  margin-top: 30vh;
  display: block;
  width: 100%;
  padding: 15px;
  color: #3d3434;
  font-size: 20px;
  border: none;
  background: none;
  outline: none;
  appearance: none;
  background-color: rgba(255, 255, 255, .5);
  border-radius: 0px 16px 0px 16px;
}
.search-box .search-bar:focus {
  box-shadow: 0px 0px 16px rgba(0,0,0,.25);
  background-color: rgba(255,255,255, .75);
  border-radius: 16px 0px 16px 0px ;
}
.search-box .message {
  margin-top: 16px;
  color: #fff;
  font-size: 18px;
  text-shadow: 1px 2px rgba(0,0,0,.25);
}
.location-box .location {
  margin-top: 10vh;
  color: #fff;
  font-size: 32px;
  font-weight: 500;
  text-align: center;
  text-shadow: 1px 3px rgba(0,0,0,.25);
}
.location-box .date {
  color: #fff;
  font-size: 20px;
  font-weight: 300;
  text-align: center;
}
.weather-box {
  text-align: center;
}
.weather-box .temp {
  display: inline-block;
  padding: 10px 25px;
  color: #fff;
  font-size: 100px;
  font-weight: 900;
  text-shadow: 3px 6px rgba(0,0,0,.25);
  background-color: rgba(255,255,255, .25);
  border-radius: 16px;
  margin: 30px 0;
  box-shadow: 3px 6px rgba(0,0,0,.25);
}
.weather-box .weather{
  color: #fff;
  font-size: 28px;
  font-weight: 700;
  font-style: italic;
  text-shadow: 3px 6px rgba(0,0,0,.25);
}
.credit {
  position: absolute;
  bottom: 10px;
  width: 100%;
  color: #fff;
  font-size: 13px;
  text-align: center;
}
.credit a {
  color: inherit;
}
@media (max-width: 700px) {
  main {
    grid-template-columns: 100%;
    align-content: start;
  }
  .search-box {
    width: 100%;
  }
  .search-box .search-bar {
    margin-top: 5vh;
  }
  .location-box .location {
    margin-top: 5vh;
  }
  .weather-box .temp {
    font-size: 72px;
  }
}
</style>
