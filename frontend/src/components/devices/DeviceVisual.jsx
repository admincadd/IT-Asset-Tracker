import {
  CreditCard,
  Laptop,
  Monitor,
  Phone,
  Printer,
  Smartphone,
} from 'lucide-react'

const visuals = {
  Desktop: { icon: Monitor, className: 'desktop' },
  Laptop: { icon: Laptop, className: 'laptop' },
  Smartphone: { icon: Smartphone, className: 'smartphone' },
  SIM: { icon: CreditCard, className: 'sim' },
  Printer: { icon: Printer, className: 'printer' },
  Landline: { icon: Phone, className: 'landline' },
}

function DeviceVisual({ device, compact = false }) {
  const visual = visuals[device.deviceType] || visuals.Desktop
  const Icon = visual.icon
  return (
    <div
      aria-label={`${device.deviceType} illustration`}
      className={`device-visual device-visual-${visual.className}${compact ? ' device-visual-compact' : ''}`}
      role="img"
    >
      <span className="device-visual-grid" />
      <span className="device-visual-orb" />
      <Icon aria-hidden="true" className="device-visual-icon" strokeWidth={1.35} />
      <span className="device-visual-caption">{device.deviceType.toUpperCase()}</span>
    </div>
  )
}

export default DeviceVisual
