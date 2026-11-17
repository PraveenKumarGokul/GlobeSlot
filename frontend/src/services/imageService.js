import api from './api.js'

const imageMemoryCache = new Map()
const inflightRequests = new Map()

export const imageService = {
  uploadImage: async (fileOrData, metadata = {}, onProgress = null) => {
    let formData = null
    let jsonPayload = null

    if (fileOrData instanceof File || fileOrData instanceof Blob) {
      formData = new FormData()
      formData.append('file', fileOrData, fileOrData.name || 'image.png')
      if (metadata.category) formData.append('category', metadata.category)
      if (metadata.entityType) formData.append('entityType', metadata.entityType)
      if (metadata.entityId) formData.append('entityId', metadata.entityId)
      if (metadata.tenantId) formData.append('tenantId', metadata.tenantId)
      if (metadata.replaceExisting) formData.append('replaceExisting', 'true')
    } else if (typeof fileOrData === 'string') {
      jsonPayload = {
        image: fileOrData,
        originalFilename: metadata.originalFilename || 'image.png',
        mimeType: metadata.mimeType,
        category: metadata.category || 'general',
        entityType: metadata.entityType || null,
        entityId: metadata.entityId || null,
        tenantId: metadata.tenantId || null,
        replaceExisting: Boolean(metadata.replaceExisting),
      }
    } else {
      throw new Error('Invalid image payload. Expected a File, Blob, or Base64 string.')
    }

    const config = {
      headers: formData ? { 'Content-Type': 'multipart/form-data' } : { 'Content-Type': 'application/json' },
      onUploadProgress: (progressEvent) => {
        if (typeof onProgress === 'function' && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(percentCompleted)
        }
      },
    }

    const response = await api.post('/images', formData || jsonPayload, config)
    const result = response.data?.data || response.data

    if (result && result.id) {
      const cacheItem = {
        id: result.id,
        url: result.url || `/api/images/${result.id}/raw`,
        dataUri: result.dataUri || null,
        base64Data: result.base64Data || null,
        mimeType: result.mimeType || 'image/png',
      }
      imageMemoryCache.set(result.id, cacheItem)
    }

    return result
  },

  getImageById: async (id, { includeBase64 = true, forceRefresh = false } = {}) => {
    if (!id) return null

    if (!forceRefresh && imageMemoryCache.has(id)) {
      const cached = imageMemoryCache.get(id)
      if (!includeBase64 || cached.dataUri) {
        return cached
      }
    }

    if (!forceRefresh && inflightRequests.has(id)) {
      return inflightRequests.get(id)
    }

    const promise = (async () => {
      try {
        const response = await api.get(`/images/${id}?includeBase64=${includeBase64}`)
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

  getRawImageUrl: (id) => {
    if (!id) return ''
    if (String(id).startsWith('http://') || String(id).startsWith('https://') || String(id).startsWith('data:')) {
      return id
    }
    const cleanId = String(id).replace(/^\/api\/images\//, '').replace(/\/raw$/, '')
    return `/api/images/${cleanId}/raw`
  },

  getImagesByEntity: async (entityType, entityId, { category, includeBase64 = false } = {}) => {
    const params = new URLSearchParams()
    if (category) params.append('category', category)
    if (includeBase64) params.append('includeBase64', 'true')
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
    return response.data
  },

  clearCache: (id) => {
    if (id) {
      imageMemoryCache.delete(id)
    } else {
      imageMemoryCache.clear()
    }
  },
}

export default imageService
