export const TOKEN_KEY = 'token'

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

const getAuthHeaders = () => {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const parseJsonSafe = async (response) => {
  try {
    return await response.json()
  } catch {
    return null
  }
}

export const buildSidebarUser = (user) => ({
  name: user?.name || 'Guest',
  plan: 'Free plan',
  avatar: user?.avatar || null,
})

export const fetchCurrentUser = async () => {
  try {
    const response = await fetch('/api/auth/me', {
      credentials: 'include',
      headers: getAuthHeaders(),
    })
    if (!response.ok) return null
    const result = await parseJsonSafe(response)
    return result?.success ? result.data.user : null
  } catch {
    return null
  }
}

export const logoutUser = async () => {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    })
  } catch {
    // Ignore network failures on logout; local token is still cleared.
  }
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Ignore storage access errors.
  }
}

export const fetchFeedPosts = async ({ author, limit } = {}) => {
  const params = new URLSearchParams()
  if (author) params.set('author', author)
  if (limit) params.set('limit', String(limit))

  const queryString = params.toString()
  const response = await fetch(`/api/posts${queryString ? `?${queryString}` : ''}`)
  const result = await parseJsonSafe(response)

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || 'Unable to load posts')
  }

  return result.data.posts
}

export const fetchMyPosts = async () => {
  const response = await fetch('/api/posts/me', {
    credentials: 'include',
    headers: getAuthHeaders(),
  })
  const result = await parseJsonSafe(response)

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || 'Unable to load your posts')
  }

  return result.data.posts
}

export const createPost = async ({
  title,
  description,
  category,
  tags,
  sourcePlatform,
  originalUrl,
  imageFile,
  status,
}) => {
  const formData = new FormData()
  formData.append('title', title || '')
  formData.append('description', description || '')
  formData.append('category', category || '')
  formData.append('tags', JSON.stringify(tags || []))
  formData.append('sourcePlatform', sourcePlatform || '')
  formData.append('originalUrl', originalUrl || '')
  formData.append('status', status)

  if (imageFile) {
    formData.append('image', imageFile)
  }

  const response = await fetch('/api/posts', {
    method: 'POST',
    credentials: 'include',
    headers: getAuthHeaders(),
    body: formData,
  })
  const result = await parseJsonSafe(response)

  if (!response.ok || !result?.success) {
    const error = new Error(result?.message || 'Unable to save post')
    error.status = response.status
    throw error
  }

  return result.data.post
}
