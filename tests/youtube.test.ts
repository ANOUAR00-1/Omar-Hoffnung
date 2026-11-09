import { describe, expect, it } from 'vitest'
import { youtubeVideoId } from '../frontend/src/lib/youtube'

describe('YouTube video links', () => {
  it('accepts a bare id and every common YouTube URL shape', () => {
    expect(youtubeVideoId('aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('  aqz-KE-bpKQ  ')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('https://www.youtube.com/watch?v=aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('https://youtube.com/watch?v=aqz-KE-bpKQ&t=42s')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('https://m.youtube.com/watch?v=aqz-KE-bpKQ&feature=share')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('https://music.youtube.com/watch?v=aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('https://youtu.be/aqz-KE-bpKQ?si=abc')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('https://www.youtube.com/shorts/aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('https://www.youtube.com/shorts/aqz-KE-bpKQ?feature=share')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('https://www.youtube.com/embed/aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?rel=0')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('https://www.youtube.com/live/aqz-KE-bpKQ?si=xyz')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('youtube.com/shorts/aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ')
    expect(youtubeVideoId('youtu.be/aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ')
  })

  it('rejects empty, partial, non-YouTube and executable values', () => {
    expect(youtubeVideoId('')).toBe('')
    expect(youtubeVideoId('   ')).toBe('')
    expect(youtubeVideoId(null)).toBe('')
    expect(youtubeVideoId('not a link')).toBe('')
    expect(youtubeVideoId('https://vimeo.com/123456')).toBe('')
    expect(youtubeVideoId('https://www.youtube.com/watch?v=short')).toBe('')
    expect(youtubeVideoId('https://www.youtube.com/@channel')).toBe('')
    expect(youtubeVideoId('https://www.youtube.com/')).toBe('')
    expect(youtubeVideoId('data:video/mp4;base64,AAAA')).toBe('')
    expect(youtubeVideoId('blob:https://example.com/123')).toBe('')
    expect(youtubeVideoId('/media/clip.mp4')).toBe('')
    expect(youtubeVideoId('javascript:alert(1)')).toBe('')
  })
})
