import { CalendarDays, Edit3, Hash, X } from 'lucide-react'
import { Children } from 'react'
import DeviceVisual from './DeviceVisual.jsx'

function displayDate(value) {
  if (!value) return 'Not provided'
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function Detail({ label, value }) {
  if (value === undefined || value === null || value === '') return null
  return (
    <div className="device-detail">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function DetailSection({ title, children }) {
  const details = Children.toArray(children).filter(Boolean)
  if (!details.length) return null
  return (
    <section className="detail-section">
      <h3>{title}</h3>
      <div className="detail-grid">{details}</div>
    </section>
  )
}

function DeviceDetailsDrawer({ device, activeAllocation, onClose, onEdit }) {
  const specs = device.specs || {}
  const isComputer = ['Desktop', 'Laptop'].includes(device.deviceType)
  const isSmartphone = device.deviceType === 'Smartphone'
  const isSim = device.deviceType === 'SIM'
  const isPrinter = device.deviceType === 'Printer'
  const isLandline = device.deviceType === 'Landline'

  return (
    <div className="drawer-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <aside
        aria-label={`${device.deviceName} details`}
        aria-modal="true"
        className="device-drawer details-drawer"
        role="dialog"
      >
        <header className="drawer-header">
          <div>
            <span className="eyebrow">DEVICE DETAILS</span>
            <h2>{device.deviceName}</h2>
            <p>{device.deviceType} <span className="detail-divider">/</span> {device.organization}</p>
          </div>
          <button aria-label="Close device details" className="drawer-close" onClick={onClose} type="button"><X size={19} /></button>
        </header>
        <div className="details-scroll">
          <div className="device-detail-visual">
            <DeviceVisual device={device} />
          </div>
          <div className="details-id-card">
            <div className="details-id-icon"><Hash size={18} /></div>
            <div><span>INTERNAL DEVICE ID</span><strong>{device.internalSerial}</strong></div>
            <span className={`device-status ${device.status === 'Available' ? 'device-status-available' : device.status === 'Allocated' ? 'device-status-allocated' : device.status === 'Retired' ? 'device-status-retired' : 'device-status-maintenance'}`}><i />{device.status}</span>
          </div>

          <DetailSection title="Basic information">
            <Detail label="Device name" value={device.deviceName} />
            <Detail label="Device type" value={device.deviceType} />
            <Detail label="Status" value={device.status} />
            <Detail label="Manufacturer" value={device.manufacturer} />
            <Detail label="Brand" value={specs.brand} />
            <Detail label="Model" value={device.model} />
          </DetailSection>

          <DetailSection title="Identification details">
            <Detail label="Internal device ID" value={device.internalSerial} />
            <Detail label="Physical serial number" value={device.physicalSerial} />
          </DetailSection>

          {isComputer && (
            <DetailSection title="Technical specifications">
              <Detail label="Processor" value={specs.processor} />
              <Detail label="RAM" value={specs.ram} />
              <Detail label="Storage" value={specs.storage} />
              <Detail label="Operating system" value={specs.operatingSystem} />
            </DetailSection>
          )}

          {isSmartphone && (
            <DetailSection title="SIM / IMEI details">
              <Detail label="IMEI number 1" value={specs.imei1} />
              <Detail label="IMEI number 2" value={specs.imei2} />
              <Detail label="SIM number" value={specs.simNumber} />
              <Detail label="Operating system" value={specs.operatingSystem} />
            </DetailSection>
          )}

          {isSim && (
            <DetailSection title="SIM details">
              <Detail label="Mobile number" value={specs.mobileNumber} />
              <Detail label="Telecom provider" value={specs.telecomProvider} />
              <Detail label="SIM serial / ICCID" value={specs.simSerial} />
              <Detail label="SIM type" value={specs.simType} />
              <Detail label="Assigned device reference" value={specs.assignedDevice} />
            </DetailSection>
          )}

          {isPrinter && (
            <DetailSection title="Printer specifications">
              <Detail label="Printer type" value={specs.printerType} />
              <Detail label="Connection type" value={specs.connectionType} />
            </DetailSection>
          )}

          {isLandline && (
            <DetailSection title="Landline details">
              <Detail label="Telephone number" value={specs.telephoneNumber} />
              <Detail label="Extension number" value={specs.extensionNumber} />
              <Detail label="Provider" value={specs.provider} />
              <Detail label="Location" value={specs.location} />
            </DetailSection>
          )}

          <DetailSection title="Purchase & warranty">
            <Detail label="Purchase date" value={displayDate(device.purchaseDate)} />
            <Detail label="Purchase cost" value={device.purchaseCost !== '' && device.purchaseCost != null ? device.purchaseCost : 'Not provided'} />
            <Detail label="Warranty expiry" value={displayDate(device.warrantyExpiry)} />
          </DetailSection>

          <DetailSection title="Organization details">
            <Detail label="Organization" value={device.organization} />
            <Detail label="Inventory scope" value="Central device register" />
          </DetailSection>

          <DetailSection title="Current allocation">
            <Detail label="Allocation status" value={activeAllocation ? 'Currently assigned' : 'Not currently assigned'} />
            <Detail label="Employee" value={activeAllocation?.employeeName} />
            <Detail label="Employee ID" value={activeAllocation?.employeeId} />
            <Detail label="Assignment date" value={activeAllocation?.assignmentDate ? displayDate(activeAllocation.assignmentDate) : ''} />
          </DetailSection>

          {device.remarks && (
            <DetailSection title="Remarks">
              <Detail label="Notes" value={device.remarks} />
            </DetailSection>
          )}

          <DetailSection title="Record history">
            <Detail label="Created" value={displayDate(device.createdAt)} />
            <Detail label="Last updated" value={displayDate(device.updatedAt)} />
          </DetailSection>
        </div>
        <footer className="drawer-footer details-footer">
          <span><CalendarDays size={14} /> Saved in this browser</span>
          <button className="button-primary" onClick={() => onEdit(device)} type="button"><Edit3 size={15} /> Edit device</button>
        </footer>
      </aside>
    </div>
  )
}

export default DeviceDetailsDrawer
