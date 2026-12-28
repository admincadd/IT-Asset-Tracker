import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react'
import { daysBetween, formatDate } from '../../utils/assetDates.js'

const organizations = ['CADD Mantra', 'DigiFootprints', 'Design Gateway']
const deviceTypes = ['Desktop', 'Laptop', 'Smartphone', 'SIM', 'Printer', 'Landline']

const emptyFilters = {
  query: '',
  status: '',
  deviceType: '',
  organization: '',
  employee: '',
  fromDate: '',
  toDate: '',
}

function AllocationHistory({ allocations }) {
  const [filters, setFilters] = useState(emptyFilters)
  const sortedRecords = useMemo(
    () => [...allocations].sort((a, b) => b.assignmentDate.localeCompare(a.assignmentDate)),
    [allocations],
  )
  const visibleRecords = useMemo(() => {
    const query = filters.query.trim().toLocaleLowerCase()
    const employee = filters.employee.trim().toLocaleLowerCase()
    return sortedRecords.filter((record) => {
      if (filters.status && record.status !== filters.status) return false
      if (filters.deviceType && record.deviceType !== filters.deviceType) return false
      if (filters.organization && record.organization !== filters.organization) return false
      if (employee && !record.employeeName.toLocaleLowerCase().includes(employee)) return false
      if (filters.fromDate && record.assignmentDate < filters.fromDate) return false
      if (filters.toDate && record.assignmentDate > filters.toDate) return false
      if (!query) return true
      return [
        record.internalSerial,
        record.deviceName,
        record.employeeName,
      ].some((value) => value.toLocaleLowerCase().includes(query))
    })
  }, [filters, sortedRecords])

  function updateFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }))
  }

  return (
    <section className="allocation-history">
      <div className="section-heading allocation-history-heading">
        <div>
          <span className="eyebrow">LIFECYCLE LOG</span>
          <h2>Allocation history</h2>
          <p>Current assignments and completed returns, preserved as individual records.</p>
        </div>
        <span className="history-count">{allocations.length} total records</span>
      </div>

      <div className="history-filter-panel card">
        <label className="history-search">
          <Search size={16} />
          <input
            aria-label="Search allocation history"
            onChange={(event) => updateFilter('query', event.target.value)}
            placeholder="Search device ID, device name or employee"
            value={filters.query}
          />
        </label>
        <div className="history-filter-grid">
          <label><span>Transaction</span><select onChange={(event) => updateFilter('status', event.target.value)} value={filters.status}><option value="">All transactions</option><option value="Assigned">Currently assigned</option><option value="Returned">Returned</option></select></label>
          <label><span>Device type</span><select onChange={(event) => updateFilter('deviceType', event.target.value)} value={filters.deviceType}><option value="">All types</option>{deviceTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
          <label><span>Organization</span><select onChange={(event) => updateFilter('organization', event.target.value)} value={filters.organization}><option value="">All organizations</option>{organizations.map((org) => <option key={org}>{org}</option>)}</select></label>
          <label><span>Employee name</span><input onChange={(event) => updateFilter('employee', event.target.value)} placeholder="Filter employee" value={filters.employee} /></label>
          <label><span>Assigned from</span><input onChange={(event) => updateFilter('fromDate', event.target.value)} type="date" value={filters.fromDate} /></label>
          <label><span>Assigned to</span><input onChange={(event) => updateFilter('toDate', event.target.value)} type="date" value={filters.toDate} /></label>
        </div>
        <div className="history-filter-footer">
          <span>Showing <strong>{visibleRecords.length}</strong> of {allocations.length} records</span>
          <button onClick={() => setFilters(emptyFilters)} type="button">Clear filters</button>
        </div>
      </div>

      {visibleRecords.length ? (
        <div className="allocation-card-grid">
          {visibleRecords.map((record) => {
            const duration = daysBetween(
              record.assignmentDate,
              record.returnDate || undefined,
            )
            const isAssigned = record.status === 'Assigned'
            return (
              <article className="allocation-card card" key={record.id}>
                <div className="allocation-card-top">
                  <div className="allocation-card-symbol">{isAssigned ? <ArrowUpRight size={17} /> : <ArrowDownLeft size={17} />}</div>
                  <span className={`allocation-state ${isAssigned ? 'allocation-state-active' : 'allocation-state-returned'}`}>
                    <i />{isAssigned ? 'Currently assigned' : 'Returned'}
                  </span>
                </div>
                <div className="allocation-card-title">
                  <span>{record.deviceType} <i>/</i> {record.organization}</span>
                  <h3>{record.deviceName}</h3>
                  <strong>{record.internalSerial}</strong>
                </div>
                <div className="allocation-employee">
                  <div className="employee-initial">{record.employeeName.trim().charAt(0).toUpperCase()}</div>
                  <div><span>ASSIGNED TO</span><strong>{record.employeeName}</strong></div>
                  {record.employeeId && <small>{record.employeeId}</small>}
                </div>
                <div className="allocation-card-dates">
                  <div><span>Assigned date</span><strong>{formatDate(record.assignmentDate)}</strong></div>
                  {record.expectedReturnDate && isAssigned && <div><span>Expected return</span><strong>{formatDate(record.expectedReturnDate)}</strong></div>}
                  {!isAssigned && <div><span>Returned date</span><strong>{formatDate(record.returnDate)}</strong></div>}
                </div>
                <div className="allocation-duration">
                  <span>{isAssigned ? 'CURRENT DURATION' : 'TOTAL ASSIGNMENT'}</span>
                  <strong>{duration} <small>{duration === 1 ? 'day' : 'days'}</small></strong>
                </div>
                {!isAssigned && (
                  <div className="allocation-return-meta">
                    <span className={`return-condition return-condition-${record.returnCondition.toLowerCase().replaceAll(' ', '-')}`}>
                      {record.returnCondition}
                    </span>
                    {record.returnRemarks && <p>{record.returnRemarks}</p>}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <div className="history-empty card">
          <ArrowUpRight size={21} />
          <strong>{allocations.length ? 'No history matches these filters' : 'No allocation history yet'}</strong>
          <span>Completed and active transactions will be kept here.</span>
        </div>
      )}
    </section>
  )
}

export default AllocationHistory
