import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { usePublicLocale } from '../../lib/usePublicLocale'
import { useLandingCopy } from '../../lib/landingResolver'
import { PageSection, PageSections } from '../../components/layout/PageSections'

export function NotFoundPage() {
  const locale = usePublicLocale()
  const { l, c } = useLandingCopy(locale)

  return (
    <div className="sw-landing">
      <PageSections pageId="notFound">
        <PageSection id="message">
          <main className="sw-not-found">
            <span className="sw-section-header__tag">{l.notFound.kicker}</span>
            <h1 className="sw-not-found__code">404</h1>

            <p>{c.common.notFound}</p>

            <Link to="/" className="sw-btn--primary">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{c.common.homeLink}</span>
            </Link>
          </main>
        </PageSection>
      </PageSections>
    </div>
  )
}
