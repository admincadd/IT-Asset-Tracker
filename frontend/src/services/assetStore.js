const STORAGE_KEY = 'sicces-asset-operations-v1'
const LEGACY_STORAGE_KEY = 'sicces-asset-hub-data-v1'

function isRecordList(value) {
  return Array.isArray(value) && value.every(
    (record) => record && typeof record === 'object' && typeof record.id === 'string',
  )
}

function readOperations(value) {
  const data = JSON.parse(value)
  if (
    !data ||
    !isRecordList(data.allocations) ||
    !isRecordList(data.maintenanceRecords)
  ) {
    throw new Error('Stored allocation and maintenance history is not valid.')
  }
  return {
    allocations: data.allocations,
    maintenanceRecords: data.maintenanceRecords,
  }
}

export function loadAssetOperations() {
  const storedValue = window.localStorage.getItem(STORAGE_KEY)
  if (storedValue) return readOperations(storedValue)

  const legacyValue = window.localStorage.getItem(LEGACY_STORAGE_KEY)
  if (legacyValue) return readOperations(legacyValue)

  return { allocations: [], maintenanceRecords: [] }
}

export function saveAssetOperations({ allocations, maintenanceRecords }) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ allocations, maintenanceRecords }),
  )
}
