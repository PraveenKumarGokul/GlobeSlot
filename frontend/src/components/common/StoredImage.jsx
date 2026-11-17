import { useState, useEffect, useMemo } from 'react'
import imageService from '../../services/imageService.js'

export default function StoredImage({
  imageRef,
  alt = 'Image',
  className = '',
  fallback = null,
  preferBase64 = false,
  onClick = null,
  ...rest
}) {
  const [asyncSrc, setAsyncSrc] = useState('')
  const [loading, setLoading] = useState(false)
  const [hasError, setHasError] = useState(false)

  const directSrc = useMemo(() => {
    if (!imageRef) return ''
    const strRef = String(imageRef).trim()
    if (strRef.startsWith('data:') || strRef.startsWith('http://') || strRef.startsWith('https://')) {
      return strRef
    }
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    const isImageEndpoint = strRef.startsWith('/api/images/')
    const cleanId = isImageEndpoint
      ? strRef.replace(/^\/api\/images\//, '').replace(/\/raw$/, '')
      : strRef
    if (!uuidPattern.test(cleanId)) {
      return strRef
    }
    if (!preferBase64) {
      return `/api/images/${cleanId}/raw`
    }
    return ''
  }, [imageRef, preferBase64])

  useEffect(() => {
    if (!imageRef || directSrc || !preferBase64) {
      return
    }

    const strRef = String(imageRef).trim()
    const cleanId = strRef.startsWith('/api/images/')
      ? strRef.replace(/^\/api\/images\//, '').replace(/\/raw$/, '')
      : strRef

    let active = true
    Promise.resolve().then(() => {
      if (active) setLoading(true)
    })

    imageService
      .getImageById(cleanId, { includeBase64: true })
      .then((record) => {
        if (!active) return
        setAsyncSrc(record?.dataUri || `/api/images/${cleanId}/raw`)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setAsyncSrc(`/api/images/${cleanId}/raw`)
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [imageRef, directSrc, preferBase64])

  const src = directSrc || asyncSrc

  if (hasError || (!src && !loading)) {
    if (fallback) return fallback
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-semibold ${className}`}
        {...rest}
      >
        {alt ? alt.slice(0, 2).toUpperCase() : '?'}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
      onClick={onClick}
      {...rest}
    />
  )
}
