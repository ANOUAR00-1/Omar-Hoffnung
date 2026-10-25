import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { ScribbleCircle } from '../frontend/src/components/ui/ScribbleCircle'
import { ScribbleCircleVariantsDemo } from '../frontend/src/registry/ui/scribble'

describe('ScribbleCircle component', () => {
  it('renders circle variant with text content and svg', () => {
    const html = renderToString(<ScribbleCircle word="circle" variant="circle" />)
    expect(html).toContain('circle')
    expect(html).toContain('sw-scribble--circle')
    expect(html).toContain('<svg')
    expect(html).toContain('stroke="#FACC15"')
  })

  it('renders underline variant with custom stroke color', () => {
    const html = renderToString(
      <ScribbleCircle word="underline" variant="underline" stroke="#FB7185" />
    )
    expect(html).toContain('underline')
    expect(html).toContain('sw-scribble--underline')
    expect(html).toContain('stroke="#FB7185"')
  })

  it('renders box variant with custom stroke color', () => {
    const html = renderToString(
      <ScribbleCircle word="box" variant="box" stroke="#38BDF8" />
    )
    expect(html).toContain('box')
    expect(html).toContain('sw-scribble--box')
    expect(html).toContain('stroke="#38BDF8"')
  })

  it('renders highlight variant with custom stroke color', () => {
    const html = renderToString(
      <ScribbleCircle word="highlight" variant="highlight" stroke="#A3E635" />
    )
    expect(html).toContain('highlight')
    expect(html).toContain('sw-scribble--highlight')
    // Highlight renders as a filled SVG, colour appears on fill= not stroke=
    expect(html).toContain('fill="#A3E635"')
  })

  it('supports children as an alternative to word prop', () => {
    const html = renderToString(
      <ScribbleCircle variant="circle">Custom Children Text</ScribbleCircle>
    )
    expect(html).toContain('Custom Children Text')
    expect(html).toContain('sw-scribble--circle')
  })

  it('renders ScribbleCircleVariantsDemo completely', () => {
    const html = renderToString(<ScribbleCircleVariantsDemo />)
    expect(html).toContain('sw-scribble--circle')
    expect(html).toContain('sw-scribble--underline')
    expect(html).toContain('sw-scribble--box')
    expect(html).toContain('sw-scribble--highlight')
    expect(html).toContain('#FB7185')
    expect(html).toContain('#38BDF8')
    expect(html).toContain('#A3E635')
  })
})

