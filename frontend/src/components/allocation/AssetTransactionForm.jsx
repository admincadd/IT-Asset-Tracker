import { useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  X,
} from 'lucide-react'
import { daysBetween, formatDate, getLocalDateValue } from '../../utils/assetDates.js'

function AssetTransactionForm({
  devices,
  allocations,
  onClose,
  onSubmit,
}) {
  const [mode, setMode] = useState('assign')
  const [internalSerial, setInternalSerial] = useState('')
  const [assignmentDate, setAssignmentDate] = useState(getLocalDateValue())
  const [expectedReturnDate, setExpectedReturnDate] = useState('')
  const [employeeName, setEmployeeName] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [department, setDepartment] = useState('')
  const [designation, setDesignation] = useState('')
  const [remarks, setRemarks] = useState('')
  const [returnDate, setReturnDate] = useState(getLocalDateValue())
  const [returnCondition, setReturnCondition] = useState('Good')
  const [returnRemarks, setReturnRemarks] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const serial = internalSerial.trim().toLocaleLowerCase()
  const device = useMemo(
    () => devices.find((item) => item.internalSerial.toLocaleLowerCase() === serial),
    [devices, serial],
  )
  const activeAllocation = device
    ? allocations.find(
        (record) => record.deviceId === device.id && record.status === 'Assigned',
      )
    : null
  const canAssignDevice = device?.status === 'Available' && !activeAllocation
  const canSubmit = mode === 'assign' ? canAssignDevice : Boolean(activeAllocation)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      if (mode === 'assign') {
        await onSubmit('assign', {
          internalSerial,
          employeeName,
          employeeId,
          department,
          designation,
          assignmentDate,
          expectedReturnDate,
          remarks,
        })
      } else {
        await onSubmit('return', { internalSerial, returnDate, returnCondition, returnRemarks })
      }
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="drawer-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        aria-labelledby="transaction-form-title"
        aria-modal="true"
        className="device-drawer transaction-drawer"
        role="dialog"
      >
        <header className="drawer-header">
          <div>
            <span className="eyebrow">ASSET LIFECYCLE</span>
            <h2 id="transaction-form-title">New asset transaction</h2>
            <p>Device details are pulled from the central register.</p>
          </div>
          <button aria-label="Close transaction form" className="drawer-close" onClick={onClose} type="button"><X size={19} /></button>
        </header>

        <form className="transaction-form" onSubmit={handleSubmit}>
          <fieldset className="transaction-mode">
            <legend>Choose transaction</legend>
            <label className={mode === 'assign' ? 'transaction-mode-active' : ''}>
              <input checked={mode === 'assign'} name="transaction-mode" onChange={() => { setMode('assign'); setError('') }} type="radio" value="assign" />
              <span className="transaction-mode-icon"><ArrowUpFromLine size={17} /></span>
              <span><strong>Assign device</strong><small>Check out to an employee</small></span>
            </label>
            <label className={mode === 'return' ? 'transaction-mode-active' : ''}>
              <input checked={mode === 'return'} name="transaction-mode" onChange={() => { setMode('return'); setError('') }} type="radio" value="return" />
              <span className="transaction-mode-icon"><ArrowDownToLine size={17} /></span>
              <span><strong>Return device</strong><small>Close an active assignment</small></span>
            </label>
          </fieldset>

          <div className="transaction-section">
            <h3>Find registered device</h3>
            <label className="form-field">
              <span>Device internal serial number <b>*</b></span>
              <input
                autoComplete="off"
                autoFocus
                onChange={(event) => setInternalSerial(event.target.value)}
                placeholder="Enter internal ID (e.g. SIC-LAP-001)"
                required
                value={internalSerial}
              />
              <small>Enter the exact internal ID from Device Register.</small>
            </label>

            {device ? (
              <div className={`transaction-device-result ${mode === 'assign' && !canAssignDevice ? 'transaction-device-unavailable' : ''}`}>
                <div className="transaction-device-id">{device.deviceType.slice(0, 1)}</div>
                <div className="transaction-device-copy">
                  <strong>{device.deviceName}</strong>
                  <span>{device.deviceType} <i>/</i> {device.specs?.brand || device.manufacturer || 'Brand not provided'} {device.model}</span>
                  <span>{device.organization} <i>/</i> {device.internalSerial}</span>
                </div>
                <span className={`device-status ${device.status === 'Available' ? 'device-status-available' : device.status === 'Allocated' ? 'device-status-allocated' : device.status === 'Retired' ? 'device-status-retired' : 'device-status-maintenance'}`}>
                  <i />{device.status}
                </span>
              </div>
            ) : internalSerial.trim() ? (
              <div className="transaction-lookup-message">No device found with this internal ID.</div>
            ) : null}

            {mode === 'assign' && device && !canAssignDevice && (
              <div className="transaction-warning" role="status">
                <AlertCircle size={15} />
                {activeAllocation
                  ? 'This device already has an active assignment and cannot be assigned again.'
                  : 'Only devices marked Available can be assigned.'}
              </div>
            )}

            {mode === 'return' && device && !activeAllocation && (
              <div className="transaction-lookup-message">This device has no active allocation to return.</div>
            )}
          </div>

          {mode === 'assign' && canAssignDevice && (
            <div className="transaction-section">
              <h3>Employee and assignment</h3>
              <div className="form-grid">
                <label className="form-field form-span-two">
                  <span>Employee name <b>*</b></span>
                  <input onChange={(event) => setEmployeeName(event.target.value)} placeholder="Enter employee name" required value={employeeName} />
                </label>
                <label className="form-field">
                  <span>Employee ID</span>
                  <input onChange={(event) => setEmployeeId(event.target.value)} placeholder="Optional" value={employeeId} />
                </label>
                <label className="form-field">
                  <span>Department</span>
                  <input onChange={(event) => setDepartment(event.target.value)} placeholder="Optional" value={department} />
                </label>
                <label className="form-field">
                  <span>Designation</span>
                  <input onChange={(event) => setDesignation(event.target.value)} placeholder="Optional" value={designation} />
                </label>
                <label className="form-field">
                  <span>Assignment date <b>*</b></span>
                  <input onChange={(event) => setAssignmentDate(event.target.value)} required type="date" value={assignmentDate} />
                </label>
                <label className="form-field">
                  <span>Expected return date</span>
                  <input min={assignmentDate} onChange={(event) => setExpectedReturnDate(event.target.value)} type="date" value={expectedReturnDate} />
                </label>
                <label className="form-field form-span-two">
                  <span>Assignment remarks</span>
                  <textarea onChange={(event) => setRemarks(event.target.value)} placeholder="Optional" rows="2" value={remarks} />
                </label>
              </div>
            </div>
          )}

          {mode === 'assign' && !device && !internalSerial.trim() && (
            <div className="transaction-guidance">
              <span><CheckCircle2 size={16} /></span>
              <div>
                <strong>Start with the device ID</strong>
                <p>Only a registered device marked Available can be assigned. Its details will appear here automatically.</p>
              </div>
            </div>
          )}

          {mode === 'return' && activeAllocation && (
            <>
              <div className="transaction-section">
                <h3>Current assignment</h3>
                <div className="current-assignment-summary">
                  <div><span>Assigned to</span><strong>{activeAllocation.employeeName}</strong></div>
                  <div><span>Assignment date</span><strong>{formatDate(activeAllocation.assignmentDate)}</strong></div>
                  <div><span>Assigned for</span><strong>{daysBetween(activeAllocation.assignmentDate)} days</strong></div>
                  {activeAllocation.department && <div><span>Department</span><strong>{activeAllocation.department}</strong></div>}
                </div>
              </div>
              <div className="transaction-section">
                <h3>Return details</h3>
                <div className="form-grid">
                  <label className="form-field">
                    <span>Actual return date <b>*</b></span>
                    <input min={activeAllocation.assignmentDate} onChange={(event) => setReturnDate(event.target.value)} required type="date" value={returnDate} />
                  </label>
                  <label className="form-field">
                    <span>Return condition <b>*</b></span>
                    <select onChange={(event) => setReturnCondition(event.target.value)} required value={returnCondition}>
                      <option>Good</option>
                      <option>Minor Damage</option>
                      <option>Damaged</option>
                    </select>
                  </label>
                  <label className="form-field form-span-two">
                    <span>Return remarks</span>
                    <textarea onChange={(event) => setReturnRemarks(event.target.value)} placeholder="Optional notes about condition or accessories" rows="2" value={returnRemarks} />
                  </label>
                </div>
              </div>
            </>
          )}

          {mode === 'return' && !device && !internalSerial.trim() && (
            <div className="transaction-guidance transaction-guidance-return">
              <span><ArrowDownToLine size={16} /></span>
              <div>
                <strong>Look up an active assignment</strong>
                <p>Enter the registered device ID to load its current employee and assignment date.</p>
              </div>
            </div>
          )}

          {error && <div className="form-error" role="alert"><AlertCircle size={16} />{error}</div>}
          <footer className="drawer-footer">
            <button className="button-secondary" onClick={onClose} type="button">Cancel</button>
            <button className="button-primary" disabled={!canSubmit || saving} type="submit">
              {saving ? 'Saving...' : mode === 'assign' ? 'Confirm assignment' : 'Confirm return'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default AssetTransactionForm
