import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Preserves images under ~3.3MB untouched so C2PA / XMP / EXIF headers and
 * uncompressed sensor textures reach /api/detect intact. Larger files are
 * downscaled to 1280px high-quality JPEG for fast local inspection.
 */
export async function compressImageForDetection(
  dataUrl: string,
  maxDimension = 1280,
  quality = 0.92
): Promise<string> {
  if (typeof window === 'undefined' || !dataUrl.startsWith('data:image/')) {
    return dataUrl
  }
  // Preserve original bytes for images <= ~3.3MB so C2PA / EXIF provenance stays intact
  if (dataUrl.length < 4_500_000) {
    return dataUrl
  }

  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      try {
        let { width, height } = img
        if (width > maxDimension || height > maxDimension) {
          const scale = maxDimension / Math.max(width, height)
          width = Math.max(1, Math.round(width * scale))
          height = Math.max(1, Math.round(height * scale))
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(dataUrl)
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        const compressed = canvas.toDataURL('image/jpeg', quality)
        resolve(compressed.length < dataUrl.length ? compressed : dataUrl)
      } catch {
        resolve(dataUrl)
      }
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}
