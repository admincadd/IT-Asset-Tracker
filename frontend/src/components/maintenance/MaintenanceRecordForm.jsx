import { useState } from 'react'
import { AlertCircle, X } from 'lucide-react'
import { getLocalDateValue } from '../../utils/assetDates.js'
import DeviceVisual from '../devices/DeviceVisual.jsx'

function getInitialForm(record) {
  if (record) {
    return {
      ...record,
      repairCost: record.repairCost ?? '',
    }
  }
  return {
    internalSerial: '',
    problemDescription: '',
    reportedDate: getLocalDateValue(),
    status: 'Reported',
    repairCost: '',
    vendorTechnician: '',
    resolutionDate: '',
    remarks: '',
  }
}

function MaintenanceRecordForm({ devices, record, onClose, onSave }) {
  const [form, setForm] = useState(() => getInitialForm(record))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const serial = form.internalSerial.trim().toLocaleLowerCase()
  const device = devices.find(
    (item) => item.internalSerial.toLocaleLowerCase() === serial,
  )

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSave({
        ...form,
        problemDescription: form.problemDescription.trim(),
        vendorTechnician: form.vendorTechnician.trim(),
        repairCost: form.repairCost === '' ? '' : Number(form.repairCost),
        remarks: form.remarks.trim(),
      })
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="drawer-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        aria-labelledby="maintenance-form-title"
        aria-modal="true"
        className="device-drawer maintenance-drawer"
        role="dialog"
      >
        <header className="drawer-header">
          <div>
            <span className="eyebrow">DEVICE CARE</span>
            <h2 id="maintenance-form-title">{record ? 'Update maintenance' : 'Log maintenance record'}</h2>
            <p>Maintenance status keeps the linked device out of allocation.</p>
          </div>
          <button aria-label="Close maintenance form" className="drawer-close" onClick={onClose} type="button"><X size={19} /></button>
        </header>

        <form className="maintenance-form" onSubmit={handleSubmit}>
          <div className="transaction-section">
            <h3>Device</h3>
            <label className="form-field">
              <span>Device internal serial number <b>*</b></span>
              <input
                autoComplete="off"
                autoFocus={!record}
                onChange={(event) => updateField('internalSerial', event.target.value)}
                placeholder="Enter registered internal ID"
                readOnly={Boolean(record)}
                required
                value={form.internalSerial}
              />
            </label>
            {device ? (
              <div className="maintenance-device-summary">
                <DeviceVisual compact device={device} />
                <div><strong>{device.deviceName}</strong><span>{device.deviceType} / {device.organization}</span></div>
                <span className={`device-status ${device.status === 'Available' ? 'device-status-available' : device.status === 'Allocated' ? 'device-status-allocated' : device.status === 'Retired' ? 'device-status-retired' : 'device-status-maintenance'}`}><i />{device.status}</span>
              </div>
            ) : form.internalSerial.trim() ? (
              <div className="transaction-lookup-message">No device found with this internal ID.</div>
            ) : null}
          </div>

          <div className="transaction-section">
            <h3>Maintenance details</h3>
            <div className="form-grid">
              <label className="form-field form-span-two">
                <span>Problem description <b>*</b></span>
                <textarea maxLength="1000" onChange={(event) => updateField('problemDescription', event.target.value)} placeholder="Describe the reported issue" required rows="3" value={form.problemDescription} />
              </label>
              <label className="form-field">
                <span>Reported date <b>*</b></span>
                <input onChange={(event) => updateField('reportedDate', event.target.value)} required type="date" value={form.reportedDate} />
              </label>
              <label className="form-field">
                <span>Maintenance status <b>*</b></span>
                <select onChange={(event) => updateField('status', event.target.value)} required value={form.status}>
                  <option>Reported</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                </select>
              </label>
              <label className="form-field">
                <span>Repair cost</span>
                <input min="0" onChange={(event) => updateField('repairCost', event.target.value)} placeholder="Optional" step="0.01" type="number" value={form.repairCost} />
              </label>
              <label className="form-field">
                <span>Vendor / technician</span>
                <input onChange={(event) => updateField('vendorTechnician', event.target.value)} placeholder="Optional" value={form.vendorTechnician} />
              </label>
              <label className="form-field">
                <span>Resolution date{form.status === 'Resolved' && <b> *</b>}</span>
                <input onChange={(event) => updateField('resolutionDate', event.target.value)} required={form.status === 'Resolved'} type="date" value={form.resolutionDate || ''} />
              </label>
              <label className="form-field form-span-two">
                <span>Remarks</span>
                <textarea maxLength="1000" onChange={(event) => updateField('remarks', event.target.value)} placeholder="Optional notes" rows="2" value={form.remarks} />
              </label>
            </div>
          </div>

          {error && <div className="form-error" role="alert"><AlertCircle size={16} />{error}</div>}
          <footer className="drawer-footer">
            <button className="button-secondary" onClick={onClose} type="button">Cancel</button>
            <button className="button-primary" disabled={!device || saving} type="submit">
              {saving ? 'Saving...' : record ? 'Save maintenance' : 'Create record'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default MaintenanceRecordForm
