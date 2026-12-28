import {
  Archive,
  CheckCircle2,
  Clock3,
  Laptop,
  PackageOpen,
} from 'lucide-react'

const statDefinitions = [
  {
    label: 'Total devices',
    icon: PackageOpen,
    tone: 'blue',
    count: (devices) => devices.length,
  },
  {
    label: 'Active devices',
    icon: CheckCircle2,
    tone: 'green',
    count: (devices) => devices.filter((device) => device.status !== 'Retired').length,
  },
  {
    label: 'Available',
    icon: Laptop,
    tone: 'violet',
    count: (devices) => devices.filter((device) => device.status === 'Available').length,
  },
  {
    label: 'Under maintenance',
    icon: Clock3,
    tone: 'amber',
    count: (devices) =>
      devices.filter((device) => device.status === 'Under Maintenance').length,
  },
  {
    label: 'Retired',
    icon: Archive,
    tone: 'slate',
    count: (devices) => devices.filter((device) => device.status === 'Retired').length,
  },
]

function DeviceStats({ devices }) {
  return (
    <section className="device-stats" aria-label="Device register statistics">
      {statDefinitions.map(({ label, icon: Icon, tone, count }) => (
        <article className="device-stat-card card" key={label}>
          <div className={`device-stat-icon stat-icon-${tone}`}>
            <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
          </div>
          <div>
            <span>{label}</span>
            <strong>{count(devices)}</strong>
          </div>
        </article>
      ))}
    </section>
  )
}

export default DeviceStats
