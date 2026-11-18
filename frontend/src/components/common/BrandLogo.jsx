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
