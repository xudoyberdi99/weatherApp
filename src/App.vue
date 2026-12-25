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
          <div class="location">{{ weather.name }}, {{ weather.sys.country }}</div>
          <div class="date">{{ formatDate() }}</div>
        </div>
        <div class="weather-box">
          <div class="temp">{{ Math.round(weather.main.temp) }}°</div>
          <div class="weather">{{ weather.weather[0].main }}</div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
const API_KEY = process.env.VUE_APP_OPENWEATHER_API_KEY
const API_URL = 'https://api.openweathermap.org/data/2.5/weather'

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
      return this.weather !== null && this.weather.main.temp > 15
    },
  },
  methods: {
    async showWeather() {
      const city = this.query.trim()
      if (!city || this.loading) return

      this.error = ''
      if (!API_KEY) {
        this.error = 'API key is missing. See README.md.'
        return
      }

      this.loading = true
      try {
        const params = new URLSearchParams({ q: city, units: 'metric', appid: API_KEY })
        const res = await fetch(`${API_URL}?${params}`)
        if (res.ok) {
          this.weather = await res.json()
        } else {
          this.weather = null
          this.error = this.errorMessage(res.status)
        }
      } catch {
        this.weather = null
        this.error = 'Could not load the weather. Check your connection.'
      } finally {
        this.loading = false
      }
    },
    errorMessage(status) {
      if (status === 404) return 'City not found.'
      if (status === 401) return 'The API key is invalid.'
      if (status === 429) return 'Too many requests. Try again later.'
      return 'Could not load the weather. Try again later.'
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
