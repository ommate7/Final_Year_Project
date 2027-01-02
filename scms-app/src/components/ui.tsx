import { useEffect, useId, useRef, type ReactNode } from 'react'

export const paths: Record<string, ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  monitor: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></>,
  keyboard: <><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M10 13h8m-10 3h8"/></>,
  bluetooth: <path d="m7 7 10 10-5 4V3l5 4L7 17"/>,
  pulse: <path d="M2 12h5l3-8 4 16 3-8h5"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M2 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2m1-15a3 3 0 0 1 0 6m5 9v-2a4 4 0 0 0-3-4"/></>,
  user: <><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/></>,
  settings: <><path d="m10 2-.7 3-2.2 1.3-3-.9-2 3.4 2.3 2.2v2l-2.3 2.2 2 3.4 3-.9 2.2 1.3.7 3h4l.7-3 2.2-1.3 3 .9 2-3.4-2.3-2.2v-2l2.3-2.2-2-3.4-3 .9L14.7 5 14 2z"/><circle cx="12" cy="12" r="3"/></>,
  logout: <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m4-12 4 4-4 4m-6-4h13"/>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
  moon: <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>,
  bell: <path d="M18 8a6 6 0 1 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10m-8 12a2 2 0 0 0 4 0"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  right: <path d="m9 6 6 6-6 6"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  external: <path d="M6 18 18 6M8 6h10v10"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  online: <><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></>,
  offline: <><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></>,
  alert: <><path d="M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3z"/><path d="M12 9v4m0 4h.01"/></>,
  chip: <><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/></>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  close: <path d="m6 6 12 12M6 18 18 6"/>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  hide: <path d="m3 3 18 18M10 5c6-1 10 4 12 7-1 2-2 3-4 4M6 6c-2 2-3 3-4 6 3 5 7 8 13 7"/>,
  refresh: <path d="M20 7V3m0 4h-4m4 0A9 9 0 1 0 21 14"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  inbox: <path d="M3 14 6 5h12l3 9v5H3zm0 0h5l2 2h4l2-2h5"/>,
}
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{paths[name] ?? paths.monitor}</svg>
}

export const panel = 'rounded-xl border border-line bg-panel shadow-[0_2px_4px_#17284b05]'
export const field = 'min-h-11 w-full rounded-lg border border-line bg-panel px-3 text-ink placeholder:text-muted'
export const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-panel px-3.5 font-semibold hover:bg-soft'
export const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 font-semibold text-white hover:bg-blue-700'
export const link = 'inline-flex min-h-11 items-center gap-1.5 font-semibold text-blue-700 hover:underline dark:text-blue-300'
export const iconButton = 'relative inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-soft hover:text-ink'
export const tones = {
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  green: 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300',
  red: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
  amber: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  violet: 'bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  gray: 'bg-soft text-muted',
}
export type Tone = keyof typeof tones
export const statuses: Record<string, [Tone, string]> = { Online: ['green', 'online'], Offline: ['gray', 'offline'], Connected: ['green', 'online'], Disconnected: ['gray', 'offline'], Working: ['green', 'check'], Faulty: ['red', 'alert'], 'Not tested': ['amber', 'clock'], Paired: ['gray', 'check'] }
export function Badge({ value }: { value: string }) {
  const [tone, icon] = statuses[value] ?? ['blue', 'user']
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold ${tones[tone]}`}><Icon name={icon} size={13}/>{value}</span>
}
export function Tile({ icon, tone = 'blue', small = false }: { icon: string; tone?: Tone; small?: boolean }) {
  return <span className={`grid shrink-0 place-items-center rounded-lg ${small ? 'size-8' : 'size-11'} ${tones[tone]}`}><Icon name={icon} size={small ? 16 : 21}/></span>
}
export function Logo({ compact = false }: { compact?: boolean }) {
  return <div className="flex items-center gap-3" aria-label="SCMS Lab Management"><span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-brand text-white shadow-[0_3px_8px_#2563eb38]"><Icon name="monitor" size={23}/></span><div className={compact ? 'hidden min-[430px]:block' : undefined}><div className="text-lg leading-tight font-extrabold tracking-tight">SCMS</div><div className="text-sm leading-tight text-muted">Lab Management</div></div></div>
}
export function Table({ headers, rows, onRow }: { headers: string[]; rows: ReactNode[][]; onRow?: (index: number) => void }) {
  if (!rows.length) return <State title="No results found" text="Try changing your search or filters."/>
  return <div className="w-full overflow-x-auto"><table className="w-full text-left"><thead className="border-y border-line bg-canvas text-muted"><tr>{headers.map(h => <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-medium first:pl-5 last:pr-5">{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i} onClick={onRow ? e => { if (!(e.target as HTMLElement).closest('button')) onRow(i) } : undefined} className={`border-b border-line last:border-b-0 hover:bg-canvas ${onRow ? 'cursor-pointer' : ''}`}>{row.map((v, j) => <td key={j} className="whitespace-nowrap px-4 py-2.5 first:pl-5 last:pr-5">{v}</td>)}</tr>)}</tbody></table></div>
}
export function State({ title, text, icon = 'inbox', children }: { title: string; text: string; icon?: string; children?: ReactNode }) {
  return <div className="grid justify-items-center gap-2 px-5 py-10 text-center" role="status"><Tile icon={icon}/><h3 className="font-semibold">{title}</h3><p className="text-muted">{text}</p>{children}</div>
}
export function Section({ title, sub, action, children }: { title: string; sub?: string; action?: ReactNode; children: ReactNode }) {
  return <section className={`${panel} min-w-0`}><div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4"><div><h2 className="text-base font-bold tracking-tight">{title}</h2>{sub && <p className="mt-1 text-muted">{sub}</p>}</div>{action}</div>{children}</section>
}
export function Select({ label, value, options, change }: { label: string; value: string; options: string[]; change: (value: string) => void }) {
  return <select aria-label={label} className={`${field} w-auto max-w-full font-medium`} value={value} onChange={e => change(e.target.value)}>{options.map(x => <option key={x}>{x}</option>)}</select>
}
export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => { const el = ref.current; el?.showModal(); return () => { el?.close() } }, [])
  return <dialog ref={ref} aria-labelledby={id} onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} className={`${panel} fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-auto p-0 text-ink backdrop:bg-slate-950/55`}><div className="p-5"><div className="mb-3 flex items-center justify-between gap-3"><h2 id={id} className="text-lg font-bold">{title}</h2><button type="button" className={iconButton} aria-label="Close dialog" onClick={close}><Icon name="close"/></button></div>{children}</div></dialog>
}
