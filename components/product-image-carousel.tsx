'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ProductImageCarouselProps {
  images: string[]
  productName: string
  className?: string
}

export function ProductImageCarousel({
  images,
  productName,
  className = ''
}: ProductImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const startX = useRef(0)
  const isDragging = useRef(false)

  if (!images || images.length === 0) {
    return (
      <div className={`w-full h-64 bg-muted rounded-lg flex items-center justify-center text-muted-foreground ${className}`}>
        No images
      </div>
    )
  }

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    )
  }

  const goToNext = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    )
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX
    isDragging.current = true
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging.current) return
    isDragging.current = false
    
    const endX = e.clientX
    const difference = startX.current - endX
    const swipeThreshold = 50

    if (Math.abs(difference) > swipeThreshold) {
      if (difference > 0) {
        // Swiped left - show next image
        goToNext()
      } else {
        // Swiped right - show previous image
        goToPrevious()
      }
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX
    isDragging.current = true
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isDragging.current) return
    isDragging.current = false
    
    const endX = e.changedTouches[0].clientX
    const difference = startX.current - endX
    const swipeThreshold = 50

    if (Math.abs(difference) > swipeThreshold) {
      if (difference > 0) {
        // Swiped left - show next image
        goToNext()
      } else {
        // Swiped right - show previous image
        goToPrevious()
      }
    }
  }

  return (
    <div className={`relative w-full group ${className}`}>
      <div 
        className="relative w-full aspect-square bg-muted rounded-lg overflow-hidden cursor-grab active:cursor-grabbing select-none"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Image
          src={images[currentIndex]}
          alt={`${productName} - ${currentIndex + 1}`}
          fill
          className="object-cover pointer-events-none"
          priority
          draggable={false}
        />
      </div>

      {images.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 hover:bg-black/70 text-white"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 hover:bg-black/70 text-white"
            onClick={goToNext}
          >
            <ChevronRight className="h-6 w-6" />
          </Button>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex ? 'bg-white w-6' : 'bg-white/50'
                }`}
                aria-label={`Go to image ${index + 1}`}
              />
            ))}
          </div>

          <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-sm">
            {currentIndex + 1} / {images.length}
          </div>
        </>
      )}
    </div>
  )
}
