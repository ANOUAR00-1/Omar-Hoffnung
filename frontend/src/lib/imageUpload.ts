import { MAX_IMAGE_LINK_LENGTH } from './imageLink'

export type UploadedImage = { url: string; alt: string }

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_FILE_BYTES = 12 * 1024 * 1024

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('read-failed'))
    reader.readAsDataURL(file)
  })
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('decode-failed'))
    image.src = source
  })
}

/**
 * Reads a picked file into a bounded, publishable image. Large photos are
 * downscaled before encoding so a handful of uploads stay inside the content
 * document and localStorage budgets. SVG is refused: it can carry scripts.
 */
export async function readImageFile(file: File, maxEdge = 1280, quality = 0.78): Promise<UploadedImage> {
  if (!ALLOWED_TYPES.includes(file.type)) throw new Error('unsupported-type')
  if (file.size > MAX_FILE_BYTES) throw new Error('too-large')

  const source = await readAsDataUrl(file)
  const image = await loadImage(source)
  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height))
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('canvas-failed')
  context.drawImage(image, 0, 0, width, height)

  let url = canvas.toDataURL('image/webp', quality)
  if (!url.startsWith('data:image/webp')) url = canvas.toDataURL('image/jpeg', quality)
  if (url.length > MAX_IMAGE_LINK_LENGTH) throw new Error('too-large')

  const alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
  return { url, alt }
}
