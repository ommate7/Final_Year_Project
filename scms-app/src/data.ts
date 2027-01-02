import { type Tone } from './components/ui'

export const names = ['Alex Morgan', 'Sarah Chen', 'James Wilson', 'Priya Patel', 'Noah Williams', 'Mia Robinson', 'Liam Johnson', 'Isabella Brown']
export const offlineIds = [3, 11, 17, 23]
export const pcs = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1, name: `LAB-PC-${String(i + 1).padStart(2, '0')}`, ip: `192.168.1.${101 + i}`, user: offlineIds.includes(i + 1) ? '—' : names[i % names.length],
  online: !offlineIds.includes(i + 1), lab: i < 12 ? 'Computer Lab A' : 'Computer Lab B',
  cpu: 28 + (i * 7) % 54, ram: 54 + (i * 5) % 30, disk: 42 + (i * 8) % 46,
}))
export type PC = typeof pcs[number]
export type Role = 'Admin' | 'User'
export type Page = 'Dashboard' | 'Connected Devices' | 'Hardware Devices' | 'Bluetooth' | 'Processes' | 'Recent Activities' | 'User Management' | 'Profile' | 'Settings' | 'PC Details'
export type Account = { name: string; email: string; role: Role; pcId?: number }
export type Event = { id: number; pc: number; title: string; type: string; mins: number; icon: string; tone: Tone; alert?: boolean }
export const initialEvents: Event[] = [
  { id: 1, pc: 5, title: 'High CPU usage detected', type: 'Alert', mins: 4, icon: 'alert', tone: 'amber', alert: true },
  { id: 2, pc: 3, title: 'Computer went offline', type: 'Connection', mins: 16, icon: 'offline', tone: 'red' },
  { id: 3, pc: 1, title: 'USB keyboard connected', type: 'Hardware', mins: 23, icon: 'keyboard', tone: 'blue' },
  { id: 4, pc: 2, title: 'User signed in', type: 'Account', mins: 34, icon: 'user', tone: 'violet' },
  { id: 5, pc: 1, title: 'Webcam needs attention', type: 'Alert', mins: 62, icon: 'alert', tone: 'red', alert: true },
  { id: 6, pc: 13, title: 'Storage threshold reached', type: 'Alert', mins: 93, icon: 'alert', tone: 'amber', alert: true },
  { id: 7, pc: 1, title: 'Computer came online', type: 'Connection', mins: 240, icon: 'online', tone: 'green' },
  { id: 8, pc: 5, title: 'Bluetooth headset paired', type: 'Hardware', mins: 1510, icon: 'bluetooth', tone: 'violet' },
]
export const processes = [
  { pid: 4820, name: 'Google Chrome', cpu: 18.4, memory: 824, icon: 'grid' },
  { pid: 6304, name: 'Visual Studio Code', cpu: 7.2, memory: 462, icon: 'chip' },
  { pid: 1520, name: 'Windows Explorer', cpu: 1.6, memory: 126, icon: 'monitor' },
  { pid: 7152, name: 'Microsoft Teams', cpu: 3.8, memory: 530, icon: 'users' },
  { pid: 3508, name: 'Windows Audio', cpu: 0.4, memory: 38, icon: 'pulse' },
]
export const nav: [Page, string][] = [['Dashboard','grid'], ['Connected Devices','monitor'], ['Hardware Devices','keyboard'], ['Bluetooth','bluetooth'], ['Processes','pulse'], ['Recent Activities','clock'], ['User Management','users']]
export const accountNav: [Page, string][] = [['Profile','user'], ['Settings','settings']]
export const admin: Account = { name: 'Jordan Lee', email: 'admin@scms.demo', role: 'Admin' }
export const demoUser: Account = { name: names[0], email: 'user@scms.demo', role: 'User', pcId: 1 }
export const originalUsers: Account[] = [admin, demoUser, ...names.slice(1, 5).map(name => ({ name, email: `${name.toLowerCase().replace(' ', '.')}@scms.demo`, role: 'User' as const, pcId: pcs.find(p => p.user === name)?.id }))]
export const started = Date.now()
export const dateLabel = (date: Date) => date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
export const eventDate = (mins: number) => new Date(started - mins * 60_000)
export const localDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const since = (mins: number) => Math.max(0, Math.round((Date.now() - eventDate(mins).getTime()) / 60_000))
export const relative = (mins: number) => { const m = since(mins); return m === 0 ? 'Just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} hr ago` : `${Math.floor(m / 1440)} days ago` }
export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map(n => n[0]?.toUpperCase()).join('')
export const match = (query: string, ...values: string[]) => values.join(' ').toLowerCase().includes(query.trim().toLowerCase())

export const hardware = [
  ['Keyboard', 'Logitech K120', 'USB', 'Working'],
  ['Mouse', 'Dell MS116', 'USB', 'Working'],
  ['Microphone', 'Realtek Audio Input', 'Internal', 'Working'],
  ['Camera', 'Logitech C270', 'USB', 'Faulty'],
  ['Speakers', 'Realtek HD Audio', '3.5 mm', 'Not tested'],
]
export const bluetoothDevices = [
  ['Logitech MX Anywhere 3', 'Mouse', '82%'], ['Sony WH-CH520', 'Headset', '64%'], ['JBL Go 3', 'Speaker', '—'],
]
export const tabList = ['Hardware', 'Processes', 'Activity'] as const
export type Tab = typeof tabList[number]
export const descriptions: Partial<Record<Page, string>> = {
  'Connected Devices': 'Browse workstations and inspect their current status.',
  'Hardware Devices': 'Check peripheral connections and condition independently.',
  Bluetooth: 'Review paired devices and manage the workstation’s Bluetooth state.',
  Processes: 'Inspect running applications and their resource usage.',
  'Recent Activities': 'Review workstation events, hardware changes, and alerts.',
  'User Management': 'Manage workspace roles and demo accounts.',
  Profile: 'Update the display name and email address for this demo session.',
  Settings: 'Choose appearance, notifications, and prototype preview states.',
}
