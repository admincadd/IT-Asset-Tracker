import { useState } from 'react'
import { ArrowLeftRight, CheckCircle2, CircleGauge, Plus } from 'lucide-react'
import useDevices from '../components/devices/useDevices.js'
import AssetTransactionForm from '../components/allocation/AssetTransactionForm.jsx'
import AllocationHistory from '../components/allocation/AllocationHistory.jsx'
import '../components/allocation/allocation.css'

function AssetAllocation() {
  const {
    devices,
    allocations,
    error,
    createAllocation,
    returnDevice,
  } = useDevices()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const assignedCount = allocations.filter((record) => record.status === 'Assigned').length
  const availableCount = devices.filter((device) => device.status === 'Available').length
  const returnedCount = allocations.filter((record) => record.status === 'Returned').length

  async function submitTransaction(mode, input) {
    if (mode === 'assign') {
      await createAllocation(input)
      setNotice('Device assigned. The device register and dashboard have been updated.')
    } else {
      const record = await returnDevice(input)
      setNotice(
        record.returnCondition === 'Good'
          ? 'Device returned and marked available.'
          : 'Device returned and moved to maintenance for inspection.',
      )
    }
    setIsFormOpen(false)
  }

  return (
    <div className="allocation-page">
      <section className="module-hero allocation-hero">
        <div className="module-hero-copy">
          <span className="eyebrow">DEVICE LIFECYCLE <i /> ASSIGNMENTS & RETURNS</span>
          <h2>Asset Allocation & Returns</h2>
          <p>Issue registered devices, record returns, and keep a complete assignment history.</p>
        </div>
        <button className="button-primary module-primary-action" onClick={() => { setNotice(''); setIsFormOpen(true) }} type="button">
          <Plus size={17} />
          New Asset Transaction
        </button>
      </section>

      {error && <div className="register-error" role="alert">{error}</div>}
      {notice && <div className="transaction-success" role="status"><CheckCircle2 size={16} />{notice}</div>}

      <section className="lifecycle-overview" aria-label="Allocation overview">
        <article className="lifecycle-metric card">
          <div className="lifecycle-metric-icon lifecycle-icon-blue"><ArrowLeftRight size={18} /></div>
          <div><span>Currently assigned</span><strong>{assignedCount}</strong><small>active allocations</small></div>
          <i className="lifecycle-accent lifecycle-accent-blue" />
        </article>
        <article className="lifecycle-metric card">
          <div className="lifecycle-metric-icon lifecycle-icon-green"><CheckCircle2 size={18} /></div>
          <div><span>Available to assign</span><strong>{availableCount}</strong><small>registered devices</small></div>
          <i className="lifecycle-accent lifecycle-accent-green" />
        </article>
        <article className="lifecycle-metric card">
          <div className="lifecycle-metric-icon lifecycle-icon-violet"><CircleGauge size={18} /></div>
          <div><span>Returned transactions</span><strong>{returnedCount}</strong><small>preserved in history</small></div>
          <i className="lifecycle-accent lifecycle-accent-violet" />
        </article>
      </section>

      <AllocationHistory allocations={allocations} />

      {isFormOpen && (
        <AssetTransactionForm
          allocations={allocations}
          devices={devices}
          onClose={() => setIsFormOpen(false)}
          onSubmit={submitTransaction}
        />
      )}
    </div>
  )
}

export default AssetAllocation
