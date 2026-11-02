import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { GraduationCap, LockKeyhole } from 'lucide-react'
import { z } from 'zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getAdminCopy } from '../../data/adminCopy'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { isDemoAdminEnabled } from '../../lib/adminEnv'
import { apiState } from '../../lib/contentClient'
import { demoAdminCredentials, useAdminSession, type SignInResult } from '../../store/adminSession'

type LoginValues = { email: string; password: string; remember: boolean }

export function AdminLoginPage() {
  const locale = useAdminLocaleValue()
  const copy = getAdminCopy(locale).login
  const signIn = useAdminSession((state) => state.signIn)
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<Exclude<SignInResult, 'ok'> | null>(null)
  // null while the probe is still running: the page must not offer a password
  // it has not checked yet.
  const [world, setWorld] = useState<'server' | 'demo' | null>(null)
  const schema = useMemo(() => z.object({
    email: z.string().trim().min(1, copy.invalid).email(copy.invalid),
    password: z.string().min(1, copy.invalid),
    remember: z.boolean(),
  }), [copy.invalid])
  const { register, handleSubmit, setValue, getValues, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      remember: true,
    },
  })

  useEffect(() => {
    if (!isDemoAdminEnabled) return
    let alive = true
    void apiState().then((state) => {
      if (alive) setWorld(state)
    })
    return () => { alive = false }
  }, [])

  // The demo credentials are only a fallback for a machine with no database.
  const demoAvailable = isDemoAdminEnabled && world === 'demo'

  useEffect(() => {
    if (!demoAvailable) return
    // Never overwrite what the operator already typed while the probe ran.
    const values = getValues()
    if (!values.email) setValue('email', demoAdminCredentials.email)
    if (!values.password) setValue('password', demoAdminCredentials.password)
  }, [demoAvailable, getValues, setValue])

  const target = (location.state as { from?: string } | null)?.from ?? '/admin'

  const message = error === null ? ''
    : error === 'invalid' ? copy.invalid
    : error === 'throttled' ? copy.throttled
    : demoAvailable ? copy.demoInvalid : copy.offline

  const onSubmit = async (values: LoginValues) => {
    const result = await signIn(values.email, values.password, values.remember)
    if (result === 'ok') {
      setError(null)
      navigate(target, { replace: true })
      return
    }
    setError(result)
  }

  return <main className="admin-login-page">
    <Link to="/" className="brand admin-login-brand"><span className="brand-mark"><GraduationCap size={20} /></span><span><strong>OMARS</strong><small>HOFFNUNG</small></span></Link>
    <section className="admin-login-card" aria-labelledby="admin-login-title">
      <span className="admin-login-icon"><LockKeyhole size={20} /></span>
      <h1 id="admin-login-title">{copy.title}</h1><p>{copy.subtitle}</p>
      {demoAvailable && <p className="admin-login-demo">{copy.demo}</p>}
      {world === 'server' && <p className="admin-login-server">{copy.serverReady}</p>}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <label htmlFor="admin-email">{copy.email}</label><input id="admin-email" type="email" autoComplete="username" {...register('email')} />{errors.email && <span className="field-error" role="alert">{copy.invalid}</span>}
        <label htmlFor="admin-password">{copy.password}</label><input id="admin-password" type="password" autoComplete="current-password" {...register('password')} />{errors.password && <span className="field-error" role="alert">{copy.invalid}</span>}
        <label className="checkbox-label"><input type="checkbox" {...register('remember')} /><span>{copy.remember}</span></label>
        {message && <p className="field-error" role="alert">{message}</p>}
        <button type="submit" className="button button-primary" disabled={isSubmitting}>{copy.submit}</button>
      </form>
      {demoAvailable && <details className="demo-credentials"><summary>{copy.demoCredentials}</summary><p><strong>{copy.demoEmail}:</strong> {demoAdminCredentials.email}</p><p><strong>{copy.demoPassword}:</strong> {demoAdminCredentials.password}</p><button type="button" className="button button-outline" onClick={() => { setValue('email', demoAdminCredentials.email); setValue('password', demoAdminCredentials.password); setError(null) }}>{copy.demoUse}</button></details>}
    </section>
  </main>
}
