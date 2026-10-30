import type { AdminMode } from '../store/adminSession'

export type PublishStatusKey = 'statusLocal' | 'statusDirty' | 'statusPublished'

/**
 * What the Pages header may honestly claim about the working copy.
 * A demo session cannot publish, so it never reports "Published"; the dirty
 * flags are console-wide because that is exactly what publish sends.
 */
export function pagePublishStatus(mode: AdminMode, dirty: boolean): PublishStatusKey {
  if (mode !== 'server') return dirty ? 'statusDirty' : 'statusLocal'
  return dirty ? 'statusDirty' : 'statusPublished'
}
