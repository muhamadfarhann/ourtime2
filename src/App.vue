<script setup lang="ts">
import { computed } from 'vue'
import { SpeedInsights } from '@vercel/speed-insights/vue'
import FlipCounter from './components/FlipCounter.vue'
import { diffWibCalendar } from './lib/diffWibCalendar'
import { useServerNow } from './lib/useServerNow'
import { wibPartsFromMs } from './lib/wib'

const START_MS_UTC = Date.parse('2025-02-25T00:00:00+07:00')

const { nowMsUtc } = useServerNow()

const duration = computed(() => diffWibCalendar(START_MS_UTC, nowMsUtc.value))
const nowWib = computed(() => wibPartsFromMs(nowMsUtc.value))

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

const nowLabel = computed(() => {
  const p = nowWib.value
  return `${pad2(p.day)}-${pad2(p.month)}-${p.year} ${pad2(p.hour)}:${pad2(p.minute)}:${pad2(p.second)} WIB`
})
</script>

<template>
  <SpeedInsights />
  <main class="page">
    <section class="container">
      <header class="header">
        <h1 class="title">
          Our Time Together <span class="heart" aria-hidden="true">♥</span>
        </h1>
      </header>

      <div class="row" aria-label="Counting up timer">
        <div class="item">
          <FlipCounter class="flipTheme" :value="duration.years" :min-digits="2" />
          <div class="label">TAHUN</div>
        </div>
        <div class="item">
          <FlipCounter class="flipTheme" :value="duration.months" :min-digits="2" />
          <div class="label">BULAN</div>
        </div>
        <div class="item">
          <FlipCounter class="flipTheme" :value="duration.days" :min-digits="2" />
          <div class="label">HARI</div>
        </div>
        <div class="item">
          <FlipCounter class="flipTheme" :value="duration.hours" :min-digits="2" />
          <div class="label">JAM</div>
        </div>
        <div class="item">
          <FlipCounter class="flipTheme" :value="duration.minutes" :min-digits="2" />
          <div class="label">MENIT</div>
        </div>
        <div class="item">
          <FlipCounter class="flipTheme" :value="duration.seconds" :min-digits="2" />
          <div class="label">DETIK</div>
        </div>
      </div>

      <div class="meta">{{ nowLabel }}</div>
    </section>
  </main>
</template>

<style scoped>
.page {
  width: 100%;
  min-height: 100vh;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  padding: clamp(24px, 6vh, 64px) 16px;
}

.container {
  width: min(1200px, 100%);
  --flip-width: 80px;
  --flip-height: 118px;
  --flip-font-size: 80px;
  --flip-radius: 22px;
  --flip-duration: 620ms;
  --header-shift: -50px;
  --meta-shift: 350px;
}

.header {
  text-align: center;
  margin-bottom: 26px;
  transform: translateY(var(--header-shift));
}

.title {
  margin: 0;
  font-size: 34px;
  letter-spacing: -0.01em;
  color: var(--accent);
  font-weight: 700;
  text-wrap: balance;
}

.heart {
  color: var(--accent);
}

.row {
  display: grid;
  justify-content: center;
  justify-items: center;
  align-items: start;
  gap: 22px;
  width: 100%;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.item {
  width: 100%;
  text-align: center;
}

.label {
  margin-top: 12px;
  font-size: 13px;
  color: var(--accent);
  letter-spacing: 0.12em;
  font-weight: 700;
}

.flipTheme :deep(.flip-clock) {
  justify-content: center;
}

.meta {
  margin-top: 14px;
  color: var(--muted);
  font-size: 12px;
  text-align: center;
  transform: translateY(var(--meta-shift));
}

@media (min-width: 1025px) {
  .page {
    height: 100vh;
    overflow: hidden;
    padding: clamp(20px, 4vh, 56px) 16px;
  }
}

@media (max-width: 1024px) {
  .row {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .container {
    --flip-width: 64px;
    --flip-height: 94px;
    --flip-font-size: 64px;
    --flip-radius: 18px;
  }

  .row {
    gap: 18px 16px;
  }

  .label {
    font-size: 12px;
    letter-spacing: 0.11em;
  }
}

@media (max-width: 560px) {
  .page {
    height: 100svh;
    overflow: hidden;
    padding: 16px 12px;
    touch-action: pan-y;
  }

  .container {
    --flip-width: 52px;
    --flip-height: 76px;
    --flip-font-size: 52px;
    --flip-radius: 12px;
    --flip-duration: 500ms;
    --header-shift: -6px;
    --meta-shift: 8px;
  }

  .title {
    font-size: 28px;
  }

  .header {
    margin-bottom: 18px;
  }

  .row {
    gap: 16px 12px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .label {
    margin-top: 10px;
    font-size: 11px;
  }

  .meta {
    margin-top: 10px;
    font-size: 11px;
  }
}

@media (max-height: 600px) {
  .header {
    margin-bottom: 16px;
  }

  .meta {
    margin-top: 10px;
  }
}
</style>
