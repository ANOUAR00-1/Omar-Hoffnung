import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { EyeFollow } from '../frontend/src/components/ui/EyeFollow'

describe('EyeFollow component', () => {
  it('renders two eyes with pupils and aria-hidden', () => {
    const html = renderToString(<EyeFollow />)
    expect(html).toContain('eye-follow')
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('eye-follow__eye')
    expect(html).toContain('eye-follow__pupil')
  })

  it('accepts custom size and colors', () => {
    const html = renderToString(
      <EyeFollow size={24} pupilSize={9} eyeColor="#FFFFFF" pupilColor="#000000" gap={4} />
    )
    expect(html).toContain('width:24px')
    expect(html).toContain('height:24px')
    expect(html).toContain('width:9px')
    expect(html).toContain('height:9px')
    expect(html).toContain('gap:4px')
  })
})

