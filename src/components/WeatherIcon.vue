<template>
  <svg class="icon" viewBox="0 0 64 64" aria-hidden="true">
    <template v-if="showsSky">
      <path v-if="night" class="moon" :transform="skyTransform" d="M40 8a24 24 0 1 0 16 34A20 20 0 0 1 40 8z" />
      <circle v-else class="sun" :transform="skyTransform" cx="32" cy="32" r="22" />
    </template>
    <path v-if="kind !== 'clear' && kind !== 'fog'" class="cloud" :transform="cloudTransform" d="M18 50a12 12 0 0 1-1-24 16 16 0 0 1 30-3 13.5 13.5 0 0 1 1 27z" />
    <path v-if="kind === 'fog'" class="line" d="M10 20h36M18 32h38M8 44h40" />
    <path v-if="kind === 'rain'" class="line drop" d="M22 48l-3 9M34 48l-3 9M46 48l-3 9" />
    <g v-if="kind === 'snow'" class="flake">
      <circle cx="20" cy="51" r="3" /><circle cx="33" cy="57" r="3" /><circle cx="46" cy="51" r="3" />
    </g>
    <path v-if="kind === 'storm'" class="bolt" d="M35 38l-11 14h8l-3 11 12-15h-8l4-10z" />
  </svg>
</template>

<script>
export default {
  name: 'WeatherIcon',
  props: {
    kind: { type: String, required: true },
    night: { type: Boolean, default: false },
  },
  computed: {
    showsSky() {
      return this.kind === 'clear' || this.kind === 'partly'
    },
    skyTransform() {
      return this.kind === 'partly' ? 'translate(22 0) scale(.62)' : null
    },
    cloudTransform() {
      if (this.kind === 'partly') return 'translate(0 6)'
      return this.kind === 'cloudy' ? null : 'translate(0 -8)'
    },
  },
}
</script>

<style>
.icon {
  display: block;
  overflow: visible;
}
.icon .sun { fill: var(--sun); }
.icon .moon { fill: var(--moon); }
.icon .cloud { fill: var(--cloud); }
.icon .flake { fill: var(--ink); }
.icon .bolt { fill: var(--sun); }
.icon .line {
  fill: none;
  stroke: var(--ink);
  stroke-width: 4;
  stroke-linecap: round;
}
</style>
