import { CalendarDays, CircleDollarSign, Edit3, Wrench } from 'lucide-react'
import { formatDate } from '../../utils/assetDates.js'

const statusClassNames = {
  Reported: 'maintenance-status-reported',
  'In Progress': 'maintenance-status-progress',
  Resolved: 'maintenance-status-resolved',
}

function MaintenanceCard({ record, onEdit }) {
  return (
    <article className="maintenance-record-card card">
      <div className="maintenance-record-card-top">
        <div className="maintenance-record-symbol"><Wrench size={17} /></div>
        <span className={`maintenance-record-status ${statusClassNames[record.status] || ''}`}>
          <i />{record.status}
        </span>
      </div>
      <div className="maintenance-record-device">
        <span>{record.deviceType} / {record.organization}</span>
        <h3>{record.deviceName}</h3>
        <strong>{record.internalSerial}</strong>
      </div>
      <p className="maintenance-problem">{record.problemDescription}</p>
      <div className="maintenance-record-meta">
        <span><CalendarDays size={14} /> Reported {formatDate(record.reportedDate)}</span>
        {record.resolutionDate && <span><CalendarDays size={14} /> Resolved {formatDate(record.resolutionDate)}</span>}
        {record.repairCost !== '' && record.repairCost != null && <span><CircleDollarSign size={14} /> {record.repairCost}</span>}
      </div>
      <div className="maintenance-record-footer">
        <div>
          <span>VENDOR / TECHNICIAN</span>
          <strong>{record.vendorTechnician || 'Not provided'}</strong>
        </div>
        <button aria-label={`Edit maintenance record for ${record.deviceName}`} className="maintenance-edit-button" onClick={() => onEdit(record)} type="button">
          <Edit3 size={14} /> Update
        </button>
      </div>
      {record.remarks && <p className="maintenance-record-remarks">{record.remarks}</p>}
    </article>
  )
}

export default MaintenanceCard
