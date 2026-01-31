# base_nuxt4 (Admin)

Mục tiêu repo này là cung cấp **base Nuxt 4** theo hướng “tách bạch”:

- **Schema validate** nằm trong `validations/` để tái sử dụng (create/update dùng chung)
- **Composables** chỉ xử lý **logic/API/state** (không ôm schema/field)
- **Pages** dùng `vee-validate` + base helper `useApiForm()` để bind field + auto show lỗi 422 dưới input

---

## Scripts

```bash
pnpm install
pnpm dev

# Dev server cho e2e
pnpm dev:test   # http://localhost:3005
pnpm test:e2e
```

---

## Cấu trúc thư mục (quan trọng)

### 1) `validations/` — schema & rule dùng lại

- `validations/common/messages.ts`: message chung (required/email/maxLength/…)
- `validations/common/rules.ts`: helper rule chung (`required`, `email`, `maxLength`, `phone`, …)
- `validations/auth/schemas.ts`: schema auth (export dạng constant) để page khác reuse

Quy ước:

- Schema nên export dạng **constant** (vd `export const loginSchema = ...`) để form create/update import dùng lại.
- Tránh đặt schema trong composable auth; schema thuộc về `validations/`.

### 2) `types/` — typing dữ liệu từ backend

- `types/api/common.ts`: `ApiResponse<T>` (success/error)
- `types/api/auth.ts`: request/response types cho auth

### 3) `plugins/fetch.ts` + `utils/fetchUtils.ts` — common API fetch

- `plugins/fetch.ts` tạo `$fetch` client theo `runtimeConfig.public.apiBase`
- `utils/fetchUtils.ts` gắn token header + bắt lỗi response

Đặc biệt: nếu backend trả **422** theo format Laravel `{ errors: { field: [message] } }` thì sẽ throw `ApiValidationError`.

### 4) `utils/apiValidation.ts` — bridge 422 → vee-validate

- `ApiValidationError`: error chuẩn hoá cho HTTP 422
- `applyValidationErrorsToForm(error, setErrors)`: map `{field: [msg]}` → `{field: msg}` rồi bơm vào `vee-validate`.

### 5) `composables/` — chỉ logic, không ôm schema

Ví dụ `composables/auth/*`:

- chỉ gọi store/API, set `isSubmitting`, set `apiError`
- nếu là `ApiValidationError` thì **rethrow** để page setErrors

### 6) `composables/forms/useApiForm.ts` — base form cho mọi page

Đây là “base common” để form khác chỉ cần:

- cung cấp `validationSchema`
- cung cấp `initialValues`
- inject `submit(values)` (logic/API)

Nó sẽ tự:

- chạy validate client-side (vee-validate)
- catch 422 backend và `setErrors()` để render lỗi đỏ dưới field
- set `apiError` cho lỗi không phải 422

Xem thêm: `composables/forms/README.md`.

---

## Pattern chuẩn: tạo một form mới

### Bước 1: tạo schema trong `validations/<domain>/schemas.ts`

Ví dụ pseudo:

```ts
// validations/user/schemas.ts
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { rules } from '~/validations/common/rules'

export const userUpsertSchema = toTypedSchema(z.object({
	name: rules.required(),
	email: rules.email(),
}))
```

### Bước 2: tạo composable logic `composables/<domain>/useXxx.ts`

- chỉ lo API call / state
- không tạo `useForm/useField` ở đây

### Bước 3: page dùng `useApiForm()` + `useField()`

```ts
import { useApiForm } from '~/composables/forms/useApiForm'
import { useField } from 'vee-validate'
import { userUpsertSchema } from '~/validations/user/schemas'

const { onSubmit, errors, apiError, isSubmitting } = useApiForm({
	validationSchema: userUpsertSchema,
	initialValues: { name: '', email: '' },
	submit: async (values) => {
		// call API composable/store here
	}
})

const { value: name } = useField('name')
const { value: email } = useField('email')
```

Template:

```vue
<UiInput v-model="email" />
<p v-if="errors.email" class="text-sm text-destructive">{{ errors.email }}</p>
```

---

## Example thực tế: form Create/Update dùng chung schema

Mục tiêu:

- Create và Update dùng chung **1 schema** (`validations/user/schemas.ts`)
- Page chỉ viết template + bind field
- Submit gọi composable/service (logic/API)
- Nếu backend trả 422 `{ errors: { email: [..] } }` thì lỗi hiện đỏ ngay dưới field

### 1) Schema dùng chung

```ts
// validations/user/schemas.ts
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { rules } from '~/validations/common/rules'

export const userUpsertSchema = toTypedSchema(
	z.object({
		name: rules.required(),
		email: rules.email(),
		phone: rules.phone().optional()
	})
)
```

### 2) Composable logic/API (không ôm form)

```ts
// composables/user/useUserApi.ts
export function useUserApi() {
	const createUser = async (payload: { name: string; email: string; phone?: string }) => {
		await $fetch('/api/admin/users', { method: 'POST', body: payload })
	}

	const updateUser = async (id: string, payload: { name: string; email: string; phone?: string }) => {
		await $fetch(`/api/admin/users/${id}`, { method: 'PUT', body: payload })
	}

	return { createUser, updateUser }
}
```

### 3) Create page

```ts
// pages/admin/users/new.vue (script setup)
import { useApiForm } from '~/composables/forms/useApiForm'
import { useField } from 'vee-validate'
import { userUpsertSchema } from '~/validations/user/schemas'
import { useUserApi } from '~/composables/user/useUserApi'

const { createUser } = useUserApi()

const { onSubmit, errors, apiError, isSubmitting } = useApiForm({
	validationSchema: userUpsertSchema,
	initialValues: { name: '', email: '', phone: '' },
	submit: async (values) => {
		await createUser(values)
		await navigateTo('/admin/users')
	}
})

const { value: name } = useField<string>('name')
const { value: email } = useField<string>('email')
const { value: phone } = useField<string>('phone')
```

Template (ý chính):

```vue
<UiInput v-model="email" />
<p v-if="errors.email" class="text-sm text-destructive">{{ errors.email }}</p>
```

### 4) Update page (load data rồi set initial bằng `setFieldValue`)

```ts
// pages/admin/users/[id].vue (script setup)
import { useApiForm } from '~/composables/forms/useApiForm'
import { useField, useFormContext } from 'vee-validate'
import { userUpsertSchema } from '~/validations/user/schemas'
import { useUserApi } from '~/composables/user/useUserApi'

const route = useRoute()
const id = String(route.params.id)
const { updateUser } = useUserApi()

const form = useApiForm({
	validationSchema: userUpsertSchema,
	initialValues: { name: '', email: '', phone: '' },
	submit: async (values) => {
		await updateUser(id, values)
	}
})

// bind fields
const { value: name } = useField<string>('name')
const { value: email } = useField<string>('email')
const { value: phone } = useField<string>('phone')

// preload from API
const { setFieldValue } = useFormContext() // same form context created by useApiForm
onMounted(async () => {
	const data = await $fetch(`/api/admin/users/${id}`)
	setFieldValue('name', data.name)
	setFieldValue('email', data.email)
	setFieldValue('phone', data.phone ?? '')
})
```

Ghi chú: nếu endpoint trả key khác với form (vd `phone_number`), dùng `mapBackendField` trong `useApiForm()`.

---

## Lưu ý mapping field error 422

- Key từ backend (vd `password_confirmation`) phải match đúng key trong form.
- Nếu backend dùng key khác, dùng `mapBackendField(field)` trong `useApiForm()` để map.

