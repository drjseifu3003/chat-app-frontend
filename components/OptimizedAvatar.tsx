"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useState } from "react"
import { cn } from "@/lib/utils"

interface OptimizedAvatarProps {
  src?: string | null
  alt: string
  fallback: string
  className?: string
}

export function OptimizedAvatar({ src, alt, fallback, className }: OptimizedAvatarProps) {
  const [imageError, setImageError] = useState(false)

  return (
    <Avatar className={cn(className)}>
      {src && !imageError ? (
        <AvatarImage
          src={src || "/placeholder.svg"}
          alt={alt}
          loading="lazy"
          onError={() => setImageError(true)}
          className="object-cover"
        />
      ) : (
        <AvatarFallback>{fallback}</AvatarFallback>
      )}
    </Avatar>
  )
}
