<template>
  <div id="app-root">
    <Home v-if="currentPage === 'home'" @navigate="goTo" />
    <Device
      v-else-if="currentPage === 'device'"
      @back="goTo('home')"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Home from './pages/home.vue'
import Device from './pages/device.vue'

const currentPage = ref<string>('home')

function goTo(page: string) {
  currentPage.value = page
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
}

#app-root {
  min-height: 100vh;
}
</style>