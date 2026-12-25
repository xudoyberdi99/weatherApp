<template>
  <div class="app" :class="`sky-${sky}`">
    <header>
      <form class="search" role="search" @submit.prevent="search(query)">
        <input
          type="search"
          placeholder="Search for a city"
          aria-label="City"
          autocomplete="off"
          enterkeyhint="search"
          v-model="query"
        >
        <button type="submit" :disabled="loading">{{ loading ? 'Loading' : 'Search' }}</button>
      </form>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </header>

    <main v-if="weather" :aria-busy="loading">
      <section class="now">
        <h1>{{ weather.name }}</h1>
        <p class="when">{{ subtitle }}</p>
        <div class="reading">
          <WeatherIcon class="now-icon" :kind="weather.kind" :night="!weather.isDay" />
          <p class="temp">{{ temp(weather.temp) }}</p>
        </div>
        <p class="condition">{{ weather.label }}</p>
        <dl>
          <div><dt>Feels like</dt><dd>{{ temp(weather.feelsLike) }}</dd></div>
          <div><dt>Humidity</dt><dd>{{ Math.round(weather.humidity) }}%</dd></div>
          <div><dt>Wind</dt><dd>{{ Math.round(weather.wind) }} m/s</dd></div>
        </dl>
      </section>
      <WeekForecast :days="weather.days" />
    </main>

    <main v-else class="start">
      <h1>What’s the weather like in…</h1>
      <ul>
        <li v-for="city in cities" :key="city">
          <button type="button" :disabled="loading" @click="search(city)">{{ city }}</button>
        </li>
      </ul>
    </main>

    <footer>
      Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a>
    </footer>
  </div>
</template>

<script>
import WeatherIcon from './components/WeatherIcon.vue'
import WeekForecast from './components/WeekForecast.vue'
import { WeatherError, formatDate, formatTemp, loadWeather } from './weather'

export default {
  name: 'App',
  components: { WeatherIcon, WeekForecast },
  data() {
    return {
      query: '',
      weather: null,
      error: '',
      loading: false,
      cities: ['Tashkent', 'Samarkand', 'Bukhara', 'Nukus', 'Fergana'],
    }
  },
  computed: {
    sky() {
      if (!this.weather) return 'clear'
      const { kind, isDay, temp } = this.weather
      if (kind === 'storm') return 'storm'
      if (!isDay) return 'night'
      if (kind === 'clear' || kind === 'partly') return temp > 15 ? 'warm' : 'clear'
      return kind === 'rain' ? 'rain' : 'pale'
    },
    subtitle() {
      const { country, date, time } = this.weather
      const day = formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
      return [country, day, time].filter(Boolean).join(', ')
    },
  },
  methods: {
    temp: formatTemp,
    async search(text) {
      const city = text.trim()
      if (!city || this.loading) return

      this.query = city
      this.error = ''
      this.loading = true
      try {
        this.weather = await loadWeather(city)
      } catch (e) {
        this.error = e instanceof WeatherError
          ? e.message
          : 'Could not load the weather. Check your connection and try again.'
      } finally {
        this.loading = false
      }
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
.app {
  --ink: #0e2a47;
  --ink-soft: rgba(14, 42, 71, .78);
  --rule: rgba(14, 42, 71, .2);
  --field: rgba(255, 255, 255, .6);
  --sun: #ffc62e;
  --moon: #f3e7b8;
  --cloud: #fff;
  --sky: #a9d8f5;

  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 28px max(24px, calc((100vw - 1120px) / 2));
  color: var(--ink);
  background-color: var(--sky);
  font-family: 'Bricolage Grotesque Variable', system-ui, sans-serif;
  line-height: 1.3;
  transition: background-color .5s;
}
.sky-warm {
  --sky: #ffcf87;
  --sun: #f4581c;
  --ink: #43190a;
  --ink-soft: rgba(67, 25, 10, .82);
  --rule: rgba(67, 25, 10, .2);
}
.sky-pale {
  --sky: #cbd8e1;
  --sun: #f0b323;
}
.sky-rain,
.sky-storm,
.sky-night {
  --ink: #f4f8fc;
  --ink-soft: rgba(244, 248, 252, .82);
  --rule: rgba(244, 248, 252, .25);
  --field: rgba(255, 255, 255, .14);
}
.sky-rain {
  --sky: #2f5673;
  --cloud: #b9cddb;
}
.sky-storm {
  --sky: #33304d;
  --cloud: #a7a4c4;
}
.sky-night {
  --sky: #13204a;
  --cloud: #8d9cc9;
}
.search {
  display: flex;
  gap: 8px;
  max-width: 460px;
}
input,
button {
  color: inherit;
  font: inherit;
  font-size: 17px;
}
.search input {
  flex: 1;
  min-width: 0;
  height: 48px;
  padding: 0 16px;
  border: 0;
  border-radius: 10px;
  background: var(--field);
  appearance: none;
}
.search input::-webkit-search-cancel-button {
  display: none;
}
.search input::placeholder {
  color: var(--ink-soft);
  opacity: 1;
}
button {
  cursor: pointer;
}
button:disabled {
  cursor: progress;
}
.search button {
  min-width: 96px;
  padding: 0 18px;
  border: 0;
  border-radius: 10px;
  color: var(--sky);
  background: var(--ink);
  font-weight: 600;
}
:focus-visible {
  outline: 3px solid var(--ink);
  outline-offset: 2px;
}
.error {
  margin-top: 12px;
  font-size: 17px;
  font-weight: 600;
}
main {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 72px;
  align-items: center;
  flex: 1;
  padding: 40px 0;
}
.now h1 {
  font-size: clamp(34px, 4.5vw, 54px);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -.02em;
  overflow-wrap: anywhere;
}
.when {
  margin-top: 8px;
  color: var(--ink-soft);
  font-size: 18px;
}
.reading {
  display: flex;
  align-items: center;
  gap: 20px;
  margin: 28px 0 12px;
}
.now-icon {
  flex: none;
  width: clamp(92px, 13vw, 156px);
}
.temp {
  font-size: clamp(104px, 15vw, 190px);
  font-weight: 700;
  line-height: .9;
  letter-spacing: 0;
  font-kerning: none;
}
.condition {
  font-size: 28px;
  font-weight: 600;
}
.now dl {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 40px;
  margin-top: 28px;
}
.now dt {
  color: var(--ink-soft);
  font-size: 16px;
}
.now dd {
  font-size: 22px;
  font-weight: 600;
}
.start {
  display: block;
  flex: 1;
  padding-top: 12vh;
}
.start h1 {
  max-width: 12em;
  margin-bottom: 20px;
  font-size: 24px;
  font-weight: 500;
}
.start ul {
  list-style: none;
}
.start li button {
  padding: 2px 0;
  border: 0;
  background: none;
  font-size: clamp(40px, 7vw, 76px);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -.03em;
  text-align: left;
}
.start li button:hover {
  text-decoration: underline;
  text-decoration-thickness: 4px;
  text-underline-offset: 8px;
}
footer {
  color: var(--ink-soft);
  font-size: 14px;
}
footer a {
  color: inherit;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (max-width: 860px) {
  .app {
    padding: 20px;
  }
  main {
    grid-template-columns: minmax(0, 1fr);
    gap: 44px;
    align-content: start;
    padding: 32px 0;
  }
  .start {
    padding-top: 8vh;
  }
  .search {
    max-width: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .app {
    transition: none;
  }
}
</style>
