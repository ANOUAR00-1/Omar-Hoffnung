import { describe, expect, it } from 'vitest'
import { safeHttpsUrl, safeTelephoneHref } from '../frontend/src/lib/urlSafety'

describe('safeHttpsUrl', () => {
  it('accepts secure absolute URLs', () => {
    expect(safeHttpsUrl('https://maps.google.com/?q=Agadir', 'https://fallback.example/'))
      .toBe('https://maps.google.com/?q=Agadir')
  })

  it.each([
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'http://insecure.example/',
    '//untrusted.example/path',
    'https://user:password@example.com/',
    'not a URL',
    undefined,
  ])('falls back for unsafe or invalid input: %s', (value) => {
    expect(safeHttpsUrl(value, 'https://fallback.example/')).toBe('https://fallback.example/')
  })
})

describe('safeTelephoneHref', () => {
  it('normalizes a telephone link to a numeric international format', () => {
    expect(safeTelephoneHref('tel:+212 22-09-87-15-06', 'tel:+212000000000'))
      .toBe('tel:+2122209871506')
  })

  it('rejects executable schemes and malformed telephone links', () => {
    expect(safeTelephoneHref('javascript:alert(1)', 'tel:+212000000000')).toBe('tel:+212000000000')
    expect(safeTelephoneHref('tel:1;alert(1)', 'tel:+212000000000')).toBe('tel:+212000000000')
  })
})
