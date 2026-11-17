/**
 * The single product logo used across the whole application.
 * It points at the local favicon asset so the brand mark stays consistent
 * everywhere and is never overridden by uploaded branding assets.
 */
export default function BrandLogo({ className = 'w-full h-full', alt = 'Globeslot logo' }) {
  return (
    <img
      src="/favicon.svg"
      alt={alt}
      className={`object-contain ${className}`}
      draggable="false"
    />
  )
}
