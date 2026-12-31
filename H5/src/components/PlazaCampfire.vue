<script setup>
import { onActivated, onDeactivated, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ compact: Boolean })
// 入口缩略图沿用原图坐标，只需一半的画布边长。
const scale = props.compact ? 0.5 : 1
const canvas = ref(null)
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
let context
let frame
let lastPaint = 0
let active = true

// 以原插画的 1024 × 1536 坐标作画，只重绘篝火附近。下边界沿三块石头的上缘收口。
const hearth = new Path2D('M 436 962 Q 456 968 477 990 Q 510 968 552 987 Q 574 957 607 956')
const night = new Path2D('M 398 866 Q 520 862 654 869 V 670 H 398 Z')
const ground = new Path2D('M 398 865 Q 520 861 654 868 V 957 L 398 961 Z')
const sparks = Array.from({ length: 16 }, (_, index) => ({
  offset: index / 16,
  period: 1.7 + (index % 5) * 0.31,
  drift: Math.sin(index * 2.4) * 150,
  rise: 210 + (index % 7) * 32,
  size: 2.5 + (index % 4)
}))

function drawFire(time) {
  const ctx = context
  const sway = Math.sin(time * 4.1) * 27 + Math.sin(time * 7.3) * 12
  const lift = Math.sin(time * 6.3) * 20 + Math.sin(time * 10.7) * 9
  const curl = Math.sin(time * 8.2 + 1) * 15
  const tipX = 525 + sway
  const tipY = 766 - lift
  ctx.clearRect(128, 352, 768, 832)

  // 补足火舌摇摆时露出的夜色与地平线，静态原图仍可供减少动态效果和页面返回预览使用。
  const sky = ctx.createRadialGradient(546, 811, 90, 546, 811, 107)
  sky.addColorStop(0, '#0f0908')
  sky.addColorStop(1, '#0f090800')
  ctx.fillStyle = sky
  ctx.fill(night)
  const earth = ctx.createLinearGradient(0, 865, 0, 961)
  earth.addColorStop(0, '#6a3f2d')
  earth.addColorStop(0.68, '#75422b')
  earth.addColorStop(1, '#8f5134')
  ctx.fillStyle = earth
  ctx.fill(ground)
  // 两侧渐隐至原画，火焰收窄时也不会露出旧轮廓。
  const edges = ctx.createLinearGradient(398, 0, 654, 0)
  edges.addColorStop(0, 'transparent')
  edges.addColorStop(0.095, 'black')
  edges.addColorStop(0.89, 'black')
  edges.addColorStop(1, 'transparent')
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = edges
  ctx.fillRect(398, 670, 256, 292)

  // 火苗抬高时，营地、石头和小伙伴的迎光面一起变亮。
  const light = ctx.createRadialGradient(517, 911, 22, 517, 911, 270)
  light.addColorStop(0, '#ffad38a6')
  light.addColorStop(0.48, '#ff792f54')
  light.addColorStop(1, '#ff571500')
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 0.73 + lift / 155 + curl / 175
  ctx.fillStyle = light
  ctx.fillRect(247, 641, 540, 540)
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1

  // 外焰从两侧向上卷，内焰错开节奏，底部始终固定在石圈后。
  const fire = new Path2D(hearth)
  fire.bezierCurveTo(639, 902, 613 + curl, 856, 570 + sway * 0.4, 837 - lift * 0.3)
  fire.quadraticCurveTo(495 + sway, 809 - lift, tipX, tipY)
  fire.bezierCurveTo(tipX - 79, tipY + 24, 462 - curl, 845, 493, 873)
  fire.bezierCurveTo(519, 909, 450, 924, 457 + curl, 871 - lift * 0.68)
  fire.quadraticCurveTo(410, 911, 436, 962)
  const orange = ctx.createLinearGradient(0, tipY, 0, 992)
  orange.addColorStop(0, '#ff9737')
  orange.addColorStop(0.6, '#ff7022')
  orange.addColorStop(1, '#ff9d31')
  ctx.fillStyle = orange
  ctx.fill(fire)

  const core = new Path2D()
  core.moveTo(489, 982)
  core.quadraticCurveTo(450, 956, 492 + curl, 911)
  core.bezierCurveTo(486, 956, 565 + curl, 913, 515 + curl, 851 + lift * 0.6)
  core.bezierCurveTo(602 + curl, 876, 590, 957, 539, 981)
  core.quadraticCurveTo(514, 974, 489, 982)
  ctx.fillStyle = '#ffdf71'
  ctx.fill(core)
  ctx.beginPath()
  ctx.moveTo(500, 977)
  ctx.quadraticCurveTo(496, 957, 534 - curl, 923 - lift * 0.5)
  ctx.quadraticCurveTo(551, 960, 530, 977)
  ctx.fillStyle = '#fff5b1'
  ctx.fill()

  // 焰尖分离出一小团火，升起后收细消失。余烬随同一股气流偏转，各自明灭。
  const phase = (time * 0.86) % 1
  ctx.save()
  ctx.translate(543 + sway * (1 - phase) + 55 * phase, 790 - lift * (1 - phase) - phase * 139)
  ctx.rotate(0.45 + sway / 100)
  const size = Math.sin(phase * Math.PI)
  ctx.scale(size, size)
  ctx.beginPath()
  ctx.moveTo(0, -28)
  ctx.bezierCurveTo(35, 9, 3, 36, -12, 17)
  ctx.bezierCurveTo(-25, 4, -1, 0, 0, -28)
  ctx.fillStyle = '#ff8e32'
  ctx.fill()
  ctx.restore()
  for (const spark of sparks) {
    const age = (time / spark.period + spark.offset) % 1
    const x = 517 + spark.drift * (0.36 + age) + Math.sin(time * 3 + spark.offset * 19) * 18
    const y = 883 - spark.rise * age
    const radius = spark.size * (1 - age * 0.65) * (props.compact ? 1.6 : 1)
    ctx.globalAlpha = Math.sin(Math.PI * age)
    ctx.fillStyle = age < 0.45 ? '#ffeb94' : '#ff9e44'
    ctx.beginPath()
    ctx.ellipse(x, y, radius, radius * 1.65, spark.drift / 200, 0, 2 * Math.PI)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function animate(now) {
  // 限制重绘频率，高刷新率屏幕也不需要每帧更新背景。
  if (now - lastPaint >= 32) {
    drawFire(now / 1000)
    lastPaint = now
  }
  frame = requestAnimationFrame(animate)
}

function updateMotion() {
  cancelAnimationFrame(frame)
  if (!active || !context || document.hidden || reduced.matches) return
  frame = requestAnimationFrame(animate)
}

onMounted(() => {
  context = canvas.value.getContext('2d')
  context?.scale(scale, scale)
  context?.translate(-128, -352)
  document.addEventListener('visibilitychange', updateMotion)
  reduced.addEventListener('change', updateMotion)
  updateMotion()
})
onDeactivated(() => {
  active = false
  cancelAnimationFrame(frame)
})
onActivated(() => {
  active = true
  updateMotion()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  document.removeEventListener('visibilitychange', updateMotion)
  reduced.removeEventListener('change', updateMotion)
})
</script>

<template>
  <span class="plaza-camp" :class="{ compact }" aria-hidden="true">
    <canvas ref="canvas" :width="768 * scale" :height="832 * scale"></canvas>
  </span>
</template>

<style scoped>
.plaza-camp {
  position: absolute;
  z-index: -2;
  bottom: 0;
  left: 0;
  width: 100%;
  aspect-ratio: 2 / 3;
  background: url('/art/05-scene-backgrounds/community-campfire.webp') center / contain no-repeat;
  pointer-events: none;
  /* 小屏优先裁掉底部的剪影，让火苗与上面的消息错开。 */
  translate: 0 clamp(0px, calc(250px + 78cqw - 100cqh), 15%);
}
.plaza-camp canvas {
  position: absolute;
  top: 22.9167%;
  left: 12.5%;
  width: 75%;
  height: auto;
}
/* 缩略图以原插画高度的 76% 为裁切基准，火根与石圈一起缩放。 */
.plaza-camp.compact {
  z-index: auto;
  width: var(--camp-width);
  aspect-ratio: 341 / 512;
  bottom: auto;
  top: 76%;
  left: 50%;
  translate: -50% -76%;
  background-image: url('/assets/plaza.png');
}
@media (prefers-reduced-motion: no-preference) {
  .plaza-camp::before,
  .plaza-camp::after {
    content: '';
    position: absolute;
    left: 11.45%;
    top: 12.5%;
    width: 10%;
    aspect-ratio: 1;
    background: radial-gradient(#fff9e1, #ffce8855 21%, transparent 67%);
    animation: starlight 3.7s ease-in-out infinite;
  }
  .plaza-camp::after {
    top: 22.6%;
    left: 85.25%;
    animation-delay: -1.9s;
    animation-duration: 4.6s;
  }
}
@keyframes starlight {
  0%, 100% { transform: translate(-50%, -50%) scale(0.6); opacity: 0.1; }
  47% { transform: translate(-50%, -50%) scale(1.3); opacity: 0.95; }
}
@media (prefers-reduced-motion: reduce) {
  canvas { display: none; }
}
</style>
