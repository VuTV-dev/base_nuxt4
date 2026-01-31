import type { Preview } from '@storybook/vue3'
import { setup } from '@storybook/vue3'
import { createPinia } from 'pinia'

import '../assets/css/main.css'

import UiButton from '../components/ui/button/Button.vue'
import UiInput from '../components/ui/input/Input.vue'
import UiLabel from '../components/ui/label/Label.vue'

setup((app) => {
  // Mimic Nuxt component auto-registration for shadcn components.
  app.component('UiButton', UiButton)
  app.component('UiInput', UiInput)
  app.component('UiLabel', UiLabel)

  // Common Nuxt runtime conveniences used by templates.
  app.component('NuxtLink', {
    props: {
      to: {
        type: [String, Object],
        required: true
      }
    },
    template: '<a :href="typeof to === \"string\" ? to : (to?.path || \"#\")"><slot /></a>'
  })

  // Pinia stores often appear in components.
  app.use(createPinia())

  // i18n fallback: allow using `$t('key')` without Nuxt i18n context.
  app.config.globalProperties.$t = (key: string) => key
})

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } }
  }
}

export default preview
