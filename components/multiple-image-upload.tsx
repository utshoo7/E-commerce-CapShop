'use client'

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useState } from "react"
import { X } from "lucide-react"

interface MultipleImageUploadProps {
  label: string
  value: string[]
  disabled?: boolean
  onFilesSelected: (files: File[]) => void
  onRemoveExistingImage?: (url: string) => void
}

export function MultipleImageUpload({
  label,
  value = [],
  disabled,
  onFilesSelected,
  onRemoveExistingImage
}: MultipleImageUploadProps) {
  // Filter out empty strings from the initial value
  const validInitialValue = value.filter(url => url && url.trim() !== '')
  const [previewUrls, setPreviewUrls] = useState<string[]>(validInitialValue)
  const [newFiles, setNewFiles] = useState<File[]>([])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      const newPreviews: string[] = []
      let filesProcessed = 0

      files.forEach((file) => {
        const reader = new FileReader()
        reader.onloadend = () => {
          newPreviews.push(reader.result as string)
          filesProcessed++

          if (filesProcessed === files.length) {
            setPreviewUrls([...previewUrls, ...newPreviews])
            setNewFiles([...newFiles, ...files])
            onFilesSelected([...newFiles, ...files])
          }
        }
        reader.readAsDataURL(file)
      })
    }
  }

  const removeImage = (index: number) => {
    const filteredUrls = previewUrls.filter(url => url && url.trim() !== '')
    const isExisting = index < validInitialValue.length
    
    if (isExisting) {
      const removedUrl = filteredUrls[index]
      onRemoveExistingImage?.(removedUrl)
    }

    setPreviewUrls(previewUrls.filter((_, i) => i !== index))
    
    if (!isExisting) {
      const newFileIndex = index - validInitialValue.length
      setNewFiles(newFiles.filter((_, i) => i !== newFileIndex))
      onFilesSelected(newFiles.filter((_, i) => i !== newFileIndex))
    }
  }

  return (
    <div>
      <div className="space-y-2">
        <Label htmlFor="images">{label}</Label>
        <Input
          id="images"
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          disabled={disabled}
        />
        <p className="text-sm text-muted-foreground">
          Upload multiple images for this {label.toLowerCase()} (JPEG, PNG, WEBP, or GIF, max 5MB each)
        </p>

        {previewUrls.length > 0 && (
          <div className="space-y-2">
            <Label>{label} Preview ({previewUrls.length} image{previewUrls.length !== 1 ? 's' : ''})</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {previewUrls
                .filter(url => url && url.trim() !== '')
                .map((url, index) => (
                <div key={index} className="relative group">
                  <div className="relative w-full aspect-square border rounded-lg overflow-hidden bg-muted">
                    <Image
                      src={url}
                      alt={`${label} preview ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6"
                    onClick={() => removeImage(index)}
                    disabled={disabled}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  {index < validInitialValue.length && (
                    <div className="absolute top-1 left-1 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                      Existing
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
