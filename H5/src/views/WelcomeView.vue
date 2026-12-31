<script setup>
import BrandMark from '../components/BrandMark.vue'
</script>

<template>
  <main class="page welcome">
    <BrandMark />
    <div class="portraits">
      <div class="photos">
        <img
          class="summer"
          src="/art/06-photos/portrait-june-sunshine.avif"
          :alt="$t('A sunny afternoon portrait')"
        />
        <img class="winter" src="/art/06-photos/portrait-luna-winter.avif" :alt="$t('A winter portrait')" />
      </div>
    </div>
    <h1>{{ $t('Welcome to') }}<br />Doemet.</h1>
    <p>{{ $t('Find a friend. Take your time.') }}</p>
    <RouterLink class="primary" to="/guidelines">{{ $t('Get started') }}</RouterLink>
  </main>
</template>
