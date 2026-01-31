// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  srcDir: '.',
  compatibilityDate: '2026-01-31',
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000'
    }
  },
  modules: ['@nuxt/eslint', '@pinia/nuxt', '@nuxtjs/tailwindcss', '@nuxtjs/i18n', 'shadcn-nuxt'],
  css: ['~/assets/css/main.css'],
  nitro: {
    compatibilityDate: '2026-01-31'
  },
  shadcn: {
    prefix: 'Ui',
    componentDir: './components/ui'
  },
  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'ja',
    detectBrowserLanguage: false,
    langDir: 'locales',
    locales: [
      {
        code: 'ja',
        iso: 'ja-JP',
        name: '日本語',
        file: 'ja.json'
      }
    ],
    vueI18n: './i18n.config'
  }
})