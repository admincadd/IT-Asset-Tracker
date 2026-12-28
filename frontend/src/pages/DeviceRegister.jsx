import { useMemo, useState } from 'react'
import { CheckCircle2, Plus, ShieldCheck } from 'lucide-react'
import useDevices from '../components/devices/useDevices.js'
import DeviceDetailsDrawer from '../components/devices/DeviceDetailsDrawer.jsx'
import DeviceFilters from '../components/devices/DeviceFilters.jsx'
import DeviceForm from '../components/devices/DeviceForm.jsx'
import DeviceStats from '../components/devices/DeviceStats.jsx'
import DeviceCards from '../components/devices/DeviceCards.jsx'
import '../components/devices/devices.css'

const emptyFilters = {
  query: '',
  deviceType: '',
  organization: '',
  status: '',
  brand: '',
}

function DeviceRegister() {
  const { devices, allocations, loading, error, addDevice, updateDevice } = useDevices()
  const [filters, setFilters] = useState(emptyFilters)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingDevice, setEditingDevice] = useState(null)
  const [viewingDevice, setViewingDevice] = useState(null)
  const [notice, setNotice] = useState('')

  const brands = useMemo(
    () =>
      [...new Set(
        devices
          .flatMap((device) => [device.manufacturer, device.specs?.brand])
          .filter(Boolean),
      )].sort((a, b) => a.localeCompare(b)),
    [devices],
  )

  const filteredDevices = useMemo(() => {
    const query = filters.query.trim().toLocaleLowerCase()
    return devices.filter((device) => {
      if (filters.deviceType && device.deviceType !== filters.deviceType) return false
      if (filters.organization && device.organization !== filters.organization) return false
      if (filters.status && device.status !== filters.status) return false
      if (
        filters.brand &&
        device.manufacturer !== filters.brand &&
        device.specs?.brand !== filters.brand
      ) return false
      if (!query) return true

      const searchableValues = [
        device.deviceName,
        device.internalSerial,
        device.physicalSerial,
        device.manufacturer,
        device.model,
        ...Object.values(device.specs || {}),
      ]
      return searchableValues.some((value) =>
        String(value || '').toLocaleLowerCase().includes(query),
      )
    })
  }, [devices, filters])

  function changeFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }))
  }

  function openCreateForm() {
    setNotice('')
    setEditingDevice(null)
    setIsFormOpen(true)
  }

  function openEditForm(device) {
    setViewingDevice(null)
    setEditingDevice(device)
    setIsFormOpen(true)
  }

  async function saveDevice(input) {
    if (editingDevice) {
      await updateDevice(editingDevice.id, input)
    } else {
      await addDevice(input)
    }
    setIsFormOpen(false)
    setEditingDevice(null)
    setNotice(editingDevice ? 'Device changes saved to MongoDB.' : 'Device added to MongoDB.')
  }

  return (
    <div className="device-register-page">
      <section className="device-page-heading">
        <div>
          <div className="eyebrow">MASTER INVENTORY <span className="eyebrow-dot" /> DEVICE CATALOG</div>
          <h2>Device Register</h2>
          <p>Your central device source across all three organizations.</p>
        </div>
        <button className="button-primary add-device-button" disabled={loading || Boolean(error)} onClick={openCreateForm} type="button">
          <Plus size={17} />
          Add New Device
        </button>
      </section>

      <div className="register-data-note">
        <ShieldCheck size={16} />
        <span>Central inventory is stored in MongoDB and remains available after refresh.</span>
      </div>

      {loading && <div className="device-loading card" role="status">Loading devices from MongoDB...</div>}
      {error && <div className="register-error" role="alert">{error}</div>}
      {notice && <div className="register-success" role="status"><CheckCircle2 size={16} />{notice}</div>}

      <DeviceStats devices={devices} />

      <DeviceFilters
        brands={brands}
        filters={filters}
        onChange={changeFilter}
        onClear={() => setFilters(emptyFilters)}
        resultCount={filteredDevices.length}
      />

      {!loading && (
        <DeviceCards
          devices={filteredDevices}
          onEdit={openEditForm}
          onView={setViewingDevice}
        />
      )}

      {isFormOpen && (
        <DeviceForm
          device={editingDevice}
          key={editingDevice?.id || 'new-device'}
          onClose={() => {
            setIsFormOpen(false)
            setEditingDevice(null)
          }}
          onSave={saveDevice}
        />
      )}
      {viewingDevice && (
        <DeviceDetailsDrawer
          device={devices.find((device) => device.id === viewingDevice.id) || viewingDevice}
          activeAllocation={allocations.find(
            (record) =>
              record.deviceId === viewingDevice.id && record.status === 'Assigned',
          )}
          onClose={() => setViewingDevice(null)}
          onEdit={openEditForm}
        />
      )}
    </div>
  )
}

export default DeviceRegister
