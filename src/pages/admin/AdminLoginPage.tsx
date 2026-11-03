import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { GraduationCap, LockKeyhole } from 'lucide-react'
import { z } from 'zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getAdminCopy } from '../../data/adminCopy'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { isDemoAdminEnabled } from '../../lib/adminEnv'
import { demoAdminCredentials, useAdminSession } from '../../store/adminSession'

type LoginValues = { email: string; password: string; remember: boolean }
export function AdminLoginPage() {
  const locale = useAdminLocaleValue()
  const copy = getAdminCopy(locale).login
  const login = useAdminSession((state) => state.login)
  const navigate = useNavigate()
  const location = useLocation()
  const [invalid, setInvalid] = useState(false)
  const schema = useMemo(() => z.object({
    email: z.string().trim().min(1, copy.invalid).email(copy.invalid),
    password: z.string().min(1, copy.invalid),
    remember: z.boolean(),
  }), [copy.invalid])
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '', remember: true } })
  const target = (location.state as { from?: string } | null)?.from ?? '/admin'

  const onSubmit = (values: LoginValues) => {
    if (!login(values.email, values.password, values.remember)) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    navigate(target, { replace: true })
  }

  if (!isDemoAdminEnabled) {
    return <main className="admin-login-page">
      <Link to="/" className="brand admin-login-brand"><span className="brand-mark"><GraduationCap size={20} /></span><span><strong>OMARS</strong><small>HOFFNUNG</small></span></Link>
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <span className="admin-login-icon"><LockKeyhole size={20} /></span>
        <h1 id="admin-login-title">{copy.title}</h1>
        <p role="status">{copy.demoDisabled}</p>
      </section>
    </main>
  }

  return <main className="admin-login-page">
    <Link to="/" className="brand admin-login-brand"><span className="brand-mark"><GraduationCap size={20} /></span><span><strong>OMARS</strong><small>HOFFNUNG</small></span></Link>
    <section className="admin-login-card" aria-labelledby="admin-login-title">
      <span className="admin-login-icon"><LockKeyhole size={20} /></span>
      <h1 id="admin-login-title">{copy.title}</h1><p>{copy.subtitle}</p>
      <p className="admin-login-demo">{copy.demo}</p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <label htmlFor="admin-email">{copy.email}</label><input id="admin-email" type="email" autoComplete="username" {...register('email')} />{errors.email && <span className="field-error" role="alert">{copy.invalid}</span>}
        <label htmlFor="admin-password">{copy.password}</label><input id="admin-password" type="password" autoComplete="current-password" {...register('password')} />{errors.password && <span className="field-error" role="alert">{copy.invalid}</span>}
        <label className="checkbox-label"><input type="checkbox" {...register('remember')} /><span>{copy.remember}</span></label>
        {invalid && <p className="field-error" role="alert">{copy.invalid}</p>}
        <button type="submit" className="button button-primary" disabled={isSubmitting}>{copy.submit}</button>
      </form>
      <details className="demo-credentials"><summary>{copy.demoCredentials}</summary><p><strong>{copy.demoEmail}:</strong> {demoAdminCredentials.email}</p><p><strong>{copy.demoPassword}:</strong> {demoAdminCredentials.password}</p></details>
    </section>
  </main>
}
