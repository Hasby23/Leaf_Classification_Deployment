const ACCEPTED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const MAX_BYTES = 10 * 1024 * 1024

export function validateImageFile(file: File): string | null {
  const hasValidType =
    ACCEPTED_MIME_TYPES.has(file.type) || /\.(png|jpe?g|webp)$/i.test(file.name)

  if (!hasValidType) {
    return 'Unsupported file format. Please choose a PNG, JPG, JPEG, or WebP leaf photo.'
  }
  if (file.size > MAX_BYTES) {
    return 'Image exceeds the 10 MB limit. Please select a smaller photograph.'
  }
  return null
}
