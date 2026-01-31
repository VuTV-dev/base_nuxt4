import type { Meta, StoryObj } from '@storybook/vue3'
import UiButton from '../components/ui/button/Button.vue'

const meta: Meta<typeof UiButton> = {
  title: 'UI/Button',
  component: UiButton,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'outline', 'ghost', 'destructive']
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'lg', 'icon']
    }
  },
  args: {
    variant: 'default',
    size: 'default',
    disabled: false
  }
}

export default meta

type Story = StoryObj<typeof UiButton>

export const Default: Story = {
  render: (args) => ({
    components: { UiButton },
    setup: () => ({ args }),
    template: '<UiButton v-bind="args">Button</UiButton>'
  })
}

export const Outline: Story = {
  args: { variant: 'outline' },
  render: (args) => ({
    components: { UiButton },
    setup: () => ({ args }),
    template: '<UiButton v-bind="args">Outline</UiButton>'
  })
}
