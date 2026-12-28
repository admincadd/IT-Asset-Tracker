import { Users } from 'lucide-react'

function Employees() {
  return (
    <section className="page-section">
      <div className="page-intro">
        <div>
          <span className="eyebrow">PEOPLE</span>
          <h2>Employees</h2>
          <p>Employee directory for asset assignment workflows.</p>
        </div>
        <span className="status-pill status-neutral">No verified records</span>
      </div>
      <div className="table-card card">
        <div className="table-heading">
          <div><h3>Employee directory</h3><span>No employee data has been supplied.</span></div>
          <Users size={19} />
        </div>
        <div className="empty-state register-empty">
          <div className="empty-state-icon"><Users size={20} /></div>
          <strong>No employee records connected</strong>
          <span>Employee names and allocation details will only appear from verified records.</span>
        </div>
      </div>
    </section>
  )
}

export default Employees
