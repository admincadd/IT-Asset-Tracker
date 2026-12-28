import {
  ArrowLeftRight,
  Boxes,
  LayoutDashboard,
  MonitorCog,
  PanelsTopLeft,
  Wrench,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import useDevices from '../devices/useDevices.js'

const navigation = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Device Register', path: '/devices', icon: Boxes },
  { label: 'Asset Allocation & Returns', path: '/allocations', icon: ArrowLeftRight },
  { label: 'Maintenance Records', path: '/maintenance', icon: Wrench },
]

function Sidebar({ isOpen, onClose }) {
  const { loading, error } = useDevices()
  const serviceState = loading ? 'connecting' : error ? 'offline' : 'connected'
  const serviceLabel = loading ? 'Connecting to API' : error ? 'API unavailable' : 'MongoDB connected'

  return (
    <>
      {isOpen && (
        <button
          aria-label="Close navigation"
          className="sidebar-backdrop"
          onClick={onClose}
          type="button"
        />
      )}
      <aside className={`sidebar${isOpen ? ' sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><MonitorCog size={20} strokeWidth={1.8} /></div>
          <div className="brand-copy">
            <strong>SICCES</strong>
            <span>ASSET HUB</span>
          </div>
          <button
            aria-label="Close navigation"
            className="icon-button sidebar-close"
            onClick={onClose}
            type="button"
          >
            <X size={19} />
          </button>
        </div>

        <div className="rail-divider" />
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={onClose}
              title={label}
              aria-label={label}
              className={({ isActive }) =>
                `nav-link${isActive ? ' nav-link-active' : ''}`
              }
            >
              <span className="nav-icon"><Icon size={19} strokeWidth={1.8} /></span>
              <span className="nav-label">{label}</span>
              <span className="nav-active-mark" />
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-spacer" />
        <div className="sidebar-footer">
          <div className="sidebar-footer-icon"><PanelsTopLeft size={17} /></div>
          <div className="sidebar-footer-copy">
            <strong>Workspace</strong>
            <span>{serviceLabel}</span>
          </div>
          <i className={`workspace-live-dot workspace-live-dot-${serviceState}`} />
        </div>
      </aside>
    </>
  )
}

export default Sidebar
