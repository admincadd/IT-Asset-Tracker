import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardLayout from './components/layout/DashboardLayout.jsx'
import AssetAllocation from './pages/AssetAllocation.jsx'
import Dashboard from './pages/Dashboard.jsx'
import DeviceRegister from './pages/DeviceRegister.jsx'
import MaintenanceRecords from './pages/MaintenanceRecords.jsx'

function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="devices" element={<DeviceRegister />} />
        <Route path="allocations" element={<AssetAllocation />} />
        <Route path="maintenance" element={<MaintenanceRecords />} />
        <Route path="assets" element={<Navigate to="/devices" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
