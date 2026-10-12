import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getContent } from '../../data/content'
export function NotFoundPage() { const copy = getContent(useTranslation().i18n.language).common; return <main className="not-found content-width"><p className="eyebrow">404 · Omars Hoffnung</p><h1>{copy.notFound}</h1><Link className="button button-primary" to="/">{copy.homeLink}</Link></main> }
