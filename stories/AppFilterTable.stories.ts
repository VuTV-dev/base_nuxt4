import type { Meta, StoryObj } from '@storybook/vue3'
import { ref } from 'vue'
// Story files may be type-checked outside Nuxt's TS project references.
// The component exists and Storybook (Vite) can load it at runtime.
// @ts-expect-error - Vue SFC module resolution
import AppFilterTable from '../components/AppFilterTable.vue'

const meta: Meta<typeof AppFilterTable> = {
  title: 'Common/AppFilterTable',
  component: AppFilterTable,
  tags: ['autodocs'],
  args: {
    page: 1,
    perPage: 15,
    total: 123,
    lastPage: 9,
    pending: false,
    showPerPage: false,
    showPagination: true
  }
}

export default meta

type Story = StoryObj<typeof AppFilterTable>

export const Basic: Story = {
  render: (args: any) => ({
    components: { AppFilterTable },
    setup: () => {
      const page = ref(args.page)
      const perPage = ref(args.perPage)
      const name = ref('')

      const onSearch = () => {
        // noop for story
      }

      const onReset = () => {
        name.value = ''
      }

      return { args, page, perPage, name, onSearch, onReset }
    },
    template: `
      <div class="p-6">
        <AppFilterTable
          v-bind="args"
          v-model:page="page"
          v-model:perPage="perPage"
          @search="onSearch"
          @reset="onReset"
        >
          <template #filters>
            <div class="space-y-2">
              <UiLabel for="name">Search (Name)</UiLabel>
              <UiInput id="name" v-model="name" placeholder="Robot name" />
            </div>
          </template>

          <div class="rounded-lg border bg-card p-4 text-card-foreground">
            <div class="text-sm text-muted-foreground">
              Content area (table, etc.)
            </div>
          </div>
        </AppFilterTable>
      </div>
    `
  })
}
