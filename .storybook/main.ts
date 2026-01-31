import type { StorybookConfig } from '@storybook/vue3-vite'
import path from 'node:path'

const config: StorybookConfig = {
  stories: ['../stories/**/*.stories.@(ts|tsx|js|jsx|mdx)', '../components/**/*.stories.@(ts|tsx|js|jsx|mdx)'],
  addons: ['@storybook/addon-links', '@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: {
    name: '@storybook/vue3-vite',
    options: {}
  },
  docs: {
    autodocs: 'tag'
  },
  viteFinal: async (config) => {
    config.resolve ||= {}
    config.resolve.alias ||= {}

    const rootDir = path.resolve(__dirname, '..')

    // Support Nuxt-style aliases used across the codebase (e.g. `~/utils/cn`).
    Object.assign(config.resolve.alias, {
      '~': rootDir,
      '@': rootDir
    })

    return config
  }
}

export default config
