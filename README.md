# weatherapp

## Project setup
```
npm install
```

### API key
Get a key from [OpenWeatherMap](https://openweathermap.org/api), then copy `.env.example` to `.env.local` and put the key in it:
```
VUE_APP_OPENWEATHER_API_KEY=your_key
```
`.env.local` is not committed, but the key is still included in the built JavaScript and visible in the browser.
Restart `npm run serve` after changing it.

### Compiles and hot-reloads for development
```
npm run serve
```

### Compiles and minifies for production
```
npm run build
```

### Customize configuration
See [Configuration Reference](https://cli.vuejs.org/config/).
