export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuth()

  if (auth.isAuthenticated) return

  return navigateTo({
    path: '/auth/login',
    query: {
      redirect: to.fullPath
    }
  })
})
