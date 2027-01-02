import { useEffect, useRef, useState } from 'react'
import { Icon, panel, field, btn, primary, link, iconButton, tones, type Tone, Badge, Tile, Logo, Table, State, Section, Select, Modal } from './components/ui'
import { pcs, type PC, type Role, type Page, type Account, initialEvents, processes, nav, accountNav, admin, originalUsers, started, dateLabel, eventDate, localDay, initials, match, hardware, bluetoothDevices, tabList, type Tab, descriptions } from './data'
import { HeroArt, Chart, Activity, PCList, Meter } from './components/widgets'
import { Auth } from './pages/Auth'

export default function App() {
  const [dark, setDark] = useState(() => sessionStorage.getItem('scms-theme') === 'dark')
  const [account, setAccount] = useState<Account | null>(admin)
  const [accounts, setAccounts] = useState(originalUsers)
  const [screen, setScreen] = useState<'login' | 'register' | 'forgot'>('login')
  const [page, setPage] = useState<Page>('Dashboard')
  const [selected, setSelected] = useState(1)
  const [tab, setTab] = useState<Tab>('Hardware')
  const [mobile, setMobile] = useState(false)
  const [dialog, setDialog] = useState<'search' | 'notifications' | 'process' | 'report' | 'add-user' | null>(null)
  const [query, setQuery] = useState('')
  const [deviceQuery, setDeviceQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [labFilter, setLabFilter] = useState('All labs')
  const [eventType, setEventType] = useState('All types')
  const [eventPC, setEventPC] = useState('All computers')
  const [date, setDate] = useState('')
  const [processQuery, setProcessQuery] = useState('')
  const [sort, setSort] = useState('CPU usage')
  const [ending, setEnding] = useState<(typeof processes)[number] | null>(null)
  const [ended, setEnded] = useState<Record<number, number[]>>({})
  const [bluetooth, setBluetooth] = useState<Record<number, boolean>>({})
  const [events, setEvents] = useState(initialEvents)
  const [readAlerts, setReadAlerts] = useState<number[]>([])
  const [notifications, setNotifications] = useState(true)
  const [toast, setToast] = useState('')
  const [issue, setIssue] = useState('')
  const [snapshot, setSnapshot] = useState<'ready' | 'loading' | 'error' | 'empty'>('ready')
  const [updated, setUpdated] = useState(new Date())
  const [backPage, setBackPage] = useState<Page>('Connected Devices')
  const titleRef = useRef<HTMLHeadingElement>(null)
  const refreshTimer = useRef<number | undefined>(undefined)
  const toastTimer = useRef<number | undefined>(undefined)

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; sessionStorage.setItem('scms-theme', dark ? 'dark' : 'light') }, [dark])
  useEffect(() => {
    const tick = window.setInterval(() => setUpdated(new Date()), 60_000)
    return () => { window.clearInterval(tick); window.clearTimeout(refreshTimer.current); window.clearTimeout(toastTimer.current) }
  }, [])
  const themeButton = <button className={`${iconButton} border border-line`} type="button" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setDark(!dark)}><Icon name={dark ? 'sun' : 'moon'} size={19}/></button>
  const isAdmin = account?.role === 'Admin'
  const scope = pcs.filter(p => isAdmin || p.id === account?.pcId).map(p => ({ ...p, user: accounts.find(a => a.pcId === p.id)?.name ?? p.user }))
  const online = scope.filter(p => p.online)
  const pc = scope.find(p => p.id === selected) ?? scope[0] ?? pcs[0]
  const scopedEvents = events.filter(e => scope.some(p => p.id === e.pc))
  const alerts = scopedEvents.filter(e => e.alert)
  const unread = alerts.filter(e => !readAlerts.includes(e.id)).length
  const visibleNav = nav.filter(([p]) => isAdmin || (scope.length ? !['Connected Devices', 'User Management'].includes(p) : p === 'Dashboard' || p === 'Recent Activities'))
  const bluetoothOn = pc.online && (bluetooth[pc.id] ?? true)
  const displayDate = dateLabel(updated)

  function notify(text: string) {
    setToast(text)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 4200)
  }
  function go(next: Page) {
    setPage(next); setMobile(false); setDialog(null)
    window.scrollTo(0, 0)
    window.requestAnimationFrame(() => titleRef.current?.focus({ preventScroll: true }))
  }
  function openPC(value: PC, origin: Page = page) {
    setSelected(value.id); setTab('Hardware'); setProcessQuery('')
    setBackPage(origin === 'PC Details' ? backPage : origin)
    go('PC Details')
  }
  function devices(status = 'All statuses') {
    setStatusFilter(status); setDeviceQuery(''); setLabFilter('All labs'); go('Connected Devices')
  }
  function activity(type = 'All types') {
    setEventType(type); setEventPC('All computers'); setDate(''); go('Recent Activities')
  }
  function newEvent(title: string, type: string, icon: string, tone: Tone, alert = false) {
    setEvents(previous => [{ id: Date.now(), pc: pc.id, title, type, icon, tone, alert, mins: (started - Date.now()) / 60_000 }, ...previous])
  }
  function login(user: Account) {
    const next = accounts.find(a => a.email === user.email) ?? assign(user)
    if (!accounts.some(a => a.email === next.email)) setAccounts(prev => [...prev, next])
    setAccount(next); setSelected(next.pcId ?? 1); setSnapshot('ready'); setPage('Dashboard'); setMobile(false); setDialog(null); setScreen('login')
  }
  function logout() { setToast(''); setAccount(null); setScreen('login'); setMobile(false); setDialog(null) }
  function refresh() {
    window.clearTimeout(refreshTimer.current)
    setSnapshot('loading')
    refreshTimer.current = window.setTimeout(() => { setSnapshot('ready'); setUpdated(new Date()) }, 450)
  }
  function assign(user: Account) { return user.role === 'Admin' || user.pcId ? user : { ...user, pcId: pcs.find(p => p.online && !accounts.some(a => a.pcId === p.id))?.id } }
  function register(user: Account) { setAccounts(prev => [...prev, assign(user)]) }
  if (!account) return <Auth screen={screen} setScreen={setScreen} theme={themeButton} login={login} register={register} accounts={accounts}/>

  function workstationPicker() {
    return isAdmin ? <Select label="Workstation" value={pc.name} options={scope.map(p => p.name)} change={name => { setSelected(scope.find(p => p.name === name)!.id); setProcessQuery('') }}/> : <span className="font-semibold text-muted">{pc.name}</span>
  }
  function hardwareView(withPicker = false) {
    return <Section title="Input & hardware devices" sub={`Inventory for ${pc.name}. Condition reflects the last recorded test.`} action={withPicker ? workstationPicker() : undefined}><Table headers={['Device type', 'Model', 'Interface', 'Connection', 'Condition']} rows={hardware.map(([type, model, connection, condition], i) => [<span className="inline-flex items-center gap-2 font-semibold"><Tile icon={i < 2 ? 'keyboard' : 'chip'} small/>{type}</span>, model, connection, <Badge value={pc.online && i !== 4 ? 'Connected' : 'Disconnected'}/>, <Badge value={condition}/>])}/></Section>
  }
  function bluetoothView(withPicker = true) {
    return <Section title="Bluetooth devices" sub={`Pairing and connection status for ${pc.name}.`} action={withPicker ? workstationPicker() : undefined}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4"><Badge value={!pc.online ? 'Offline' : bluetoothOn ? 'Connected' : 'Disconnected'}/><button type="button" className={btn} role="switch" aria-label="Bluetooth" aria-checked={bluetoothOn} disabled={!pc.online} onClick={() => { setBluetooth(prev => ({ ...prev, [pc.id]: !bluetoothOn })); newEvent(`Bluetooth turned ${bluetoothOn ? 'off' : 'on'}`, 'Hardware', 'bluetooth', 'violet') }}><Icon name="bluetooth" size={17}/> Bluetooth {bluetoothOn ? 'on' : 'off'}<span aria-hidden="true" className={`flex h-5 w-9 items-center rounded-full p-0.5 ${bluetoothOn ? 'justify-end bg-brand' : 'justify-start bg-slate-500'}`}><span className="size-4 rounded-full bg-white"/></span></button></div>
      <Table headers={['Device', 'Type', 'Status', 'Battery']} rows={bluetoothDevices.map(([name, type, battery], i) => [<strong>{name}</strong>, type, <Badge value={bluetoothOn && i < 2 ? 'Connected' : 'Paired'}/>, bluetoothOn ? battery : '—'])}/>
    </Section>
  }
  function processesView(withPicker = false) {
    const remaining = processes.filter(p => !(ended[pc.id] ?? []).includes(p.pid))
    const processList = remaining.filter(p => match(processQuery, p.name, String(p.pid))).sort((a, b) => sort === 'CPU usage' ? b.cpu - a.cpu : b.memory - a.memory)
    return <Section title="Running processes" sub={`Application activity on ${pc.name}`} action={withPicker ? workstationPicker() : undefined}>
      {!pc.online ? <State title="Computer offline" text="Process data is unavailable while this computer is offline." icon="offline"/> : <>
        <div className="flex flex-wrap gap-2 px-5 pb-4"><input aria-label="Search processes" className={`${field} w-full sm:w-60`} value={processQuery} onChange={e => setProcessQuery(e.target.value)} placeholder="Search name or PID…"/><Select label="Sort processes by" value={sort} options={['CPU usage','Memory usage']} change={setSort}/></div>
        <Table headers={['Process name', 'PID', 'CPU', 'Memory', 'Action']} rows={processList.map(p => [<span className="inline-flex items-center gap-2 font-semibold"><Tile icon={p.icon} small/>{p.name}</span>, p.pid, `${p.cpu}%`, `${p.memory} MB`, <button className={`${btn} border-red-200 text-red-700 dark:border-red-900 dark:text-red-300`} onClick={() => { setEnding(p); setDialog('process') }}>End process</button>])}/>
      </>}
    </Section>
  }
  function detailMeters() {
    return <div className="grid gap-4 sm:grid-cols-3"><Meter title="CPU usage" icon="chip" value={pc.cpu} online={pc.online}/><Meter title="RAM usage" icon="pulse" value={pc.ram} online={pc.online}/><Meter title="Disk usage" icon="inbox" value={pc.disk} online={pc.online}/></div>
  }
  function dashboard() {
    if (!isAdmin) return <div className="grid gap-5">
      <div className={`${panel} flex flex-wrap items-center justify-between gap-3 p-5`}><div className="flex items-center gap-3"><Tile icon="monitor"/><div><h2 className="font-bold">{scope[0].name}</h2><p className="mt-1 text-muted">{scope[0].lab} · {scope[0].ip}</p></div><Badge value={scope[0].online ? 'Online' : 'Offline'}/></div><button className={btn} onClick={() => openPC(scope[0])}>PC details <Icon name="arrow" size={16}/></button></div>
      {detailMeters()}{hardwareView()}{bluetoothView(false)}
      <Section title="Recent activity" action={<button className={link} onClick={() => activity()}>View all <Icon name="arrow" size={16}/></button>}><Activity list={scopedEvents.slice(0, 4)}/></Section>
    </div>
    const metrics: { title: string; value: number; text: string; icon: string; tone: Tone; action: () => void }[] = [
      { title: 'Total computers', value: scope.length, text: 'Across 2 computer labs', icon: 'monitor', tone: 'blue', action: () => devices() },
      { title: 'Online computers', value: online.length, text: `${Math.round(online.length / scope.length * 100)}% of all computers`, icon: 'online', tone: 'green', action: () => devices('Online') },
      { title: 'Offline computers', value: scope.length - online.length, text: 'Not currently connected', icon: 'offline', tone: 'gray', action: () => devices('Offline') },
      { title: 'Active alerts', value: alerts.length, text: 'Require your attention', icon: 'alert', tone: 'amber', action: () => activity('Alert') },
    ]
    return <div className="grid min-w-0 gap-5">
      <section className="relative isolate min-h-[156px] overflow-hidden rounded-xl bg-gradient-to-r from-[#173fa8] via-[#2052cd] to-[#346fee] px-5 py-5 text-white sm:px-6"><HeroArt/><div className="relative max-w-[560px]"><div className="inline-flex items-center gap-2 rounded-full border border-blue-300/55 bg-[#1b43a7] px-2.5 py-1 text-xs font-semibold"><Icon name="pulse" size={14}/> LAB MONITORING</div><h2 className="mt-2 text-2xl font-bold tracking-tight">Welcome back, {account?.name.split(' ')[0]}.</h2><p className="mt-1.5 leading-relaxed text-blue-50">Here’s what’s happening across your computer labs today.</p></div></section>
      <div className="grid grid-cols-1 gap-4 min-[470px]:grid-cols-2 xl:grid-cols-4">{metrics.map(m => <button key={m.title} type="button" onClick={m.action} className={`${panel} group p-4 text-left hover:border-blue-400 dark:hover:border-blue-500`}><span className="flex items-center justify-between gap-3"><Tile icon={m.icon} tone={m.tone}/><span className="text-muted group-hover:text-brand dark:group-hover:text-blue-300"><Icon name="external" size={17}/></span></span><span className="mt-3 block font-medium text-muted">{m.title}</span><span className="mt-1 block text-[28px] leading-none font-bold tracking-tight">{m.value}</span><span className="mt-2 block text-muted">{m.text}</span></button>)}</div>
      <div className="grid min-w-0 gap-5 2xl:grid-cols-[minmax(0,1.95fr)_minmax(0,1fr)] min-[1220px]:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <Chart online={online}/>
        <Section title="Recent activity" sub="Latest events across your labs" action={<button className={link} onClick={() => activity()}>View all <Icon name="arrow" size={15}/></button>}><Activity list={scopedEvents.slice(0, 4)}/></Section>
      </div>
      <Section title="Connected computers" sub="Current status of lab workstations" action={<button className={link} onClick={() => devices()}>View all computers <Icon name="arrow" size={16}/></button>}><PCList compact list={scope.slice(0, 5)} open={openPC}/></Section>
    </div>
  }

  function content() {
    if (page === 'Dashboard' || page === 'Connected Devices') {
      if (snapshot === 'loading') return <div className={panel}><State title="Loading workstation data…" text="Refreshing the demo snapshot." icon="refresh"/></div>
      if (snapshot === 'error') return <div className={panel}><State title="Couldn’t load workstation data" text="This is a simulated data error. Retry to return to the sample data." icon="alert"><button className={btn} onClick={refresh}>Retry</button></State></div>
      if (snapshot === 'empty') return <div className={panel}><State title="No computers found" text="This is the empty workspace preview." icon="monitor"><button className={btn} onClick={refresh}>Restore sample data</button></State></div>
    }
    if (page === 'Dashboard' && !scope.length) return <div className={panel}><State title="No workstation assigned" text="This demo account does not have an available workstation." icon="monitor"/></div>
    switch (page) {
      case 'Dashboard': return dashboard()
      case 'Connected Devices': {
        const list = scope.filter(p => match(deviceQuery, p.name, p.ip, p.user) && (statusFilter === 'All statuses' || p.online === (statusFilter === 'Online')) && (labFilter === 'All labs' || labFilter === p.lab))
        return <Section title="Lab computers" sub={`${list.length} of ${scope.length} workstations`}><div className="flex flex-wrap gap-2 px-5 pb-4"><input className={`${field} w-full sm:w-64`} aria-label="Search computers" value={deviceQuery} onChange={e => setDeviceQuery(e.target.value)} placeholder="Search name, IP, or user…"/><Select label="Status" value={statusFilter} options={['All statuses','Online','Offline']} change={setStatusFilter}/><Select label="Lab" value={labFilter} options={['All labs','Computer Lab A','Computer Lab B']} change={setLabFilter}/></div><PCList list={list} open={openPC}/></Section>
      }
      case 'PC Details': return <div className="grid gap-5">{detailMeters()}
        <div role="tablist" aria-label="Workstation details" className="flex flex-wrap gap-1 border-b border-line" onKeyDown={e => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
          e.preventDefault()
          const i = tabList.indexOf(tab)
          const next = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : (i + (e.key === 'ArrowRight' ? 1 : 2)) % 3
          setTab(tabList[next]); document.getElementById(`pc-tab-${tabList[next]}`)?.focus()
        }}>{tabList.map(t => <button key={t} role="tab" type="button" id={`pc-tab-${t}`} aria-controls="pc-tab-panel" aria-selected={t === tab} tabIndex={t === tab ? 0 : -1} onClick={() => setTab(t)} className={`min-h-11 border-b-2 px-4 font-semibold ${t === tab ? 'border-brand text-blue-700 dark:text-blue-300' : 'border-transparent text-muted hover:bg-soft'}`}>{t}</button>)}</div>
        <div id="pc-tab-panel" role="tabpanel" aria-labelledby={`pc-tab-${tab}`} tabIndex={0}>{tab === 'Hardware' ? hardwareView() : tab === 'Processes' ? processesView() : <Section title={`${pc.name} activity`}><Activity list={scopedEvents.filter(e => e.pc === pc.id)} full/></Section>}</div>
      </div>
      case 'Hardware Devices': return hardwareView(true)
      case 'Bluetooth': return bluetoothView()
      case 'Processes': return processesView(true)
      case 'Recent Activities': {
        const list = scopedEvents.filter(e => (eventType === 'All types' || (eventType === 'Alert' ? e.alert : e.type === eventType)) && (eventPC === 'All computers' || pcs[e.pc - 1].name === eventPC) && (!date || localDay(eventDate(e.mins)) === date))
        return <Section title="Activity timeline" sub={`${list.length} ${list.length === 1 ? 'event' : 'events'}`}><div className="flex flex-wrap items-center gap-2 border-b border-line px-5 pb-4"><Select label="Event type" value={eventType} options={['All types','Alert','Connection','Hardware','Account','Process','Report']} change={setEventType}/>{isAdmin && <Select label="Filter by computer" value={eventPC} options={['All computers',...scope.map(p => p.name)]} change={setEventPC}/>}<input className={`${field} w-auto max-w-full`} aria-label="Filter by date" type="date" value={date} onChange={e => setDate(e.target.value)}/>{date && <button className={btn} onClick={() => setDate('')}>Clear date</button>}</div><Activity list={list} full/></Section>
      }
      case 'User Management': return isAdmin ? <Section title="Workspace accounts" sub={`${accounts.length} demo accounts`} action={<button className={primary} onClick={() => { setIssue(''); setDialog('add-user') }}><Icon name="plus" size={17}/>Add user</button>}><Table headers={['Name', 'Email', 'Role']} rows={accounts.map(a => [<span className="inline-flex items-center gap-2 font-semibold"><span className={`grid size-8 place-items-center rounded-full text-xs font-bold ${tones.violet}`}>{initials(a.name)}</span>{a.name}</span>, a.email, <Badge value={a.role}/>])}/></Section> : null
      case 'Profile': return <Section title="Personal information" sub={`Signed in as ${account?.role}.`}><form className="grid max-w-lg gap-4 p-5 pt-0" key={account?.email} onSubmit={e => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const email = String(data.get('email')).trim().toLowerCase()
        const name = String(data.get('name')).trim()
        if (!name) { notify('Enter a display name.'); return }
        if (accounts.some(a => a.email === email && a.email !== account?.email)) { notify('That email is already in use.'); return }
        const next = { ...account!, name, email }
        setAccounts(prev => prev.map(a => a.email === account?.email ? next : a))
        setAccount(next); notify('Profile updated for this demo session.')
      }}><label className="grid gap-1 font-medium">Display name<input className={field} name="name" required defaultValue={account?.name}/></label><label className="grid gap-1 font-medium">Email address<input className={field} name="email" required type="email" defaultValue={account?.email}/></label><div><button className={primary}>Save changes</button></div></form></Section>
      case 'Settings': return <div className="grid max-w-3xl gap-5"><Section title="Workspace preferences" sub="Preferences apply to this browser session."><div className="grid gap-3 px-5 pb-5"><div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3"><div><h3 className="font-semibold">Appearance</h3><p className="mt-1 text-muted">Switch between light and dark theme.</p></div>{themeButton}</div><div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3"><div><h3 className="font-semibold">Alert indicator</h3><p className="mt-1 text-muted">Show unread alerts on the notification bell.</p></div><button className={btn} role="switch" aria-label="Alert indicator" aria-checked={notifications} onClick={() => setNotifications(!notifications)}>{notifications ? 'On' : 'Off'}</button></div></div></Section>
        <Section title="Prototype states" sub="Preview dashboard loading, empty, and error states with simulated data."><div className="flex flex-wrap gap-2 px-5 pb-5">{(['loading','empty','error'] as const).map(state => <button className={btn} key={state} onClick={() => { go('Dashboard'); if (state === 'loading') refresh(); else { window.clearTimeout(refreshTimer.current); setSnapshot(state) } }}>{state[0].toUpperCase() + state.slice(1)} preview</button>)}</div></Section>
        {import.meta.env.VITE_SCMS_STANDALONE !== 'true' && <Section title="Source code" sub="Download the complete React project and local setup instructions."><div className="px-5 pb-5"><a className={btn} href={`${import.meta.env.BASE_URL}scms-source-code.zip`} download>Download source code (ZIP)</a></div></Section>}</div>
    }
  }
  function navGroup(items: [Page, string][]) {
    return items.map(([name, icon]) => <button type="button" key={name} aria-current={page === name ? 'page' : undefined} onClick={() => name === 'Connected Devices' ? devices() : name === 'Recent Activities' ? activity() : go(name)} className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left font-medium ${page === name ? 'bg-[#eaf1ff] font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'text-muted hover:bg-soft hover:text-ink'}`}><Icon name={icon} size={19}/>{name}</button>)
  }
  const displayTitle = page === 'Dashboard' ? isAdmin ? 'Dashboard' : 'My dashboard' : page === 'PC Details' ? pc.name : page
  const resultPCs = scope.filter(p => match(query, p.name, p.ip, p.user)).slice(0, 6)
  const resultPages = [...visibleNav, ...accountNav].filter(([p]) => query.trim() && match(query, p))
  return <div className="min-h-dvh">
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[234px] flex-col border-r border-line bg-panel lg:flex">
      <div className="flex min-h-[73px] items-center border-b border-line px-5"><Logo/></div>
      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Main navigation">
        <p className="mb-2 px-3 text-sm font-semibold text-muted">Workspace</p><div className="grid gap-1">{navGroup(visibleNav)}</div>
        <p className="mt-6 mb-2 px-3 text-sm font-semibold text-muted">Account</p><div className="grid gap-1">{navGroup(accountNav)}</div>
      </nav>
      <div className="border-t border-line px-3 py-3"><button className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 font-medium text-muted hover:bg-soft hover:text-ink" onClick={logout}><Icon name="logout" size={19}/>Log out</button></div>
    </aside>
    <div className="min-w-0 lg:ml-[234px]">
      <header className="sticky top-0 z-10 border-b border-line bg-panel">
        <div className="flex min-h-[72px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-7">
          <div className="flex min-w-0 items-center gap-2"><button className={`${iconButton} lg:hidden`} aria-label={mobile ? 'Close navigation' : 'Open navigation'} aria-expanded={mobile} aria-controls="mobile-nav" onClick={() => setMobile(!mobile)}><Icon name={mobile ? 'close' : 'menu'}/></button><div className="hidden lg:block"><span className="font-semibold text-ink">Workspace</span><span className="mx-2 inline-flex align-middle text-muted"><Icon name="right" size={14}/></span><span className="text-muted">{page === 'PC Details' ? 'PC Details' : page}</span></div><div className="lg:hidden"><Logo compact/></div></div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2.5"><button className={`${iconButton} sm:hidden`} aria-label="Search workspace" onClick={() => { setQuery(''); setDialog('search') }}><Icon name="search" size={19}/></button><button className="hidden min-h-11 w-48 items-center gap-2 rounded-lg border border-line bg-canvas px-3 text-left text-muted hover:bg-soft sm:flex xl:w-56" onClick={() => { setQuery(''); setDialog('search') }}><Icon name="search" size={18}/>Search workspace</button>
          {themeButton}<button className={`${iconButton} border border-line`} aria-label={`Notifications${notifications && unread ? `, ${unread} unread` : ''}`} onClick={() => setDialog('notifications')}><Icon name="bell" size={19}/>{notifications && unread > 0 && <span className="absolute top-2 right-2 size-2 rounded-full border border-panel bg-red-600"/>}</button>
          <button aria-label="Open profile" className="ml-0.5 flex min-h-11 items-center gap-2 rounded-lg sm:ml-1 sm:border-l sm:border-line sm:pl-3" onClick={() => go('Profile')}><span className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">{initials(account.name)}</span><span className="hidden text-left leading-tight md:block"><span className="block font-semibold">{account.name}</span><span className="text-muted">{account.role}</span></span><span className="hidden text-muted md:block"><Icon name="down" size={15}/></span></button></div>
        </div>
        {mobile && <nav id="mobile-nav" aria-label="Mobile navigation" className="grid max-h-[calc(100dvh-72px)] gap-1 overflow-y-auto border-t border-line p-3 lg:hidden" onKeyDown={e => { if (e.key === 'Escape') setMobile(false) }}>{navGroup(visibleNav)}{navGroup(accountNav)}<button className={`${btn} justify-start`} onClick={logout}><Icon name="logout"/>Log out</button></nav>}
      </header>
      <main className="mx-auto max-w-[1640px] px-4 pt-5 pb-10 sm:px-6 lg:px-7 lg:pt-6">
        {page === 'PC Details' && <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-muted"><button className={link} onClick={() => go(backPage)}>{backPage}</button><Icon name="right" size={15}/><span aria-current="page">{pc.name}</span></nav>}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 ref={titleRef} tabIndex={-1} className="text-[30px] leading-tight font-extrabold tracking-[-0.035em]">{displayTitle}</h1><div className="mt-1.5 flex flex-wrap items-center gap-2 text-muted">{page === 'Dashboard' ? isAdmin ? 'Monitor and manage your lab computers in one place.' : `Welcome, ${account.name.split(' ')[0]}. Here’s what’s happening on your workstation.` : page === 'PC Details' ? <>{pc.lab} · {pc.ip} <Badge value={pc.online ? 'Online' : 'Offline'}/></> : descriptions[page]}</div></div>
        {page === 'Dashboard' ? isAdmin ? <div className="flex flex-wrap items-center gap-2"><div className={`${btn} cursor-default font-medium text-muted`}><Icon name="calendar" size={17}/>{displayDate}</div><button className={`${iconButton} border border-line bg-panel`} aria-label="Refresh dashboard" onClick={refresh}><Icon name="refresh" size={18}/></button></div> : scope.length ? <button className={primary} onClick={() => setDialog('report')}><Icon name="alert" size={17}/>Report a problem</button> : null : null}</div>
        {content()}
        <footer className="mt-6 flex flex-wrap justify-between gap-2 border-t border-line pt-4 text-muted"><span>SCMS · Smart Computer Management System</span><span>Demo workspace · Simulated data</span></footer>
      </main>
    </div>
    {toast && <div role="status" className="fixed right-4 bottom-4 z-30 flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white shadow-lg"><Icon name="online" size={18}/>{toast}</div>}
    {dialog === 'search' && <Modal title="Search workspace" close={() => setDialog(null)}><input autoFocus className={field} placeholder="Search computer, IP, user, or page…" aria-label="Search workspace" value={query} onChange={e => setQuery(e.target.value)}/><div className="mt-2 grid">{resultPages.map(([p, i]) => <button key={p} className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-left hover:bg-soft" onClick={() => p === 'Connected Devices' ? devices() : p === 'Recent Activities' ? activity() : go(p)}><Icon name={i} size={18}/>{p}</button>)}{resultPCs.map(p => <button className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-left hover:bg-soft" key={p.id} onClick={() => openPC(p)}><Icon name="monitor" size={18}/><span>{p.name}</span><span className="ml-auto text-muted">{p.ip}</span></button>)}{!resultPages.length && !resultPCs.length && <State title="No matches" text="Try another computer name, IP, or page."/>}</div></Modal>}
    {dialog === 'notifications' && <Modal title="Notifications" close={() => setDialog(null)}><p className="text-muted">{unread ? `${unread} unread ${unread === 1 ? 'alert' : 'alerts'}` : 'You’re all caught up.'}</p><Activity list={alerts.slice(0, 8)}/><div className="flex flex-wrap gap-2"><button className={btn} onClick={() => setReadAlerts([...new Set([...readAlerts, ...alerts.map(x => x.id)])])}>Mark all as read</button><button className={link} onClick={() => activity('Alert')}>View all alerts <Icon name="arrow" size={16}/></button></div></Modal>}
    {dialog === 'process' && ending && <Modal title="End process?" close={() => setDialog(null)}><p className="text-muted">End <strong className="text-ink">{ending.name}</strong> on {pc.name}? This only changes the demo process list.</p><div className="mt-5 flex justify-end gap-2"><button autoFocus className={btn} onClick={() => setDialog(null)}>Cancel</button><button className="min-h-11 rounded-lg bg-[#b91c1c] px-4 font-semibold text-white hover:bg-red-900" onClick={() => { setEnded(prev => ({ ...prev, [pc.id]: [...(prev[pc.id] ?? []), ending.pid] })); newEvent(`${ending.name} process ended`, 'Process', 'pulse', 'blue'); setDialog(null); notify('Process ended in the demo.') }}>End process</button></div></Modal>}
    {dialog === 'report' && <Modal title="Report a problem" close={() => setDialog(null)}><form className="grid gap-4" onSubmit={e => { e.preventDefault(); const report = String(new FormData(e.currentTarget).get('report')).trim(); if (!report) return; newEvent(`Problem reported: ${report}`, 'Report', 'alert', 'amber', true); setDialog(null); notify('Report added to recent activity.') }}><p className="text-muted">Record an issue on {pc.name} for this demo session.</p><label className="grid gap-1 font-medium">Describe the problem<textarea className={`${field} min-h-28 py-2`} name="report" required maxLength={140} placeholder="What isn’t working?"/></label><div className="flex justify-end gap-2"><button type="button" className={btn} onClick={() => setDialog(null)}>Cancel</button><button className={primary}>Submit report</button></div></form></Modal>}
    {dialog === 'add-user' && isAdmin && <Modal title="Add workspace account" close={() => setDialog(null)}><form className="grid gap-3" onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); const email = String(data.get('email')).trim().toLowerCase(); const name = String(data.get('name')).trim(); if (!name || accounts.some(a => a.email === email)) { setIssue(!name ? 'Enter a name.' : 'That email is already in use.'); return } register({ name, email, role: data.get('role') as Role }); setDialog(null); notify('Demo account added.') }}><label className="grid gap-1 font-medium">Full name<input className={field} name="name" required/></label><label className="grid gap-1 font-medium">Email address<input className={field} name="email" type="email" required/></label><label className="grid gap-1 font-medium">Role<select name="role" className={field}><option>User</option><option>Admin</option></select></label>{issue && <p role="alert" className="text-red-700 dark:text-red-300">{issue}</p>}<button className={primary}>Add account</button></form></Modal>}
  </div>
}
