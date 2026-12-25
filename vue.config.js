const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  // Relative paths, because GitHub Pages serves the app from /weatherApp/
  publicPath: './',
  transpileDependencies: true
})
