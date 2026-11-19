import { useState, useRef } from 'react'
import { Upload, X, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import imageService from '../../services/imageService.js'
import StoredImage from './StoredImage.jsx'
function getUploadErrorMessage(error, fallback) {
  const apiError = error?.response?.data?.error
  return (
    (typeof apiError === 'string' ? apiError : apiError?.message) ||
    error?.response?.data?.message ||
    error?.message ||
    fallback
  )
}

export default function ImageUploadWidget({
  currentImage = '',
  onImageUploaded,
  onImageRemoved = null,
  category = 'general',
  entityType = null,
  entityId = null,
  tenantId = null,
  replaceExisting = false,
  maxSizeBytes = 2 * 1024 * 1024,
  label = 'Upload Image',
  description = 'Supports JPEG, PNG, WebP, SVG (up to 2 MB)',
  className = '',
  previewClassName = 'w-24 h-24 rounded-2xl object-cover',
  disabled = false,
}) {
  const [preview, setPreview] = useState(currentImage || '')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const fileInputRef = useRef(null)

  const handleFileSelect = async (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return

    setErrorMessage('')
    setSuccessMessage('')

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
    if (!allowedMimes.includes(file.type)) {
      setErrorMessage('Please select a valid image file (JPEG, PNG, WebP, or SVG).')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    if (file.size > maxSizeBytes) {
      setErrorMessage(`The file is too large. Maximum size is ${Math.round(maxSizeBytes / (1024 * 1024))} MB.`)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    const localPreviewUrl = URL.createObjectURL(file)
    setPreview(localPreviewUrl)
    setUploading(true)
    setProgress(0)

    try {
      const result = await imageService.uploadImage(
        file,
        {
          category,
          entityType,
          entityId,
          tenantId,
          replaceExisting,
        },
        (p) => setProgress(p)
      )

      const imageId = result?.id
      if (!imageId) throw new Error('The image service did not return a stored image ID.')
      const finalUrl = result.rawUrl || `/api/images/${imageId}/raw`
      setPreview(finalUrl)
      if (typeof onImageUploaded === 'function') {
        await onImageUploaded(result)
      }
      setSuccessMessage('Image uploaded successfully.')
    } catch (err) {
      const msg = getUploadErrorMessage(err, 'Image upload failed.')
      setErrorMessage(msg)
      setPreview(currentImage || '')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleRemove = async () => {
    setErrorMessage('')
    setSuccessMessage('')
    try {
      if (typeof onImageRemoved === 'function') {
        await onImageRemoved()
      }
      setPreview('')
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (err) {
      const msg = getUploadErrorMessage(err, 'Image removal failed.')
      setErrorMessage(msg)
    }
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {label && <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</label>}

      <div className="flex items-center gap-4">
        {preview ? (
          <div className="relative group shrink-0">
            <StoredImage imageRef={preview} alt="Preview" className={`border border-slate-200 shadow-xs ${previewClassName}`} />
            {!disabled && !uploading && (
              <button
                type="button"
                onClick={handleRemove}
                className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition cursor-pointer"
                title="Remove image"
                aria-label="Remove image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div
            onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
            className={`border-2 border-dashed border-slate-300 dark:border-white/20 hover:border-violet-500 dark:hover:border-violet-400 rounded-2xl flex flex-col items-center justify-center p-4 cursor-pointer transition bg-slate-50 dark:bg-white/5 hover:bg-violet-50/50 dark:hover:bg-white/10 text-slate-400 dark:text-white/60 hover:text-violet-600 dark:hover:text-white ${previewClassName}`}
          >
            <Upload className="w-6 h-6 mb-1" />
            <span className="text-[10px] font-semibold text-center leading-tight">Select</span>
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            onChange={handleFileSelect}
            className="hidden"
            disabled={disabled || uploading}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || uploading}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 hover:bg-slate-50 dark:hover:bg-white/15 text-xs font-semibold text-slate-700 dark:text-white transition shadow-2xs cursor-pointer disabled:opacity-60"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-600 dark:text-violet-400" /> : <Upload className="w-3.5 h-3.5" />}
            <span>{uploading ? `Uploading (${progress}%)` : preview ? 'Change Image' : 'Choose File'}</span>
          </button>

          {description && <p className="text-[11px] text-slate-500 dark:text-slate-400">{description}</p>}
        </div>
      </div>

      {uploading && (
        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div className="bg-violet-600 h-full transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      )}

      {errorMessage && (
        <p className="flex items-center gap-1.5 text-xs text-rose-600 font-medium" role="alert">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </p>
      )}

      {successMessage && (
        <p className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium" role="status">
          <CheckCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{successMessage}</span>
        </p>
      )}
    </div>
  )
}
