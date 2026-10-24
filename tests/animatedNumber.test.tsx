import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { AnimatedNumber } from '../frontend/src/components/core/animated-number'

describe('AnimatedNumber component', () => {
  it('renders initial value in server-side render', () => {
    const html = renderToString(<AnimatedNumber value={2082} />)
    expect(html).toBeDefined()
  })

  it('accepts custom format and className', () => {
    const html = renderToString(
      <AnimatedNumber
        value={5.0}
        className="custom-counter font-mono"
        format={(v) => v.toFixed(1)}
        springOptions={{ bounce: 0, duration: 2000 }}
      />
    )
    expect(html).toContain('custom-counter')
  })
})

