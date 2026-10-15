import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getContent } from '../../data/content'
import { getLandingCopy } from '../../data/landingCopy'

export function NotFoundPage() {
  const { i18n } = useTranslation()
  const copy = getContent(i18n.language)
  const l = getLandingCopy(i18n.language)

  return (
    <div className="sw-landing">
      <main className="sw-not-found">
        <span className="sw-section-header__tag">{l.notFound.kicker}</span>
        <h1 className="sw-not-found__code">404</h1>

        <p
          style={{
            fontFamily: 'var(--sw-font-body)',
            fontSize: 'clamp(16px, 1.4vw, 20px)',
            color: 'var(--sw-ink-mid)',
            maxWidth: '520px',
            lineHeight: 1.6,
            margin: '0 auto 36px',
          }}
        >
          {copy.common.notFound}
        </p>

        <Link to="/" className="sw-btn--primary">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{copy.common.homeLink}</span>
        </Link>
      </main>
    </div>
  )
}
