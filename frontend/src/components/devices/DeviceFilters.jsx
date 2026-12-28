import { Search, X } from 'lucide-react'

const deviceTypes = ['Desktop', 'Laptop', 'Smartphone', 'SIM', 'Printer', 'Landline']
const organizations = ['CADD Mantra', 'DigiFootprints', 'Design Gateway']
const statuses = ['Available', 'Allocated', 'Under Maintenance', 'Retired']

function DeviceFilters({ filters, onChange, brands, onClear, resultCount }) {
  return (
    <section className="device-filters card" aria-label="Search and filter devices">
      <label className="device-search">
        <Search size={17} aria-hidden="true" />
        <input
          aria-label="Search devices"
          onChange={(event) => onChange('query', event.target.value)}
          placeholder="Search name, device ID, serial, brand, model, IMEI..."
          type="search"
          value={filters.query}
        />
        {filters.query && (
          <button
            aria-label="Clear search"
            className="search-clear"
            onClick={() => onChange('query', '')}
            type="button"
          >
            <X size={15} />
          </button>
        )}
      </label>
      <div className="filter-controls">
        <label className="filter-field">
          <span>Device type</span>
          <select
            onChange={(event) => onChange('deviceType', event.target.value)}
            value={filters.deviceType}
          >
            <option value="">All types</option>
            {deviceTypes.map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span>Organization</span>
          <select
            onChange={(event) => onChange('organization', event.target.value)}
            value={filters.organization}
          >
            <option value="">All organizations</option>
            {organizations.map((organization) => (
              <option key={organization}>{organization}</option>
            ))}
          </select>
        </label>
        <label className="filter-field">
          <span>Status</span>
          <select
            onChange={(event) => onChange('status', event.target.value)}
            value={filters.status}
          >
            <option value="">All statuses</option>
            {statuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span>Manufacturer / brand</span>
          <select
            onChange={(event) => onChange('brand', event.target.value)}
            value={filters.brand}
          >
            <option value="">All manufacturers</option>
            {brands.map((brand) => <option key={brand}>{brand}</option>)}
          </select>
        </label>
        <button className="clear-filters" onClick={onClear} type="button">
          <X size={14} />
          Clear filters
        </button>
      </div>
      <div className="filter-result-count">
        Showing <strong>{resultCount}</strong> {resultCount === 1 ? 'device' : 'devices'}
      </div>
    </section>
  )
}

export default DeviceFilters
