import { useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Clock3, Plus, Wrench } from 'lucide-react'
import useDevices from '../components/devices/useDevices.js'
import MaintenanceCard from '../components/maintenance/MaintenanceCard.jsx'
import MaintenanceRecordForm from '../components/maintenance/MaintenanceRecordForm.jsx'
import '../components/maintenance/maintenance.css'

function MaintenanceRecords() {
  const {
    devices,
    maintenanceRecords,
    error,
    addMaintenanceRecord,
    updateMaintenanceRecord,
  } = useDevices()
  const [recordInEdit, setRecordInEdit] = useState(null)
  const [filter, setFilter] = useState('Open')
  const [notice, setNotice] = useState('')

  const openCount = maintenanceRecords.filter((record) => record.status !== 'Resolved').length
  const resolvedCount = maintenanceRecords.filter((record) => record.status === 'Resolved').length
  const [isFormOpen, setIsFormOpen] = useState(false)
  const filteredRecords = useMemo(() => {
    const records = filter === 'All'
      ? maintenanceRecords
      : filter === 'Open'
        ? maintenanceRecords.filter((record) => record.status !== 'Resolved')
        : maintenanceRecords.filter((record) => record.status === filter)
    return [...records].sort((a, b) => b.reportedDate.localeCompare(a.reportedDate))
  }, [filter, maintenanceRecords])

  async function saveRecord(input) {
    if (recordInEdit) {
      await updateMaintenanceRecord(recordInEdit.id, input)
      setNotice('Maintenance record updated.')
    } else {
      await addMaintenanceRecord(input)
      setNotice('Maintenance record created and device status updated.')
    }
    setRecordInEdit(null)
    setIsFormOpen(false)
  }

  return (
    <div className="maintenance-page">
      <section className="module-hero maintenance-hero">
        <div className="module-hero-copy">
          <span className="eyebrow">DEVICE CARE <i /> SERVICE & REPAIR LOG</span>
          <h2>Maintenance Records</h2>
          <p>Track reported issues, repairs, costs, and resolution for registered devices.</p>
        </div>
        <button className="button-primary module-primary-action" onClick={() => { setNotice(''); setRecordInEdit(null); setIsFormOpen(true) }} type="button">
          <Plus size={17} />
          Log Maintenance
        </button>
      </section>

      {error && <div className="register-error" role="alert">{error}</div>}
      {notice && <div className="transaction-success" role="status"><CheckCircle2 size={16} />{notice}</div>}

      <section className="maintenance-overview">
        <article className="maintenance-metric card">
          <div className="maintenance-metric-icon maintenance-tone-open"><AlertCircle size={18} /></div>
          <div><span>Open records</span><strong>{openCount}</strong><small>reported or in progress</small></div>
        </article>
        <article className="maintenance-metric card">
          <div className="maintenance-metric-icon maintenance-tone-resolved"><CheckCircle2 size={18} /></div>
          <div><span>Resolved records</span><strong>{resolvedCount}</strong><small>service history retained</small></div>
        </article>
        <article className="maintenance-metric card">
          <div className="maintenance-metric-icon maintenance-tone-device"><Wrench size={18} /></div>
          <div><span>Devices under maintenance</span><strong>{devices.filter((device) => device.status === 'Under Maintenance').length}</strong><small>not available for assignment</small></div>
        </article>
      </section>

      <div className="maintenance-list-heading">
        <div><h3>Service records</h3><span>{filteredRecords.length} {filteredRecords.length === 1 ? 'record' : 'records'}</span></div>
        <label className="maintenance-filter">
          <Clock3 size={15} />
          <select aria-label="Filter maintenance records" onChange={(event) => setFilter(event.target.value)} value={filter}>
            <option value="Open">Open records</option>
            <option value="Reported">Reported</option>
            <option value="In Progress">In progress</option>
            <option value="Resolved">Resolved</option>
            <option value="All">All records</option>
          </select>
        </label>
      </div>

      {filteredRecords.length ? (
        <div className="maintenance-record-grid">
          {filteredRecords.map((record) => (
            <MaintenanceCard
              key={record.id}
              onEdit={(selectedRecord) => {
                setRecordInEdit(selectedRecord)
                setIsFormOpen(true)
              }}
              record={record}
            />
          ))}
        </div>
      ) : (
        <div className="maintenance-empty card">
          <div className="maintenance-empty-icon"><Wrench size={20} /></div>
          <strong>{maintenanceRecords.length ? 'No records in this view' : 'No maintenance records yet'}</strong>
          <span>Logged service and return-inspection records will appear here.</span>
        </div>
      )}

      {isFormOpen && (
        <MaintenanceRecordForm
          devices={devices}
          key={recordInEdit?.id || 'new-maintenance'}
          onClose={() => {
            setRecordInEdit(null)
            setIsFormOpen(false)
          }}
          onSave={saveRecord}
          record={recordInEdit}
        />
      )}
    </div>
  )
}

export default MaintenanceRecords
