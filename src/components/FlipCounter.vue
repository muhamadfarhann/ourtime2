<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { FlipClock, counter, css, theme, timer, type Counter } from 'flipclock'

const props = withDefaults(
  defineProps<{
    value: number
    minDigits?: number
  }>(),
  {
    minDigits: 2,
  },
)

const host = ref<HTMLElement | null>(null)
let instance: FlipClock<Counter> | null = null

function formatter(minDigits: number) {
  return new Intl.NumberFormat('en-US', {
    useGrouping: false,
    minimumIntegerDigits: minDigits,
  })
}

function mount() {
  if (!host.value) return

  const face = counter({
    value: props.value,
    formatter: formatter(props.minDigits),
  })

  instance = new FlipClock({
    face,
    theme: theme({
      css: css({
        width: 'var(--flip-width, 44px)',
        height: 'var(--flip-height, 64px)',
        fontSize: 'var(--flip-font-size, 44px)',
        borderRadius: 'var(--flip-radius, 16px)',
        fontFamily: 'var(--flip-font-family, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif)',
        animationDuration: 'var(--flip-duration, 540ms)',
        animationDelay: '0ms',
      }),
    }),
    autoStart: false,
    timer: timer(1000),
  }).mount(host.value)
}

function unmount() {
  if (!instance) return
  instance.unmount()
  instance = null
}

onMounted(() => {
  mount()
})

onBeforeUnmount(() => {
  unmount()
})

watch(
  () => props.value,
  (v) => {
    if (!instance) return
    instance.face.value.value = v
  },
)

watch(
  () => props.minDigits,
  (d) => {
    if (!instance) return
    instance.face.formatter = formatter(d)
    instance.face.value.value = props.value
  },
)
</script>

<template>
  <div class="wrap">
    <div ref="host" class="host"></div>
  </div>
</template>

<style scoped>
.wrap {
  width: 100%;
  display: grid;
  place-items: center;
}

.host {
  width: 100%;
  display: grid;
  place-items: center;
}
</style>
