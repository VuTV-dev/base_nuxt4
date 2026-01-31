<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    page: number
    perPage: number
    total?: number
    lastPage?: number
    pending?: boolean
    perPageOptions?: number[]
    showPerPage?: boolean
    showPagination?: boolean
  }>(),
  {
    pending: false,
    perPageOptions: () => [10, 15, 25, 50, 100],
    showPerPage: false,
    showPagination: true
  }
)

const emit = defineEmits<{
  (e: 'update:page', value: number): void
  (e: 'update:perPage', value: number): void
  (e: 'search'): void
  (e: 'reset'): void
}>()

const slots = useSlots()

const pageModel = computed({
  get: () => props.page,
  set: (v: number) => emit('update:page', v)
})

const perPageModel = computed({
  get: () => props.perPage,
  set: (v: number) => emit('update:perPage', v)
})

const computedLastPage = computed(() => {
  if (typeof props.lastPage === 'number' && props.lastPage > 0) return props.lastPage
  if (typeof props.total === 'number') return Math.max(1, Math.ceil(props.total / props.perPage))
  return Math.max(1, props.page)
})

const from = computed(() => {
  if (typeof props.total !== 'number') return undefined
  if (props.total <= 0) return 0
  return (props.page - 1) * props.perPage + 1
})

const to = computed(() => {
  if (typeof props.total !== 'number') return undefined
  if (props.total <= 0) return 0
  return Math.min(props.page * props.perPage, props.total)
})

const onSubmit = () => emit('search')
const onReset = () => emit('reset')

const onPrev = () => {
  if (props.page <= 1) return
  emit('update:page', props.page - 1)
  emit('search')
}

const onNext = () => {
  if (props.page >= computedLastPage.value) return
  emit('update:page', props.page + 1)
  emit('search')
}
</script>

<template>
  <div class="space-y-4">
    <div v-if="slots.filters" class="rounded-lg border bg-card p-4 text-card-foreground">
      <form class="flex flex-col gap-3 sm:flex-row sm:items-end" @submit.prevent="onSubmit">
        <div class="w-full">
          <slot name="filters" />
        </div>

        <div class="flex gap-2">
          <UiButton type="submit" :disabled="pending">Search</UiButton>
          <UiButton type="button" variant="outline" :disabled="pending" @click="onReset">Clear</UiButton>
          <slot name="extra-actions" />
        </div>
      </form>
    </div>

    <slot />

    <div v-if="showPagination" class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div class="text-sm text-muted-foreground">
        <template v-if="typeof total === 'number'">
          Showing {{ from }}–{{ to }} of {{ total }}
        </template>
        <template v-else>
          Page {{ page }}
        </template>
      </div>

      <div class="flex items-center gap-2">
        <div v-if="showPerPage" class="flex items-center gap-2">
          <span class="text-sm text-muted-foreground">Per page</span>
          <select
            v-model.number="perPageModel"
            class="h-9 rounded-md border bg-background px-2 text-sm"
            :disabled="pending"
            @change="emit('search')"
          >
            <option v-for="n in perPageOptions" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>

        <UiButton variant="outline" size="sm" :disabled="pending || pageModel <= 1" @click="onPrev">Prev</UiButton>
        <div class="text-sm text-muted-foreground">{{ pageModel }} / {{ computedLastPage }}</div>
        <UiButton
          variant="outline"
          size="sm"
          :disabled="pending || pageModel >= computedLastPage"
          @click="onNext"
        >
          Next
        </UiButton>
      </div>
    </div>
  </div>
</template>
