import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  timeout: 15000,
})

const deviceFields = [
  'deviceName',
  'deviceType',
  'organization',
  'internalSerial',
  'manufacturer',
  'model',
  'physicalSerial',
  'purchaseDate',
  'purchaseCost',
  'warrantyExpiry',
  'status',
  'remarks',
  'specs',
]

function toApiDevice(device) {
  const input = Object.fromEntries(
    deviceFields.map((field) => [field, device[field]]),
  )
  if (input.deviceType === 'SIM') input.deviceType = 'SIM Card'
  input.purchaseCost ??= ''
  input.purchaseDate ??= ''
  input.warrantyExpiry ??= ''
  input.specs ??= {}
  return input
}

function fromApiDevice(device) {
  return {
    ...device,
    id: device.id || device._id,
    deviceType: device.deviceType === 'SIM Card' ? 'SIM' : device.deviceType,
    specs: device.specs && typeof device.specs === 'object' && !Array.isArray(device.specs)
      ? device.specs
      : {},
  }
}

function getApiError(error) {
  const message = error.response?.data?.message
  if (message) return new Error(message)
  if (error.code === 'ECONNABORTED') {
    return new Error('The device service timed out. Please try again.')
  }
  return new Error('Could not reach the device service. Check that the backend is running.')
}

async function requestDevice(promise) {
  try {
    const response = await promise
    return fromApiDevice(response.data.data.device)
  } catch (error) {
    throw getApiError(error)
  }
}

async function getDevices() {
  try {
    const response = await api.get('/devices')
    return response.data.data.devices.map(fromApiDevice)
  } catch (error) {
    throw getApiError(error)
  }
}

function createDevice(device) {
  return requestDevice(api.post('/devices', toApiDevice(device)))
}

function updateDevice(id, device) {
  return requestDevice(api.put(`/devices/${encodeURIComponent(id)}`, toApiDevice(device)))
}

function retireDevice(id) {
  return requestDevice(api.patch(`/devices/${encodeURIComponent(id)}/retire`))
}

export { createDevice, getDevices, retireDevice, updateDevice }
