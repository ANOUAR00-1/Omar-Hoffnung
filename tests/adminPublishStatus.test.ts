import { describe, expect, it } from 'vitest'
import { pagePublishStatus } from '../frontend/src/lib/adminPublishStatus'

describe('Pages publish status', () => {
  it('never claims a demo session is published', () => {
    expect(pagePublishStatus('demo', false)).toBe('statusLocal')
    expect(pagePublishStatus('demo', true)).toBe('statusDirty')
    expect(pagePublishStatus('none', false)).toBe('statusLocal')
  })

  it('reports published only for a clean server session', () => {
    expect(pagePublishStatus('server', false)).toBe('statusPublished')
    expect(pagePublishStatus('server', true)).toBe('statusDirty')
  })
})
