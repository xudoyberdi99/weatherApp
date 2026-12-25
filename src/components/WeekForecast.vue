<template>
  <section class="week" aria-labelledby="week-title">
    <h2 id="week-title">Next 7 days</h2>
    <ol>
      <li v-for="(day, i) in rows" :key="day.date">
        <span class="day">{{ i === 0 ? 'Today' : day.name }}</span>
        <WeatherIcon class="day-icon" :kind="day.kind" />
        <span class="sr-only">{{ day.label }}, low</span>
        <span class="low">{{ day.low }}</span>
        <span class="track" aria-hidden="true"><span class="range" :style="day.style"></span></span>
        <span class="sr-only">high</span>
        <span class="high">{{ day.high }}</span>
      </li>
    </ol>
  </section>
</template>

<script>
import WeatherIcon from './WeatherIcon.vue'
import { formatDate, formatTemp } from '../weather'

export default {
  name: 'WeekForecast',
  components: { WeatherIcon },
  props: {
    days: { type: Array, required: true },
  },
  computed: {
    rows() {
      const lowest = Math.min(...this.days.map(d => d.min))
      const span = Math.max(...this.days.map(d => d.max)) - lowest || 1
      return this.days.map(d => ({
        ...d,
        name: formatDate(d.date, { weekday: 'long' }),
        low: formatTemp(d.min),
        high: formatTemp(d.max),
        style: {
          left: `${((d.min - lowest) / span) * 100}%`,
          width: `${((d.max - d.min) / span) * 100}%`,
        },
      }))
    },
  },
}
</script>

<style>
.week h2 {
  margin-bottom: 8px;
  font-size: 20px;
  font-weight: 600;
}
.week ol {
  list-style: none;
}
.week li {
  display: grid;
  grid-template-columns: 104px 30px 44px 1fr 44px;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  border-top: 1px solid var(--rule);
  font-size: 17px;
  font-variant-numeric: tabular-nums;
}
.week .day-icon {
  width: 30px;
  height: 30px;
}
.week .low,
.week .high {
  text-align: right;
}
.week .low {
  color: var(--ink-soft);
}
.week .high {
  font-weight: 600;
}
.week .track {
  position: relative;
  height: 6px;
  border-radius: 3px;
  background: var(--rule);
}
.week .range {
  position: absolute;
  top: 0;
  bottom: 0;
  min-width: 6px;
  border-radius: 3px;
  background: var(--ink);
}
@media (max-width: 420px) {
  .week li {
    grid-template-columns: 92px 28px 36px 1fr 36px;
    gap: 8px;
    font-size: 16px;
  }
}
</style>
