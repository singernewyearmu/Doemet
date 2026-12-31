<script setup>
import { computed, inject, onBeforeUnmount, ref } from 'vue'
import { api } from '../services/api.js'
import { useTask } from '../services/task.js'

const props = defineProps({ peer: String, name: String, kind: String, target: String, roomMenu: Boolean, momentMenu: Boolean })
const emit = defineEmits(['blocked', 'hidden'])
const blockChanged = inject('blockChanged')
const showToast = inject('showToast')
const trigger = ref()
const dialog = ref()
const mode = ref('')
const reason = ref('')
const detail = ref('')
const alsoBlock = ref(false)
const submitted = ref(false)
const review = ref(false)
const reasons = ['Harassment', 'Spam or scam', 'Sexual content', 'Violence', 'Child safety', 'Privacy', 'Other']
const reporting = computed(() => !!mode.value && !['block', 'hide'].includes(mode.value))
const reportTitle = computed(() => {
  if (mode.value === 'user') return 'Report user'
  if (props.momentMenu) return 'Report moment'
  return 'Report content'
})
const { busy, problem, run, cancel } = useTask()
const submitLabel = computed(() => {
  if (submitted.value) return 'Block user'
  if (review.value) return 'Submit report'
  return 'Confirm'
})

// 弹窗在浏览器顶层显示。按卡片按钮的实际位置对齐，适应窄屏、桌面预览和阿拉伯语。
function alignMomentMenu() {
  const button = trigger.value.getBoundingClientRect()
  const end = document.dir === 'rtl' ? button.left : window.innerWidth - button.right
  dialog.value.style.setProperty('--menu-end', end + 'px')
  dialog.value.style.setProperty('--menu-top', button.bottom + 8 + 'px')
}
function stopAligning() {
  window.removeEventListener('resize', alignMomentMenu)
}
onBeforeUnmount(stopAligning)

function open() {
  if (dialog.value.open) return
  mode.value = ''
  reason.value = ''
  detail.value = ''
  submitted.value = false
  review.value = false
  alsoBlock.value = false
  problem.value = ''
  if (props.momentMenu) {
    alignMomentMenu()
    window.addEventListener('resize', alignMomentMenu)
  }
  dialog.value.showModal()
}
function back() {
  if (busy.value) return
  problem.value = ''
  if (review.value) review.value = false
  else mode.value = ''
}
function submit() {
  if (!dialog.value?.open || busy.value) return
  run(async (signal) => {
    if (mode.value === 'hide') {
      await api('discover/' + props.target + '/hide', { method: 'PUT', signal })
      dialog.value.close()
      emit('hidden')
      return
    }
    if (reporting.value && !submitted.value) {
      const id = mode.value === 'user' ? props.peer : props.target
      await api('reports', {
        body: { targetType: mode.value, targetId: id, reason: reason.value, detail: detail.value },
        signal
      })
      if (signal.aborted) return
      submitted.value = true
    }
    // 举报已成功时，重试只执行拉黑。两项都完成后合并提示。
    if (mode.value === 'block' || alsoBlock.value) {
      await api('users/' + props.peer + '/block', { method: 'PUT', signal })
      if (signal.aborted) return
      dialog.value.close()
      showToast(submitted.value ? 'Report submitted and user blocked' : 'User blocked', document.body)
      blockChanged()
      emit('blocked')
      return
    }
    const parent = dialog.value.parentElement.closest('dialog[open]')
    dialog.value.close()
    showToast('Report submitted', parent || document.body)
  })
}
</script>

<template>
  <button ref="trigger" class="icon glass" :class="{ 'moment-more': momentMenu }"
    :aria-label="$t('Safety options')" aria-haspopup="dialog" @click.stop="open">
    <img v-if="roomMenu" src="/assets/room-menu.svg" alt="" />
    <img v-else-if="momentMenu" src="/assets/moment-options.svg" alt="" />
    <slot v-else>•••</slot>
  </button>
  <dialog
    ref="dialog"
    class="safety"
    :class="{
      sheet: reporting && !review,
      'moment-options': !mode && momentMenu,
      'profile-options': !mode && kind === 'user'
    }"
    :aria-label="$t('Safety options')"
    @close="cancel(); stopAligning()"
    @cancel="busy && $event.preventDefault()"
  >
    <button v-if="!mode && momentMenu" class="list-row" @click="mode = 'moment'">
      <img src="/assets/moment-report.svg" alt="" />{{ $t('Report moment') }}
    </button>
    <template v-else-if="!mode && kind === 'user'">
      <h2>{{ $t('Options') }}</h2>
      <button class="list-row" @click="mode = 'user'">
        <span><img src="/assets/profile-report.svg" alt="" /></span>
        {{ $t('Report user') }}
      </button>
      <button class="list-row" @click="mode = 'block'">
        <span><img src="/assets/profile-block.svg" alt="" /></span>
        {{ name ? $t('Block {name}').replace('{name}', name) : $t('Block user') }}
      </button>
    </template>
    <template v-else-if="!mode">
      <h2>{{ $t('Options') }}</h2>
      <button v-if="target" class="list-row" @click="mode = kind">
        <img class="line-icon" src="/art/08-ui-icons/flag.svg" alt="" />{{ $t('Report content') }}
      </button>
      <button v-if="peer" class="list-row" @click="mode = 'user'">
        <img class="line-icon" src="/art/08-ui-icons/flag.svg" alt="" />{{ $t('Report user') }}
      </button>
      <button v-if="kind === 'moment'" class="list-row" @click="mode = 'hide'">
        <img class="line-icon" src="/art/08-ui-icons/eye-off.svg" alt="" />{{ $t('Hide moment') }}
      </button>
      <button v-if="peer" class="list-row" @click="mode = 'block'">
        <img class="line-icon" src="/art/08-ui-icons/user-round-minus.svg" alt="" />
        {{ name ? $t('Block {name}').replace('{name}', name) : $t('Block user') }}
      </button>
    </template>
    <template v-else-if="reporting && !review">
      <header class="page-header">
        <button class="icon" :aria-label="$t('Back')" @click="back">
          <img src="/assets/back.svg" alt="" />
        </button>
        <h1>{{ $t(reportTitle) }}</h1>
      </header>
      <form @submit.prevent="review = true">
        <bdi v-if="name">{{ name }}</bdi>
        <label
          >{{ $t('Reason') }}
          <select v-model="reason" required>
            <option value="" disabled>{{ $t('Choose a reason') }}</option>
            <option v-for="item in reasons" :value="item" :key="item">{{ $t(item) }}</option>
          </select>
        </label>
        <label
          >{{ $t('Details (optional)') }}
          <textarea
            v-model="detail"
            rows="4"
            maxlength="1500"
            :placeholder="$t('Only share what helps explain the issue.')"
            dir="auto"
          ></textarea>
        </label>
        <label v-if="peer" class="tick"
          ><input v-model="alsoBlock" type="checkbox" />{{ $t('Also block this person') }}</label
        >
        <button class="primary" :disabled="!reason">{{ $t('Prepare report') }}</button>
      </form>
    </template>
    <template v-else>
      <h2 v-if="mode === 'hide'">{{ $t('Hide this moment from discovery?') }}</h2>
      <h2 v-else-if="mode === 'block'">
        {{ name ? $t('Block {name}?').replace('{name}', name) : $t('Block user') }}
      </h2>
      <template v-else>
        <h2>{{ $t(reportTitle) }}</h2>
        <p>
          <bdi v-if="name">{{ name }} · </bdi>{{ $t(reason) }}
        </p>
        <p v-if="detail" dir="auto">{{ detail }}</p>
      </template>
      <p v-if="mode === 'block' || alsoBlock">
        {{ $t('Block this person? This ends contact and cancels undelivered letters.') }}
      </p>
      <p v-if="submitted && problem" role="status">{{ $t('Report submitted') }}</p>
      <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
      <button class="primary" :disabled="busy" @click="submit">
        {{ $t(submitLabel) }}
      </button>
      <button v-if="review && !submitted" class="text-button" :disabled="busy" @click="back">{{ $t('Back') }}</button>
    </template>
    <button v-if="!reporting || review" class="text-button" :disabled="busy" @click="dialog.close()">
      {{ $t('Cancel') }}
    </button>
  </dialog>
</template>

<style scoped>
.moment-more {
  background: #151020a6;
}
.moment-options,
.profile-options {
  background: #261d33;
  color: white;
  box-shadow: none;
}
.moment-options {
  inset: auto;
  inset-block-start: clamp(
    calc(var(--viewport-top) + var(--safe-top)),
    var(--menu-top),
    calc(var(--viewport-top) + var(--visible-height) - var(--safe-bottom) - 106px)
  );
  inset-inline-end: var(--menu-end);
  margin: 0;
  transform: none;
  width: 185px;
  padding: 4px;
  border-color: #63496f;
  border-radius: 18px;
}
.moment-options::backdrop {
  background: #0b061642;
  backdrop-filter: none;
}
.moment-options .list-row {
  min-height: 48px;
  padding: 0;
  padding-inline-start: 16px;
  border-color: #ffffff1f;
  font-weight: 600;
  color: white;
}
.moment-options .text-button {
  margin: 0;
  min-height: 48px;
  color: #e5d9ea;
  font-weight: 400;
}
.profile-options {
  width: min(327px, calc(100vw - 2 * var(--inset)));
  border-color: #60466c;
  border-radius: 24px;
}
.profile-options::backdrop {
  background: #090516b8;
  backdrop-filter: none;
}
.profile-options h2 {
  line-height: 28px;
}
.profile-options .list-row {
  border-color: #ffffff21;
  color: white;
}
.profile-options .list-row span {
  flex: none;
  border-radius: 14px;
  background: #321e37;
  padding: 10px;
}
.profile-options .text-button {
  margin: 7px auto 0;
  min-height: 46px;
  color: #f5dbed;
  font-size: 14px;
  font-weight: 600;
}
</style>
