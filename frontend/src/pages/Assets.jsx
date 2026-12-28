import { ClipboardList, Search } from 'lucide-react'

function Assets() {
  return (
    <section className="page-section">
      <div className="page-intro">
        <div>
          <span className="eyebrow">INVENTORY</span>
          <h2>Asset register</h2>
          <p>Browse and maintain verified organization assets.</p>
        </div>
        <span className="status-pill status-neutral">No verified records</span>
      </div>
      <div className="register-toolbar card">
        <div className="register-search"><Search size={16} /><span>Search assets</span></div>
        <span className="filter-placeholder">All categories</span>
      </div>
      <div className="table-card card">
        <div className="table-heading">
          <div><h3>All assets</h3><span>Inventory records will appear here.</span></div>
          <ClipboardList size={19} />
        </div>
        <div className="empty-state register-empty">
          <div className="empty-state-icon"><ClipboardList size={20} /></div>
          <strong>No asset records connected</strong>
          <span>Provisional dashboard counts are not individual asset records.</span>
        </div>
      </div>
    </section>
  )
}

export default Assets
