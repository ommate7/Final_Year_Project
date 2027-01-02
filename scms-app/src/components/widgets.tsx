import { useId, useState } from 'react'
import { Icon, panel, iconButton, Badge, Tile, Table, State, Section, Select } from './ui'
import { pcs, type PC, type Event, started, eventDate, relative } from '../data'

export function HeroArt() {
  return <svg aria-hidden="true" viewBox="0 0 480 210" className="pointer-events-none absolute inset-y-0 right-0 h-full w-[50%] min-w-[380px] max-sm:opacity-35" fill="none" preserveAspectRatio="xMaxYMid slice">
    <defs><pattern id="hero-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0v28" stroke="#a3c8ff" strokeOpacity=".16"/></pattern><linearGradient id="hero-fade"><stop stopColor="white" stopOpacity="0"/><stop offset=".46" stopColor="white"/><stop offset="1" stopColor="white"/></linearGradient><mask id="hero-mask"><rect width="480" height="210" fill="url(#hero-fade)"/></mask><linearGradient id="monitor-fill" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#89baff" stopOpacity=".32"/><stop offset="1" stopColor="#89baff" stopOpacity=".04"/></linearGradient></defs>
    <g mask="url(#hero-mask)"><path fill="url(#hero-grid)" d="M0 0h480v210H0z"/><circle cx="316" cy="108" r="124" stroke="#9dc3ff" strokeOpacity=".22"/><circle cx="316" cy="108" r="153" stroke="#9dc3ff" strokeOpacity=".22"/><circle cx="316" cy="108" r="90" stroke="#9dc3ff" strokeOpacity=".25" strokeDasharray="4 7"/>
      <g stroke="#a4c9ff" strokeOpacity=".72" strokeWidth="1.6"><path d="M247 75h-34l-19-21h-41m94 76h-35l-25 26h-35m235-78h24l18-22h27m-69 73h27l18 23h24"/><circle cx="148" cy="54" r="4"/><circle cx="147" cy="156" r="4"/><circle cx="461" cy="56" r="4"/><circle cx="461" cy="152" r="4"/><rect x="247" y="51" width="140" height="100" rx="12" fill="#3c73e7"/><rect x="255" y="59" width="124" height="78" rx="6" fill="url(#monitor-fill)"/><path d="M299 169h36m-29-18-3 18m24-18 4 18"/><path d="M268 111h19l11-15 13 22 15-35 12 22h12l15-14" stroke="#e2edff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></g>
      <g fill="#cce1ff"><circle cx="213" cy="75" r="3"/><circle cx="414" cy="129" r="3"/><circle cx="310" cy="144" r="1.4"/><circle cx="317" cy="144" r="1.4"/><circle cx="324" cy="144" r="1.4"/></g>
    </g>
  </svg>
}
export function Chart({ online }: { online: PC[] }) {
  const [period, setPeriod] = useState('Last 24 hours')
  const id = useId()
  if (!online.length) return <Section title="System performance"><State title="No performance data" text="No computers are online."/></Section>
  const average = (key: 'cpu' | 'ram') => Math.round(online.reduce((n, p) => n + p[key], 0) / online.length)
  const ranges = period === 'Last 24 hours' ? [24, 20, 16, 12, 8, 4, 0] : [144, 120, 96, 72, 48, 24, 0]
  const labels = ranges.map(hours => { const date = new Date(started - hours * 3600000); return period === 'Last 24 hours' ? date.toLocaleTimeString('en-US', { hour: 'numeric' }) : date.toLocaleDateString('en-US', { weekday: 'short' }) })
  const makeLine = (key: 'cpu' | 'ram', offsets: number[]) => {
    const points = offsets.map((delta, i) => [i * 78, 160 - Math.max(4, Math.min(96, average(key) + delta)) * 1.6])
    return points.reduce((d, [x, y], i) => {
      if (!i) return `M${x},${y}`
      const [px, py] = points[i - 1]
      return `${d} C${px + 35},${py} ${x - 35},${y} ${x},${y}`
    }, '')
  }
  const cpu = makeLine('cpu', period === 'Last 24 hours' ? [-25,-19,-27,-10,-18,12,-8,4,-18,-7,7,0] : [-29,-16,-18,-1,-14,6,-11,17,5,-9,3,0])
  const ram = makeLine('ram', period === 'Last 24 hours' ? [-17,-10,-15,0,-6,10,5,17,3,9,15,0] : [-18,-9,-5,-14,1,6,-2,10,3,17,9,0])
  return <Section title="System performance" sub="Average CPU and RAM usage across online computers" action={<Select label="Performance time range" options={['Last 24 hours', 'Last 7 days']} value={period} change={setPeriod}/>}>
    <div className="px-5 pb-4"><div className="flex flex-wrap gap-x-5 gap-y-2 py-1 text-muted">{[['CPU usage', 'bg-blue-600', average('cpu')], ['RAM usage', 'bg-violet-500', average('ram')]].map(([name, color, value]) => <span className="flex items-center gap-2" key={name}><span className={`size-2.5 rounded-full ${color}`}/>{name}<strong className="text-ink">{value}%</strong></span>)}</div>
      <div role="img" aria-label={`Simulated ${period.toLowerCase()} trend; latest average CPU ${average('cpu')} percent and RAM ${average('ram')} percent`} className="mt-3 grid grid-cols-[42px_minmax(0,1fr)] gap-x-2">
        <div aria-hidden="true" className="flex h-[160px] flex-col justify-between text-right text-xs text-muted">{[100,75,50,25,0].map(x => <span className="leading-none" key={x}>{x}%</span>)}</div>
        <svg aria-hidden="true" viewBox="0 0 858 160" preserveAspectRatio="none" className="h-[160px] w-full overflow-visible"><defs><linearGradient id={id} x2="0" y2="1"><stop stopColor="#3b82f6" stopOpacity=".17"/><stop offset="1" stopColor="#3b82f6" stopOpacity=".015"/></linearGradient></defs>{[1,40,80,120,159].map(y => <path key={y} d={`M0 ${y}H858`} className="stroke-line" strokeDasharray="4 4" vectorEffect="non-scaling-stroke"/>)}<path d={`${cpu} L858 160H0Z`} fill={`url(#${id})`}/><path d={ram} fill="none" stroke="#8b5cf6" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/><path d={cpu} fill="none" stroke="#2563eb" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></svg>
        <div aria-hidden="true" className="col-start-2 mt-3 flex justify-between gap-1 text-xs text-muted">{labels.map((label, i) => <span key={i} className={i % 2 ? 'hidden sm:inline' : ''}>{label}</span>)}</div>
      </div>
    </div>
  </Section>
}

export function Activity({ list, full = false }: { list: Event[]; full?: boolean }) {
  return list.length ? <ol className="px-5 pb-2">{list.map(event => <li key={event.id} className="flex items-start gap-3 border-b border-line py-3.5 last:border-0"><Tile icon={event.icon} tone={event.tone} small/><div className="min-w-0 flex-1 wrap-anywhere"><p className="font-semibold leading-5">{event.title}</p><p className="mt-0.5 text-muted">{pcs[event.pc - 1]?.name} <span aria-hidden="true">·</span> {event.type}</p>{full && <p className="mt-1 text-muted">{eventDate(event.mins).toLocaleString()}</p>}</div><time className="shrink-0 text-sm text-muted" dateTime={eventDate(event.mins).toISOString()}>{relative(event.mins)}</time></li>)}</ol> : <State title="No activity found" text="There are no events matching these filters." icon="clock"/>
}
export function PCList({ list, open, compact = false }: { list: PC[]; open: (pc: PC) => void; compact?: boolean }) {
  return <Table onRow={i => open(list[i])} headers={compact ? ['Computer', 'IP address', 'Status', 'Last seen'] : ['Computer', 'IP address', 'Assigned user', 'Status', 'Last seen', 'Details']} rows={list.map(pc => {
    const name = <button className="inline-flex min-h-11 items-center gap-2.5 rounded-md text-left font-semibold hover:text-brand dark:hover:text-blue-300" onClick={() => open(pc)}><Tile icon="monitor" small/><span>{pc.name}{!compact && <span className="block font-normal text-muted">{pc.lab}</span>}</span></button>
    const last = <span className="text-muted">{pc.online ? relative(0) : relative(pc.id === 3 ? 16 : 28 + pc.id)}</span>
    const status = <Badge value={pc.online ? 'Online' : 'Offline'}/>
    return compact ? [name,<span className="text-muted">{pc.ip}</span>,status,last] : [name, pc.ip, pc.user, status, last, <button className={iconButton} aria-label={`View ${pc.name} details`} onClick={() => open(pc)}><Icon name="right" size={17}/></button>]
  })}/>
}
export function Meter({ title, value, icon, online }: { title: string; value: number; icon: string; online: boolean }) {
  return <div className={`${panel} p-5`}><div className="flex items-center gap-3"><Tile icon={icon}/><h2 className="font-semibold">{title}</h2></div><p className="mt-3 text-2xl font-bold">{online ? `${value}%` : 'Unavailable'}</p>{online && <div className="mt-3 h-2 rounded-full bg-soft" role="meter" aria-label={title} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-brand" style={{ width: `${value}%` }}/></div>}</div>
}
