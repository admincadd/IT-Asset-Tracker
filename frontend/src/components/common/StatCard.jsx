function StatCard({ label, value, note, icon: Icon, tone, pending = false }) {
  return (
    <article className="stat-card card">
      <div className={`stat-icon stat-icon-${tone}`}>
        <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
      </div>
      <span className="stat-label">{label}</span>
      <strong className={`stat-value${pending ? ' stat-value-pending' : ''}`}>
        {value}
      </strong>
      <span className="stat-note">{note}</span>
    </article>
  )
}

export default StatCard
