import { Link, NavLink, Outlet } from 'react-router-dom'
import { BookOpenText, ChartNoAxesCombined, ClipboardList, FileText, GraduationCap, Images, LogOut, MessageSquare, Settings, Users, UsersRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getAdminCopy } from '../../data/adminCopy'
import { useAdminSession } from '../../store/adminSession'

export function AdminLayout() {
  const { i18n } = useTranslation()
  const copy = getAdminCopy(i18n.language)
  const email = useAdminSession((state) => state.email)
  const logout = useAdminSession((state) => state.logout)
  const nav = [
    { to:'/admin', label:copy.dashboard, icon:ChartNoAxesCombined, end:true },
    { to:'/admin/content', label:copy.content, icon:ClipboardList },
    { to:'/admin/courses', label:copy.collections.courses, icon:GraduationCap },
    { to:'/admin/stories', label:copy.collections.stories, icon:BookOpenText },
    { to:'/admin/team', label:copy.collections.team, icon:UsersRound },
    { to:'/admin/blog', label:copy.collections.blog, icon:FileText },
    { to:'/admin/testimonials', label:copy.collections.testimonials, icon:Users },
    { to:'/admin/media', label:copy.media, icon:Images },
    { to:'/admin/messages', label:copy.messages, icon:MessageSquare },
    { to:'/admin/settings', label:copy.settings, icon:Settings },
  ]

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link to="/" className="brand admin-brand"><span className="brand-mark"><GraduationCap size={20} /></span><span><strong>{copy.brand}</strong><small>{copy.admin}</small></span></Link>
      <nav aria-label={copy.admin}>{nav.map(({ to, label, icon:Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'active' : ''}><Icon size={17} aria-hidden="true" /><span>{label}</span></NavLink>)}</nav>
      <Link className="admin-back" to="/"><LogOut size={17} aria-hidden="true" />{copy.backToSite}</Link>
    </aside>
    <section className="admin-content">
      <header className="admin-topbar"><span className="admin-mode-label">{copy.login.demo.split('—')[0].trim()}</span><span className="admin-user-email">{email}</span><div className="language-switch admin-language-switch" role="group" aria-label={copy.languageLabel}>{(['fr','en','ar'] as const).map((language) => <button key={language} type="button" aria-pressed={i18n.language.split('-')[0] === language} className={i18n.language.split('-')[0] === language ? 'active' : ''} onClick={() => void i18n.changeLanguage(language)}>{language.toUpperCase()}</button>)}</div><button className="button button-outline admin-logout" type="button" onClick={logout}><LogOut size={16} />{copy.logout}</button></header>
      <Outlet />
    </section>
  </div>
}
