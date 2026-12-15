import { useState } from 'react'
import './BarbershopLogo.css'

type BarbershopLogoProps = {
  logoUrl?: string | null
  showNameWhenMissing?: boolean
  name: string
  className?: string
}

export default function BarbershopLogo({
  logoUrl,
  showNameWhenMissing = false,
  name,
  className,
}: BarbershopLogoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const uploadedUrl = logoUrl?.trim()
  if (!uploadedUrl || uploadedUrl === failedUrl) {
    return showNameWhenMissing ? (
      <span className={`barbershop-logo-name ${className ?? ''}`}>{name}</span>
    ) : null
  }

  return (
    <img
      key={uploadedUrl}
      src={uploadedUrl}
      alt={name}
      className={className}
      onError={() => setFailedUrl(uploadedUrl)}
    />
  )
}
