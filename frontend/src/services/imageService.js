import api from './api.js'

const imageMemoryCache = new Map()
const inflightRequests = new Map()
const imageUrlCache = new Map()

function getImageUrl(id) {
  const cached = imageUrlCache.get(id)
  if (cached && cached.expiresAt > Date.now()) return cached.promise

  const entry = { expiresAt: Date.now() + 50 * 60 * 1000 }
  entry.promise = api.get(`/images/${id}/url`)
    .then((response) => response.data?.data || { url: `/api/images/${id}/raw` })
    .catch((error) => {
      if (error.response?.status === 404) {
        entry.expiresAt = Date.now() + 30 * 1000
        return { missing: true }
      }
      imageUrlCache.delete(id)
      throw error
    })
  imageUrlCache.set(id, entry)
  return entry.promise
}

export const imageService = {
  uploadImage: async (fileOrData, metadata = {}, onProgress = null) => {
    if (!(fileOrData instanceof File || fileOrData instanceof Blob)) {
      throw new Error('Choose an image file to upload.')
    }
    if (fileOrData.size > 2 * 1024 * 1024) {
      throw new Error('Image uploads must be 2 MB or smaller.')
    }

    const formData = new FormData()
    formData.append('file', fileOrData, fileOrData.name || 'image.png')
    if (metadata.category) formData.append('category', metadata.category)
    if (metadata.entityType) formData.append('entityType', metadata.entityType)
    if (metadata.entityId) formData.append('entityId', metadata.entityId)
    if (metadata.tenantId) formData.append('tenantId', metadata.tenantId)
    if (metadata.replaceExisting) formData.append('replaceExisting', 'true')

    const config = {
      headers: {
        'Content-Type': undefined,
      },
      onUploadProgress: (progressEvent) => {
        if (typeof onProgress === 'function' && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(percentCompleted)
        }
      },
    }

    const response = await api.post('/images', formData, config)
    const result = response.data?.data || response.data

    if (result && result.id) {
      imageUrlCache.delete(result.id)
      const cacheItem = {
        id: result.id,
        url: result.url || `/api/images/${result.id}/raw`,
        mimeType: result.mimeType || 'image/png',
      }
      imageMemoryCache.set(result.id, cacheItem)
    }

    return result
  },

  getImageById: async (id, { forceRefresh = false } = {}) => {
    if (!id) return null

    if (!forceRefresh && imageMemoryCache.has(id)) {
      const cached = imageMemoryCache.get(id)
      return cached
    }

    if (!forceRefresh && inflightRequests.has(id)) {
      return inflightRequests.get(id)
    }

    const promise = (async () => {
      try {
        const response = await api.get(`/images/${id}`)
        const data = response.data?.data || response.data
        if (data) {
          imageMemoryCache.set(id, data)
        }
        return data
      } finally {
        inflightRequests.delete(id)
      }
    })()

    inflightRequests.set(id, promise)
    return promise
  },

  getImageUrl: async (id) => {
    if (!id) return ''
    return getImageUrl(id)
  },

  getImageContent: async (id) => {
    const response = await api.get(`/images/${id}/content`, { responseType: 'blob' })
    return response.data
  },

  getRawImageUrl: (id) => {
    if (!id) return ''
    if (String(id).startsWith('http://') || String(id).startsWith('https://') || String(id).startsWith('data:')) {
      return id
    }
    const cleanId = String(id).replace(/^\/api\/images\//, '').replace(/\/raw$/, '')
    return `/api/images/${cleanId}/raw`
  },

  getImagesByEntity: async (entityType, entityId, { category } = {}) => {
    const params = new URLSearchParams()
    if (category) params.append('category', category)
    const query = params.toString() ? `?${params.toString()}` : ''

    const response = await api.get(`/images/entity/${encodeURIComponent(entityType)}/${encodeURIComponent(entityId)}${query}`)
    const list = response.data?.data || response.data || []
    list.forEach((item) => {
      if (item && item.id) {
        imageMemoryCache.set(item.id, item)
      }
    })
    return list
  },

  deleteImage: async (id) => {
    if (!id) return false
    const cleanId = String(id).replace(/^\/api\/images\//, '').replace(/\/raw$/, '')
    const response = await api.delete(`/images/${cleanId}`)
    imageMemoryCache.delete(cleanId)
    imageMemoryCache.delete(id)
    imageUrlCache.delete(cleanId)
    return response.data
  },

  clearCache: (id) => {
    if (id) {
      imageMemoryCache.delete(id)
      imageUrlCache.delete(id)
    } else {
      imageMemoryCache.clear()
      imageUrlCache.clear()
    }
  },
}

export default imageService
