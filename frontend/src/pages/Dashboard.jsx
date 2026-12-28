import { useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  Boxes,
  CheckCircle2,
  Clock3,
  Computer,
  Laptop,
  Printer,
  Smartphone,
  Wrench,
  Wifi,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import StatCard from '../components/common/StatCard.jsx'
import useDevices from '../components/devices/useDevices.js'
import { daysBetween, formatDate } from '../utils/assetDates.js'
import '../components/dashboard/dashboard.css'

const organizations = ['CADD Mantra', 'DigiFootprints', 'Design Gateway']
const categories = [
  { name: 'Desktop', label: 'Desktop', icon: Computer, color: '#5877d8', tone: 'blue' },
  { name: 'Laptop', label: 'Laptop', icon: Laptop, color: '#9676dc', tone: 'violet' },
  { name: 'Smartphone', label: 'Smartphone', icon: Smartphone, color: '#27a88b', tone: 'green' },
  { name: 'SIM', label: 'SIM', icon: Wifi, color: '#dca23e', tone: 'amber' },
  { name: 'Printer', label: 'Printer', icon: Printer, color: '#4d9bb2', tone: 'cyan' },
  { name: 'Landline', label: 'Landline', icon: Building2, color: '#78879a', tone: 'slate' },
]

function Dashboard() {
  const [organization, setOrganization] = useState('')
  const { devices, allocations, maintenanceRecords, error } = useDevices()

  const scopedDevices = useMemo(
    () => organization
      ? devices.filter((device) => device.organization === organization)
      : devices,
    [devices, organization],
  )
  const scopedAllocations = allocations.filter(
    (record) => !organization || record.organization === organization,
  )
  const activeAllocations = scopedAllocations.filter((record) => record.status === 'Assigned')
  const returnedAllocations = scopedAllocations.filter((record) => record.status === 'Returned')
  const scopedMaintenance = maintenanceRecords.filter(
    (record) => !organization || record.organization === organization,
  )

  const categoryData = categories.map((category) => ({
    ...category,
    value: scopedDevices.filter((device) => device.deviceType === category.name).length,
  }))
  const chartData = categoryData.filter((category) => category.value > 0)
  const availableCount = scopedDevices.filter((device) => device.status === 'Available').length
  const allocatedCount = scopedDevices.filter((device) => device.status === 'Allocated').length
  const maintenanceCount = scopedDevices.filter((device) => device.status === 'Under Maintenance').length
  const allocationData = [
    { name: 'Available', count: availableCount, fill: '#35a781' },
    { name: 'Allocated', count: allocatedCount, fill: '#5877d8' },
    { name: 'Under maintenance', count: maintenanceCount, fill: '#dca23e' },
  ]

  const activity = scopedAllocations
    .flatMap((record) => [
      {
        id: `${record.id}-assigned`,
        type: 'assigned',
        date: record.assignmentDate,
        record,
      },
      ...(record.returnDate
        ? [{ id: `${record.id}-returned`, type: 'returned', date: record.returnDate, record }]
        : []),
    ])
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  const longPending = activeAllocations
    .map((record) => ({ ...record, currentDays: daysBetween(record.assignmentDate) }))
    .filter((record) => record.currentDays >= 30)
    .sort((a, b) => b.currentDays - a.currentDays)
    .slice(0, 5)

  const currentMaintenanceDevices = scopedDevices.filter(
    (device) => device.status === 'Under Maintenance',
  )

  const stats = [
    { label: 'Registered devices', value: scopedDevices.length, note: 'Master inventory', icon: Boxes, tone: 'blue' },
    { label: 'Available', value: availableCount, note: 'Ready to assign', icon: CheckCircle2, tone: 'green' },
    { label: 'Allocated', value: allocatedCount, note: 'Currently assigned', icon: ArrowUpRight, tone: 'violet' },
    { label: 'Under maintenance', value: maintenanceCount, note: 'Not assignable', icon: Wrench, tone: 'amber' },
    { label: 'Returned devices', value: returnedAllocations.length, note: 'Historical transactions', icon: ArrowDownLeft, tone: 'cyan' },
  ]

  return (
    <div className="dashboard-page premium-dashboard">
      <section className="dashboard-welcome">
        <div>
          <span className="eyebrow">CONTROL ROOM <i /> INVENTORY & LIFECYCLE</span>
          <h2>Asset operations overview</h2>
          <p>Live totals from the device register, allocation history, and maintenance records.</p>
        </div>
        <label className="dashboard-org-filter">
          <span>ORGANIZATION VIEW</span>
          <div>
            <Building2 size={16} />
            <select
              aria-label="Filter dashboard by organization"
              id="organization-filter"
              onChange={(event) => setOrganization(event.target.value)}
              value={organization}
            >
              <option value="">All Organizations</option>
              {organizations.map((name) => <option key={name}>{name}</option>)}
            </select>
          </div>
        </label>
      </section>

      <div className="dashboard-live-strip">
        <span><i /> LIVE REGISTER VIEW</span>
        <span>{organization || 'All Organizations'}</span>
        <span>Data stored in this browser</span>
      </div>

      {error && <div className="register-error" role="alert">{error}</div>}

      <section className="dashboard-primary-stats" aria-label="Inventory and lifecycle totals">
        {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
      </section>

      <section className="dashboard-category-section">
        <div className="dashboard-section-title">
          <div><span className="eyebrow">INVENTORY MIX</span><h3>Devices by category</h3></div>
          <span>Counts follow the selected organization.</span>
        </div>
        <div className="dashboard-category-grid">
          {categoryData.map(({ name, label, icon: Icon, tone, value }) => (
            <article className="dashboard-category-card card" key={name}>
              <div className={`stat-icon stat-icon-${tone}`}><Icon size={18} /></div>
              <span>{label}</span>
              <strong>{value}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-visual-grid">
        <article className="dashboard-panel card">
          <div className="dashboard-panel-heading">
            <div><span className="eyebrow">DEVICE REGISTER</span><h3>Asset distribution</h3></div>
            <span className="dashboard-panel-period">BY CATEGORY</span>
          </div>
          {chartData.length ? (
            <div className="dashboard-donut-layout">
              <div className="dashboard-donut">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} dataKey="value" nameKey="label" innerRadius="69%" outerRadius="91%" paddingAngle={3} stroke="none">
                      {chartData.map((item) => <Cell fill={item.color} key={item.name} />)}
                    </Pie>
                    <Tooltip formatter={(value, name) => [value, name]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="dashboard-donut-center"><strong>{scopedDevices.length}</strong><span>devices</span></div>
              </div>
              <div className="dashboard-legend">
                {categoryData.map((item) => (
                  <div className="dashboard-legend-row" key={item.name}>
                    <span><i style={{ backgroundColor: item.color }} />{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="dashboard-chart-empty"><Boxes size={22} /><strong>No devices registered</strong><span>Add inventory to see category distribution.</span></div>
          )}
        </article>

        <article className="dashboard-panel card">
          <div className="dashboard-panel-heading">
            <div><span className="eyebrow">ALLOCATION OVERVIEW</span><h3>Availability status</h3></div>
            <span className="dashboard-panel-period">CURRENT</span>
          </div>
          {scopedDevices.length ? (
            <div className="dashboard-bar-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={allocationData} layout="vertical" margin={{ top: 8, right: 24, bottom: 0, left: 16 }}>
                  <CartesianGrid horizontal={false} stroke="#edf0f4" />
                  <XAxis allowDecimals={false} axisLine={false} tickLine={false} type="number" />
                  <YAxis axisLine={false} dataKey="name" tickLine={false} type="category" width={118} />
                  <Tooltip cursor={{ fill: '#f5f7fa' }} />
                  <Bar dataKey="count" radius={[0, 5, 5, 0]} barSize={18}>
                    {allocationData.map((item) => <Cell fill={item.fill} key={item.name} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="dashboard-chart-empty"><Boxes size={22} /><strong>No device status to chart</strong><span>Availability appears when devices are registered.</span></div>
          )}
        </article>
      </section>

      <section className="dashboard-operations-grid">
        <article className="dashboard-panel card">
          <div className="dashboard-panel-heading">
            <div><span className="eyebrow">RECENT ACTIVITY</span><h3>Allocation movement</h3></div>
            <span className="dashboard-panel-period">LATEST 5</span>
          </div>
          {activity.length ? (
            <div className="dashboard-activity-list">
              {activity.map(({ id, type, date, record }) => (
                <div className="dashboard-activity-row" key={id}>
                  <div className={`dashboard-activity-icon ${type === 'assigned' ? 'activity-assigned' : 'activity-returned'}`}>
                    {type === 'assigned' ? <ArrowUpRight size={15} /> : <ArrowDownLeft size={15} />}
                  </div>
                  <div className="dashboard-activity-copy">
                    <strong>{record.deviceName}</strong>
                    <span>{type === 'assigned' ? `Assigned to ${record.employeeName}` : `Returned by ${record.employeeName}`}</span>
                  </div>
                  <time>{formatDate(date)}</time>
                </div>
              ))}
            </div>
          ) : (
            <div className="dashboard-small-empty"><ArrowUpRight size={18} /><span>No assignments or returns have been recorded.</span></div>
          )}
        </article>

        <article className="dashboard-panel card">
          <div className="dashboard-panel-heading">
            <div><span className="eyebrow">FOLLOW-UP</span><h3>Long-pending allocations</h3></div>
            <span className="dashboard-panel-period">30+ DAYS</span>
          </div>
          {longPending.length ? (
            <div className="dashboard-pending-list">
              {longPending.map((record) => (
                <div className="dashboard-pending-row" key={record.id}>
                  <div><strong>{record.deviceName}</strong><span>{record.internalSerial} / {record.employeeName}</span></div>
                  <span className="pending-days"><Clock3 size={13} />{record.currentDays}d</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="dashboard-small-empty"><Clock3 size={18} /><span>No active allocation has crossed 30 days.</span></div>
          )}
        </article>
      </section>

      <section className="dashboard-panel card dashboard-maintenance-panel">
        <div className="dashboard-panel-heading">
          <div><span className="eyebrow">SERVICE DESK</span><h3>Maintenance overview</h3></div>
          <span className="maintenance-count-pill"><Wrench size={13} />{currentMaintenanceDevices.length} devices</span>
        </div>
        {currentMaintenanceDevices.length ? (
          <div className="dashboard-maintenance-list">
            {currentMaintenanceDevices.map((device) => {
              const record = scopedMaintenance.find(
                (item) => item.deviceId === device.id && item.status !== 'Resolved',
              )
              return (
                <div className="dashboard-maintenance-row" key={device.id}>
                  <div className="maintenance-device-icon"><Wrench size={16} /></div>
                  <div><strong>{device.deviceName}</strong><span>{device.internalSerial} / {device.organization}</span></div>
                  <p>{record?.problemDescription || 'No open maintenance record linked.'}</p>
                  <span className="maintenance-date">{record ? formatDate(record.reportedDate) : 'Record needed'}</span>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="dashboard-small-empty"><CheckCircle2 size={18} /><span>No registered devices are currently under maintenance.</span></div>
        )}
      </section>

      <footer className="dashboard-note">
        <span><AlertCircle size={14} />Dashboard totals are calculated from this browser&apos;s device and transaction records.</span>
        <span>Employee names appear only after an allocation is entered.</span>
      </footer>
    </div>
  )
}

export default Dashboard
