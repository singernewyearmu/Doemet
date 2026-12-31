<script setup>
defineProps({ privacy: Boolean })
defineEmits(['close'])
</script>
<template>
  <article v-if="privacy">
    <p>
      {{
        $t(
          'Your agreement is saved in this browser and your session in this tab. Doemet stores accounts, profiles, posts, photos, messages and letter drafts on the server. Unsynced drafts stay on this device until saved.'
        )
      }}
    </p>
    <h2>{{ $t('When you email us') }}</h2>
    <p>
      {{
        $t(
          'Your email provider sends your chosen report, email address and message to doemet@gmail.com. Review the draft before sending. Do not include unnecessary personal information.'
        )
      }}
    </p>
    <h2>{{ $t('Your choices') }}</h2>
    <p>
      {{
        $t(
          'You choose which photos to share. Doemet does not access your contacts or precise location. Signing out ends the session. Clearing browser data does not delete your server account or messages you have already sent.'
        )
      }}
    </p>
  </article>
  <article v-else>
    <p>
      {{
        $t(
          'Doemet is for adults aged 18 and over. Respect other people’s privacy. Harassment, sexual exploitation, threats, scams and illegal content are not permitted. Do not share another person’s private information.'
        )
      }}
    </p>
    <p>
      {{
        $t(
          'Blocking and reporting are free. Conversations begin by mutual choice. Live rooms require active moderation.'
        )
      }}
    </p>
    <h2>{{ $t('User agreement') }}</h2>
    <p>
      {{
        $t(
          'Use Doemet for personal purposes. Only share material you have permission to use. Do not post hate speech, sexual or violent material, spam, impersonation or content involving minors. We may remove content and restrict accounts that violate these rules.'
        )
      }}
    </p>
    <p>
      {{
        $t('You can stop using Doemet at any time. Contact support to report a problem or appeal a decision.')
      }}
    </p>
  </article>
  <button type="button" class="primary" @click="$emit('close')">{{ $t('I Know') }}</button>
</template>
