import { describe, expect, it } from 'vitest'
import { imageIdentity, isUsableImageLink, MAX_IMAGE_LINK_LENGTH, sameImageSource } from '../frontend/src/lib/imageLink'

describe('image links', () => {
  it('accepts http(s) and bounded raster data URLs', () => {
    expect(isUsableImageLink('https://example.com/a.jpg')).toBe(true)
    expect(isUsableImageLink('data:image/jpeg;base64,/9j/4AAQSkZJRg==')).toBe(true)
    expect(isUsableImageLink('')).toBe(true)
  })

  it('refuses executable payloads and oversized images', () => {
    expect(isUsableImageLink('data:text/html,<script>alert(1)</script>')).toBe(false)
    expect(isUsableImageLink('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false)
    expect(isUsableImageLink(`data:image/png;base64,${'A'.repeat(MAX_IMAGE_LINK_LENGTH)}`)).toBe(false)
    expect(isUsableImageLink('javascript:alert(1)')).toBe(false)
  })
})

describe('image identity', () => {
  it('treats CDN size and quality variants of one photo as the same image', () => {
    const library = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85'
    const hero = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=2000&q=80'
    expect(sameImageSource(library, hero)).toBe(true)
    expect(imageIdentity(library)).toBe(imageIdentity(hero))
  })

  it('keeps different photos and uploads apart', () => {
    const a = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85'
    const b = 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=85'
    expect(sameImageSource(a, b)).toBe(false)
    const uploadA = 'data:image/webp;base64,UklGRg=='
    const uploadB = 'data:image/webp;base64,UklGRw=='
    expect(sameImageSource(uploadA, uploadA)).toBe(true)
    expect(sameImageSource(uploadA, uploadB)).toBe(false)
    expect(sameImageSource('', '')).toBe(false)
  })
})
