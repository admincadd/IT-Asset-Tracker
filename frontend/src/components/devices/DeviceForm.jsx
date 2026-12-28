import { useState } from 'react'
import { AlertCircle, X } from 'lucide-react'

const deviceTypes = ['Desktop', 'Laptop', 'Smartphone', 'SIM', 'Printer', 'Landline']
const organizations = ['CADD Mantra', 'DigiFootprints', 'Design Gateway']
const editableStatuses = ['Available', 'Under Maintenance', 'Retired']

const typeFields = {
  Desktop: [
    { name: 'brand', label: 'Brand', placeholder: 'e.g. Dell' },
    { name: 'processor', label: 'Processor', placeholder: 'e.g. Intel Core i5' },
    { name: 'ram', label: 'RAM', placeholder: 'e.g. 16 GB' },
    { name: 'storage', label: 'Storage', placeholder: 'e.g. 512 GB SSD' },
    { name: 'operatingSystem', label: 'Operating system', placeholder: 'e.g. Windows 11' },
  ],
  Laptop: [
    { name: 'brand', label: 'Brand', placeholder: 'e.g. Lenovo' },
    { name: 'processor', label: 'Processor', placeholder: 'e.g. Intel Core i5' },
    { name: 'ram', label: 'RAM', placeholder: 'e.g. 16 GB' },
    { name: 'storage', label: 'Storage', placeholder: 'e.g. 512 GB SSD' },
    { name: 'operatingSystem', label: 'Operating system', placeholder: 'e.g. Windows 11' },
  ],
  Smartphone: [
    { name: 'brand', label: 'Brand', placeholder: 'e.g. Samsung' },
    { name: 'imei1', label: 'IMEI number 1', placeholder: 'Enter IMEI 1' },
    { name: 'imei2', label: 'IMEI number 2', placeholder: 'Optional' },
    { name: 'simNumber', label: 'SIM number', placeholder: 'Optional' },
    { name: 'operatingSystem', label: 'Operating system', placeholder: 'e.g. Android' },
  ],
  SIM: [
    { name: 'mobileNumber', label: 'Mobile number', placeholder: 'Enter mobile number' },
    { name: 'telecomProvider', label: 'Telecom provider', options: ['Airtel', 'Jio', 'Other'] },
    { name: 'simSerial', label: 'SIM serial / ICCID', placeholder: 'Enter ICCID' },
    { name: 'simType', label: 'SIM type', options: ['Prepaid', 'Postpaid'] },
    { name: 'assignedDevice', label: 'Assigned device (optional)', placeholder: 'Device reference only' },
  ],
  Printer: [
    { name: 'brand', label: 'Brand', placeholder: 'Enter brand' },
    { name: 'printerType', label: 'Printer type', placeholder: 'e.g. Laser / Inkjet' },
    { name: 'connectionType', label: 'Connection type', placeholder: 'e.g. Network / USB' },
  ],
  Landline: [
    { name: 'telephoneNumber', label: 'Telephone number', placeholder: 'Enter telephone number' },
    { name: 'extensionNumber', label: 'Extension number', placeholder: 'Optional' },
    { name: 'provider', label: 'Provider', placeholder: 'Enter provider' },
    { name: 'location', label: 'Location', placeholder: 'Office / floor / area' },
  ],
}

function getEmptyForm() {
  return {
    deviceName: '',
    deviceType: '',
    organization: '',
    internalSerial: '',
    manufacturer: '',
    model: '',
    physicalSerial: '',
    purchaseDate: '',
    purchaseCost: '',
    warrantyExpiry: '',
    status: 'Available',
    remarks: '',
    specs: {},
  }
}

function getFormForDevice(device) {
  if (!device) return getEmptyForm()
  return {
    ...getEmptyForm(),
    ...device,
    specs: { ...(device.specs || {}) },
    purchaseCost: device.purchaseCost ?? '',
  }
}

function DeviceForm({ device, onClose, onSave }) {
  const [form, setForm] = useState(() => getFormForDevice(device))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [allowSerialEdit, setAllowSerialEdit] = useState(!device)
  const statuses = device?.status === 'Allocated'
    ? ['Allocated', ...editableStatuses]
    : editableStatuses

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  function updateSpec(name, value) {
    setForm((current) => ({
      ...current,
      specs: { ...current.specs, [name]: value },
    }))
  }

  function changeType(deviceType) {
    setForm((current) => ({ ...current, deviceType, specs: {} }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSave({
        ...form,
        deviceName: form.deviceName.trim(),
        internalSerial: form.internalSerial.trim(),
        manufacturer: form.manufacturer.trim(),
        model: form.model.trim(),
        physicalSerial: form.physicalSerial.trim(),
        purchaseCost: form.purchaseCost === '' ? '' : Number(form.purchaseCost),
        remarks: form.remarks.trim(),
        specs: Object.fromEntries(
          Object.entries(form.specs).map(([key, value]) => [
            key,
            typeof value === 'string' ? value.trim() : value,
          ]),
        ),
      })
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  const fields = typeFields[form.deviceType] || []

  return (
    <div className="drawer-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        aria-labelledby="device-form-title"
        aria-modal="true"
        className="device-drawer device-form-drawer"
        role="dialog"
      >
        <header className="drawer-header">
          <div>
            <span className="eyebrow">{device ? 'DEVICE REGISTER / EDIT' : 'DEVICE REGISTER / NEW'}</span>
            <h2 id="device-form-title">{device ? 'Edit device' : 'Add new device'}</h2>
            <p>Enter verified information. Optional fields can be completed later.</p>
          </div>
          <button aria-label="Close form" className="drawer-close" onClick={onClose} type="button"><X size={19} /></button>
        </header>

        <form className="device-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Basic information</h3>
            <div className="form-grid">
              <label className="form-field form-span-two">
                <span>Device name <b>*</b></span>
                <input autoFocus maxLength="120" onChange={(event) => updateField('deviceName', event.target.value)} placeholder="Enter a recognizable device name" required value={form.deviceName} />
              </label>
              <label className="form-field">
                <span>Device type <b>*</b></span>
                <select onChange={(event) => changeType(event.target.value)} required value={form.deviceType}>
                  <option disabled value="">Select type</option>
                  {deviceTypes.map((type) => <option key={type}>{type}</option>)}
                </select>
              </label>
              <label className="form-field">
                <span>Organization <b>*</b></span>
                <select onChange={(event) => updateField('organization', event.target.value)} required value={form.organization}>
                  <option disabled value="">Select organization</option>
                  {organizations.map((organization) => <option key={organization}>{organization}</option>)}
                </select>
              </label>
              <label className="form-field form-span-two">
                <span>Internal device serial number <b>*</b></span>
                <div className="serial-input-wrap">
                  <input
                    autoComplete="off"
                    onChange={(event) => updateField('internalSerial', event.target.value)}
                    placeholder="e.g. SIC-PC-001"
                    readOnly={!allowSerialEdit}
                    required
                    value={form.internalSerial}
                  />
                  {device && (
                    <button className="serial-edit-button" onClick={() => setAllowSerialEdit(true)} type="button">
                      Change ID
                    </button>
                  )}
                </div>
                <small>{device && !allowSerialEdit ? 'Locked during edit to prevent accidental changes.' : 'Must be unique across the device register.'}</small>
              </label>
              <label className="form-field">
                <span>Device status <b>*</b></span>
                <select onChange={(event) => updateField('status', event.target.value)} required value={form.status}>
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
              <label className="form-field">
                <span>Manufacturer</span>
                <input onChange={(event) => updateField('manufacturer', event.target.value)} placeholder="Optional" value={form.manufacturer} />
              </label>
              <label className="form-field">
                <span>Model</span>
                <input onChange={(event) => updateField('model', event.target.value)} placeholder="Optional" value={form.model} />
              </label>
              <label className="form-field">
                <span>Physical serial number</span>
                <input onChange={(event) => updateField('physicalSerial', event.target.value)} placeholder="Manufacturer serial (optional)" value={form.physicalSerial} />
                <small>Printed on the device; separate from your internal ID.</small>
              </label>
            </div>
          </div>

          {form.deviceType && (
            <div className="form-section">
              <h3>{form.deviceType} details <span>All fields optional</span></h3>
              <div className="form-grid">
                {fields.map((field) => (
                  <label className="form-field" key={field.name}>
                    <span>{field.label}</span>
                    {field.options ? (
                      <select onChange={(event) => updateSpec(field.name, event.target.value)} value={form.specs[field.name] || ''}>
                        <option value="">Select</option>
                        {field.options.map((option) => <option key={option}>{option}</option>)}
                      </select>
                    ) : (
                      <input
                        maxLength={field.name === 'imei1' || field.name === 'imei2' ? 20 : undefined}
                        onChange={(event) => updateSpec(field.name, event.target.value)}
                        placeholder={field.placeholder}
                        value={form.specs[field.name] || ''}
                      />
                    )}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="form-section">
            <h3>Purchase & warranty</h3>
            <div className="form-grid">
              <label className="form-field">
                <span>Purchase date</span>
                <input onChange={(event) => updateField('purchaseDate', event.target.value)} type="date" value={form.purchaseDate || ''} />
              </label>
              <label className="form-field">
                <span>Purchase cost</span>
                <input min="0" onChange={(event) => updateField('purchaseCost', event.target.value)} placeholder="Optional" step="0.01" type="number" value={form.purchaseCost} />
              </label>
              <label className="form-field">
                <span>Warranty expiry date</span>
                <input onChange={(event) => updateField('warrantyExpiry', event.target.value)} type="date" value={form.warrantyExpiry || ''} />
              </label>
              <label className="form-field form-span-two">
                <span>Remarks</span>
                <textarea maxLength="1000" onChange={(event) => updateField('remarks', event.target.value)} placeholder="Optional notes about this device" rows="3" value={form.remarks} />
              </label>
            </div>
          </div>

          {error && <div className="form-error" role="alert"><AlertCircle size={16} />{error}</div>}
          <footer className="drawer-footer">
            <button className="button-secondary" onClick={onClose} type="button">Cancel</button>
            <button className="button-primary" disabled={saving} type="submit">
              {saving ? 'Saving...' : device ? 'Save changes' : 'Add device'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default DeviceForm
