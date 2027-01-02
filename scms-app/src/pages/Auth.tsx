import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Icon, panel, field, btn, primary, link, iconButton, Logo, Select } from '../components/ui'
import { type Role, type Account, admin, demoUser } from '../data'
import { HeroArt } from '../components/widgets'

export function Auth({ screen, setScreen, theme, login, register, accounts }: { screen: 'login' | 'register' | 'forgot'; setScreen: (screen: 'login' | 'register' | 'forgot') => void; theme: ReactNode; login: (account: Account) => void; register: (account: Account) => void; accounts: Account[] }) {
  const [show, setShow] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [role, setRole] = useState<Role>('Admin')
  const [email, setEmail] = useState('')
  const [remember, setRemember] = useState(Boolean(sessionStorage.getItem('scms-demo-email')))
  useEffect(() => { if (screen === 'login') setEmail(sessionStorage.getItem('scms-demo-email') ?? '') }, [screen])
  const route = (next: typeof screen) => { setShow(false); setMessage(''); setScreen(next) }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email')).trim().toLowerCase()
    setMessage('')
    if (screen === 'register' && !String(data.get('name')).trim()) { setMessage('Enter your full name.'); return }
    if (screen === 'register' && data.get('password') !== data.get('confirm')) { setMessage('Passwords do not match.'); return }
    if (screen === 'register' && accounts.some(a => a.email === email)) { setMessage('That email is already in use in this demo.'); return }
    setBusy(true)
    window.setTimeout(() => {
      setBusy(false)
      if (screen === 'forgot') { setMessage('Reset request simulated. No email was sent.'); return }
      if (screen === 'register') { register({ name: String(data.get('name')).trim(), email, role: 'User' }); route('login'); setMessage('Demo account created. Sign in with your email and any demo password.'); return }
      if (remember) sessionStorage.setItem('scms-demo-email', email); else sessionStorage.removeItem('scms-demo-email')
      login(accounts.find(a => a.email === email) ?? { name: email.split('@')[0], email, role: 'User' })
    }, 350)
  }
  const social = (service: string) => {
    if (screen === 'register') {
      const socialAccount: Account = { name: `${service} Demo`, email: `${service.toLowerCase()}@scms.demo`, role: 'User' }
      if (!accounts.some(a => a.email === socialAccount.email)) register(socialAccount)
      route('login'); setEmail(socialAccount.email); setMessage(`${service} registration simulated. You can sign in with this email and any demo password.`)
    } else login(accounts.find(a => a.email === `${service.toLowerCase()}@scms.demo`) ?? { name: `${service} Demo`, email: `${service.toLowerCase()}@scms.demo`, role: 'User' })
  }
  return <div className="min-h-dvh bg-canvas"><header className="flex items-center justify-between border-b border-line bg-panel px-5 py-3 sm:px-8"><Logo/>{theme}</header><main className="mx-auto grid max-w-5xl gap-5 px-4 py-8 md:grid-cols-[0.9fr_1.1fr] md:py-12">
    <div className="relative hidden min-h-[520px] overflow-hidden rounded-xl bg-gradient-to-br from-[#173b9e] to-[#2563eb] p-8 text-white md:block"><span className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-[#1740a1] px-3 py-1.5 text-xs font-semibold tracking-wide"><Icon name="pulse" size={15}/> LAB MANAGEMENT PROTOTYPE</span><h2 className="mt-6 max-w-xs text-4xl leading-tight font-bold tracking-tight">Your computer lab, at a glance.</h2><p className="mt-4 max-w-xs text-base leading-relaxed text-blue-100">Monitor workstations, track hardware status, and spot issues from one workspace.</p><div className="absolute inset-x-0 bottom-8 h-48"><HeroArt/></div></div>
    <div className={`${panel} p-5 sm:p-8`}><h1 className="text-2xl font-bold tracking-tight">{screen === 'login' ? 'Welcome to SCMS' : screen === 'register' ? 'Create an account' : 'Forgot your password?'}</h1><p className="mt-2 mb-5 text-muted">{screen === 'login' ? 'Sign in to the Smart Computer Management System demo.' : screen === 'register' ? 'New accounts have the User role. Only admins can add other admins.' : 'Enter your email to preview the password reset flow.'}</p>
      <form className="grid gap-3" onSubmit={submit}>
        {screen === 'register' && <label className="grid gap-1 font-medium">Full name<input className={field} name="name" autoComplete="name" required/></label>}
        <label className="grid gap-1 font-medium">Email<input className={field} name="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com"/></label>
        {screen !== 'forgot' && <label className="grid gap-1 font-medium">Password<span className="relative"><input className={`${field} pr-12`} name="password" required minLength={screen === 'register' ? 8 : undefined} type={show ? 'text' : 'password'} autoComplete={screen === 'register' ? 'new-password' : 'current-password'} placeholder={screen === 'login' ? 'Enter a demo password' : 'At least 8 characters'}/><button type="button" className={`${iconButton} absolute right-0 top-0`} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow(!show)}><Icon name={show ? 'hide' : 'eye'} size={18}/></button></span></label>}
        {screen === 'register' && <label className="grid gap-1 font-medium">Confirm password<input className={field} name="confirm" type={show ? 'text' : 'password'} autoComplete="new-password" required/></label>}
        {screen === 'login' && <div className="flex flex-wrap items-center justify-between gap-x-2"><label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-4 accent-blue-600" checked={remember} onChange={e => setRemember(e.target.checked)}/>Remember me</label><button type="button" className={link} onClick={() => route('forgot')}>Forgot password?</button></div>}
        <button className={`${primary} disabled:opacity-70`} disabled={busy}>{busy ? 'Please wait…' : screen === 'login' ? 'Sign in' : screen === 'register' ? 'Create account' : 'Send reset link'}</button>
        {message && <p role="status" className="rounded-lg bg-soft p-3">{message}</p>}
      </form>
      {screen !== 'forgot' && <div className="mt-4 grid gap-2 sm:grid-cols-2">{['Google', 'Facebook'].map(service => <button className={btn} key={service} disabled={busy} onClick={() => social(service)}><span aria-hidden="true" className="text-lg font-extrabold text-blue-700 dark:text-blue-300">{service === 'Google' ? 'G' : 'f'}</span>Continue with {service}</button>)}</div>}
      <div className="mt-3 flex flex-wrap items-center gap-x-2 text-muted">{screen === 'login' ? 'New to SCMS?' : screen === 'register' ? 'Already registered?' : ''}<button type="button" className={link} disabled={busy} onClick={() => route(screen === 'login' ? 'register' : 'login')}>{screen === 'login' ? 'Register' : 'Back to login'}</button></div>
      {screen === 'login' && <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-soft p-3"><Select label="Demo role" options={['Admin', 'User']} value={role} change={r => setRole(r as Role)}/><button className={btn} disabled={busy} onClick={() => login(accounts.find(a => a.role === role) ?? (role === 'Admin' ? admin : demoUser))}>Enter demo <Icon name="arrow" size={16}/></button></div>}
    </div>
  </main></div>
}
