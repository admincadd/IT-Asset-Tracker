import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import useDevices from '../devices/useDevices.js'

const pageTitles = {
  '/': 'Dashboard',
  '/devices': 'Device Register',
  '/allocations': 'Asset Allocation & Returns',
  '/maintenance': 'Maintenance Records',
}

function Topbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const { loading, error } = useDevices()
  const serviceState = loading ? 'connecting' : error ? 'offline' : 'connected'
  const serviceLabel = loading
    ? 'CONNECTING'
    : error
      ? 'API OFFLINE'
      : 'MONGODB CONNECTED'

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <button
          aria-label="Open navigation"
          className="icon-button menu-button"
          onClick={onMenuClick}
          type="button"
        >
          <Menu size={20} />
        </button>
        <div>
          <span className="topbar-context">SICCES <i /> ASSET OPERATIONS</span>
          <h1>{pageTitles[pathname] || 'Dashboard'}</h1>
        </div>
      </div>
      <div className="topbar-actions">
        <span className={`workspace-mode workspace-mode-${serviceState}`} role="status">
          <i /> {serviceLabel}
        </span>
      </div>
    </header>
  )
}

export default Topbar
