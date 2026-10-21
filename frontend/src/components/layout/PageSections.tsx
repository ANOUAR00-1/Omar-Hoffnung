import { Children, Fragment, isValidElement, type ReactNode } from 'react'
import type { PageId } from '../../data/pageRegistry'
import { usePageLayout } from '../../store/pageLayout'

type PageSectionsProps = {
  pageId: PageId
  /**
   * Section id → node, authored in registry order. Ids the operator hid stay
   * built but are never mounted.
   */
  sections?: Partial<Record<string, ReactNode>>
  /**
   * Alternative for long pages: `<PageSection id="...">` markers around the
   * authored bands. The markers render no DOM of their own.
   */
  children?: ReactNode
}

/** Marks one authored band for `PageSections`; no wrapper element is emitted. */
export function PageSection({ id: _id, children }: { id: string; children: ReactNode }) {
  return <>{children}</>
}

/** Renders a page's bands through the operator's saved composition. */
export function PageSections({ pageId, sections, children }: PageSectionsProps) {
  const { visible } = usePageLayout(pageId)

  const nodes: Partial<Record<string, ReactNode>> = { ...sections }
  Children.forEach(children, (child) => {
    if (!isValidElement(child) || child.type !== PageSection) return
    const props = child.props as { id?: string; children?: ReactNode }
    if (typeof props.id === 'string') nodes[props.id] = props.children
  })

  return (
    <>
      {visible.map((id) => {
        const node = nodes[id]
        return node ? <Fragment key={id}>{node}</Fragment> : null
      })}
    </>
  )
}
