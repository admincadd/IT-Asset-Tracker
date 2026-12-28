import { ArrowUpRight, Edit3 } from 'lucide-react'
import DeviceVisual from './DeviceVisual.jsx'
import './device-cards.css'

const statusClassNames = {
  Available: 'device-status-available',
  Allocated: 'device-status-allocated',
  'Under Maintenance': 'device-status-maintenance',
  Retired: 'device-status-retired',
}

function DeviceCards({ devices, onView, onEdit }) {
  if (!devices.length) {
    return (
      <div className="device-card-empty card">
        <div className="device-empty-mark"><span /><span /><span /></div>
        <h3>No matching devices</h3>
        <p>Add a device or adjust the search and filters.</p>
      </div>
    )
  }

  return (
    <section className="device-card-grid" aria-label="Registered devices">
      {devices.map((device, index) => {
        const specs = device.specs || {}

        return (
          <article className="device-card card" key={device.id} style={{ '--card-order': index }}>
            <button
              aria-label={`View details for ${device.deviceName}`}
              className="device-card-open"
              onClick={() => onView(device)}
              type="button"
            >
              <DeviceVisual device={device} />
              <div className="device-card-content">
                <div className="device-card-overline">
                  <span>{device.deviceType}</span>
                  <span className={`device-status ${statusClassNames[device.status] || ''}`}>
                    <i />
                    {device.status}
                  </span>
                </div>
                <h3>{device.deviceName}</h3>
                <span className="device-card-id">{device.internalSerial}</span>
                <div className="device-card-model">
                  <strong>{specs.brand || device.manufacturer || 'Brand not provided'}</strong>
                  <span>{device.model || 'Model not provided'}</span>
                </div>
                <div className="device-card-org">
                  <span className="device-org-mark">{device.organization.charAt(0)}</span>
                  <span>{device.organization}</span>
                </div>
              </div>
            </button>
            <footer className="device-card-footer">
              <span>{device.physicalSerial ? `S/N ${device.physicalSerial}` : 'Physical serial not provided'}</span>
              <button
                aria-label={`Edit ${device.deviceName}`}
                className="device-card-edit"
                onClick={() => onEdit(device)}
                type="button"
              >
                <Edit3 size={14} />
                Edit
              </button>
              <span className="device-card-open-mark"><ArrowUpRight size={14} /></span>
            </footer>
          </article>
        )
      })}
    </section>
  )
}

export default DeviceCards
