import { useEffect, useState } from 'react'
import imageService from '../../services/imageService.js'

function clearStaleCachedAvatar(imageId) {
  try {
    const storedUser = localStorage.getItem('globeslot_user')
    if (!storedUser) return

    const user = JSON.parse(storedUser)
    const avatarKeys = ['avatarUrl', 'avatar', 'photoURL']
    const hasStaleAvatar = avatarKeys.some((key) => {
      const value = String(user?.[key] || '')
      const storedId = value
        .replace(/^\/api\/images\//, '')
        .replace(/\/raw$/, '')
      return storedId === imageId
    })
    if (!hasStaleAvatar) return

    for (const key of avatarKeys) {
      const value = String(user[key] || '')
      const storedId = value.replace(/^\/api\/images\//, '').replace(/\/raw$/, '')
      if (storedId === imageId) user[key] = null
    }
    localStorage.setItem('globeslot_user', JSON.stringify(user))
    window.dispatchEvent(new Event('auth:refresh'))
  } catch {
    // Ignore unavailable or invalid cached profile data.
  }
}

export default function StoredImage({
  imageRef,
  alt = 'Image',
  className = '',
  fallback = null,
  onClick = null,
  ...rest
}) {
  const imageValue = String(imageRef || '').trim()
  const isLocalFileReference = /^(?:file:|[a-z]:[\\/]|\\\\)/i.test(imageValue)
  const safeImageValue = isLocalFileReference ? '' : imageValue
  const [signedImage, setSignedImage] = useState(null)
  const [failedImageRef, setFailedImageRef] = useState(null)
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  const cleanId = safeImageValue.startsWith('/api/images/')
    ? safeImageValue.replace(/^\/api\/images\//, '').replace(/[?#].*$/, '').replace(/\/raw$/, '')
    : safeImageValue
  const isStoredImage = uuidPattern.test(cleanId)

  useEffect(() => {
    if (!isStoredImage) return undefined

    let active = true
    let blobUrl = ''
    imageService.getImageUrl(cleanId)
      .then(async (image) => {
        if (image.missing) {
          clearStaleCachedAvatar(cleanId)
          if (active) setFailedImageRef(imageRef)
          return
        }
        if (image.url) {
          if (active) setSignedImage({ id: cleanId, src: image.url })
          return
        }
        if (image.legacy) {
          const blob = await imageService.getImageContent(cleanId)
          blobUrl = URL.createObjectURL(blob)
          if (active) setSignedImage({ id: cleanId, src: blobUrl })
          return
        }
        if (active) setSignedImage({ id: cleanId, src: `/api/images/${cleanId}/raw` })
      })
      .catch((error) => {
        if (!active) return
        if (error.response?.status === 404) {
          clearStaleCachedAvatar(cleanId)
          setFailedImageRef(imageRef)
          return
        }
        setSignedImage({ id: cleanId, src: `/api/images/${cleanId}/raw` })
      })

    return () => {
      active = false
      if (blobUrl) URL.revokeObjectURL(blobUrl)
    }
  }, [cleanId, imageRef, isStoredImage])

  const src = isStoredImage
    ? signedImage?.id === cleanId ? signedImage.src : ''
    : safeImageValue

  if (failedImageRef === imageRef || !src) {
    if (fallback) return fallback
    return (
      <div
        className={`flex items-center justify-center bg-linear-to-tr from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold select-none ${className}`}
        {...rest}
      >
        {alt ? alt.trim().slice(0, 2).toUpperCase() : (
          <svg className="w-1/2 h-1/2 opacity-60" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
        )}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onClick={onClick}
      onError={() => setFailedImageRef(imageRef)}
      {...rest}
    />
  )
}
