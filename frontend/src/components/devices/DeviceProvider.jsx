import { useEffect, useState } from 'react'
import {
  createDevice as createDeviceRequest,
  getDevices,
  retireDevice as retireDeviceRequest,
  updateDevice as updateDeviceRequest,
} from '../../services/api.js'
import { loadAssetOperations, saveAssetOperations } from '../../services/assetStore.js'
import { isDateValue } from '../../utils/assetDates.js'
import { DeviceContext } from './deviceContext.js'

function getInitialState() {
  try {
    return {
      devices: [],
      ...loadAssetOperations(),
      loading: true,
      error: '',
      operationError: '',
    }
  } catch (error) {
    return {
      devices: [],
      allocations: [],
      maintenanceRecords: [],
      loading: true,
      error: '',
      operationError: `Could not read saved transaction history: ${error.message}`,
    }
  }
}

function createRecordId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID()
  return `record-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function findDeviceBySerial(devices, internalSerial) {
  const serial = internalSerial.trim().toLocaleUpperCase()
  return devices.find(
    (device) => device.internalSerial.toLocaleUpperCase() === serial,
  )
}

function rebindDeviceIds(records, devices) {
  const deviceIdsBySerial = new Map(
    devices.map((device) => [device.internalSerial.toLocaleUpperCase(), device.id]),
  )
  return records.map((record) => {
    const deviceId = deviceIdsBySerial.get(record.internalSerial?.toLocaleUpperCase())
    return deviceId ? { ...record, deviceId } : record
  })
}

function hasOpenMaintenance(records, deviceId, exceptId) {
  return records.some(
    (record) =>
      record.deviceId === deviceId &&
      record.id !== exceptId &&
      record.status !== 'Resolved',
  )
}

function replaceDevice(devices, updatedDevice) {
  return devices.map((device) =>
    device.id === updatedDevice.id ? updatedDevice : device,
  )
}

function DeviceProvider({ children }) {
  const [state, setState] = useState(getInitialState)

  useEffect(() => {
    let active = true

    getDevices()
      .then((devices) => {
        if (!active) return
        setState((current) => ({
          ...current,
          devices,
          allocations: rebindDeviceIds(current.allocations, devices),
          maintenanceRecords: rebindDeviceIds(current.maintenanceRecords, devices),
          loading: false,
          error: '',
        }))
      })
      .catch((error) => {
        if (!active) return
        setState((current) => ({
          ...current,
          loading: false,
          error: error.message,
        }))
      })

    return () => {
      active = false
    }
  }, [])

  function ensureDeviceServiceReady() {
    if (state.loading) throw new Error('Devices are still loading. Please wait.')
    if (state.error) throw new Error(state.error)
  }

  function ensureOperationsAvailable() {
    if (state.operationError) throw new Error(state.operationError)
  }

  function saveOperations(allocations, maintenanceRecords) {
    saveAssetOperations({ allocations, maintenanceRecords })
    setState((current) => ({
      ...current,
      allocations,
      maintenanceRecords,
      operationError: '',
    }))
  }

  async function addDevice(input) {
    ensureDeviceServiceReady()
    const internalSerial = input.internalSerial.trim()
    if (!internalSerial) {
      throw new Error('Internal device serial number is required.')
    }
    if (
      state.devices.some(
        (device) => device.internalSerial.toLocaleUpperCase() === internalSerial.toLocaleUpperCase(),
      )
    ) {
      throw new Error('That internal device serial number is already in use.')
    }
    if (input.status === 'Allocated') {
      throw new Error('Devices must be assigned through Asset Allocation.')
    }

    const device = await createDeviceRequest({ ...input, internalSerial })
    setState((current) => ({ ...current, devices: [device, ...current.devices] }))
    return device
  }

  async function updateDevice(id, input) {
    ensureDeviceServiceReady()
    const currentDevice = state.devices.find((device) => device.id === id)
    if (!currentDevice) throw new Error('This device no longer exists in the register.')

    const internalSerial = input.internalSerial.trim()
    if (!internalSerial) {
      throw new Error('Internal device serial number is required.')
    }
    const duplicate = state.devices.some(
      (device) =>
        device.id !== id &&
        device.internalSerial.toLocaleUpperCase() === internalSerial.toLocaleUpperCase(),
    )
    if (duplicate) {
      throw new Error('That internal device serial number is already in use.')
    }

    const activeAllocation = state.allocations.find(
      (record) => record.deviceId === id && record.status === 'Assigned',
    )
    if (
      (input.status === 'Allocated' && !activeAllocation) ||
      (activeAllocation && input.status !== 'Allocated')
    ) {
      throw new Error('Change allocation status through Asset Allocation & Returns.')
    }
    if (
      input.status === 'Available' &&
      hasOpenMaintenance(state.maintenanceRecords, id)
    ) {
      throw new Error('Resolve open maintenance records before making this device available.')
    }

    const isNewlyRetired = input.status === 'Retired' && currentDevice.status !== 'Retired'
    const updateInput = isNewlyRetired
      ? { ...input, status: currentDevice.status }
      : input
    let updatedDevice = await updateDeviceRequest(id, { ...currentDevice, ...updateInput })
    if (isNewlyRetired) {
      updatedDevice = await retireDeviceRequest(id)
    }

    setState((current) => ({
      ...current,
      devices: replaceDevice(current.devices, updatedDevice),
    }))
    return updatedDevice
  }

  async function createAllocation(input) {
    ensureDeviceServiceReady()
    ensureOperationsAvailable()
    const device = findDeviceBySerial(state.devices, input.internalSerial)
    if (!device) throw new Error('No registered device matches that internal ID.')
    if (device.status !== 'Available') {
      throw new Error(`This device is ${device.status.toLowerCase()} and cannot be assigned.`)
    }
    if (
      state.allocations.some(
        (record) => record.deviceId === device.id && record.status === 'Assigned',
      )
    ) {
      throw new Error('This device already has an active allocation.')
    }
    if (!input.employeeName.trim()) throw new Error('Employee name is required.')
    if (!isDateValue(input.assignmentDate)) {
      throw new Error('Enter a valid assignment date.')
    }
    if (
      input.expectedReturnDate &&
      (!isDateValue(input.expectedReturnDate) ||
        input.expectedReturnDate < input.assignmentDate)
    ) {
      throw new Error('Expected return date cannot be before the assignment date.')
    }

    const now = new Date().toISOString()
    const allocation = {
      id: createRecordId(),
      deviceId: device.id,
      internalSerial: device.internalSerial,
      deviceName: device.deviceName,
      deviceType: device.deviceType,
      brand: device.specs?.brand || device.manufacturer || '',
      model: device.model || '',
      organization: device.organization,
      employeeName: input.employeeName.trim(),
      employeeId: input.employeeId.trim(),
      department: input.department.trim(),
      designation: input.designation.trim(),
      assignmentDate: input.assignmentDate,
      expectedReturnDate: input.expectedReturnDate,
      remarks: input.remarks.trim(),
      status: 'Assigned',
      returnDate: '',
      returnCondition: '',
      returnRemarks: '',
      createdAt: now,
      updatedAt: now,
    }

    const updatedDevice = await updateDeviceRequest(device.id, {
      ...device,
      status: 'Allocated',
    })
    saveOperations(
      [...state.allocations, allocation],
      state.maintenanceRecords,
    )
    setState((current) => ({
      ...current,
      devices: replaceDevice(current.devices, updatedDevice),
    }))
    return allocation
  }

  async function returnDevice(input) {
    ensureDeviceServiceReady()
    ensureOperationsAvailable()
    const device = findDeviceBySerial(state.devices, input.internalSerial)
    if (!device) throw new Error('No registered device matches that internal ID.')
    const activeAllocation = state.allocations.find(
      (record) => record.deviceId === device.id && record.status === 'Assigned',
    )
    if (!activeAllocation) throw new Error('This device has no active allocation to return.')
    if (!isDateValue(input.returnDate)) throw new Error('Enter a valid return date.')
    if (input.returnDate < activeAllocation.assignmentDate) {
      throw new Error('Return date cannot be before the assignment date.')
    }
    if (!['Good', 'Minor Damage', 'Damaged'].includes(input.returnCondition)) {
      throw new Error('Choose a valid return condition.')
    }

    const now = new Date().toISOString()
    const returnedAllocation = {
      ...activeAllocation,
      status: 'Returned',
      returnDate: input.returnDate,
      returnCondition: input.returnCondition,
      returnRemarks: input.returnRemarks.trim(),
      updatedAt: now,
    }
    const nextAllocations = state.allocations.map((record) =>
      record.id === activeAllocation.id ? returnedAllocation : record,
    )
    const requiresMaintenance = input.returnCondition !== 'Good'
    const nextDeviceStatus = requiresMaintenance ? 'Under Maintenance' : 'Available'
    const nextMaintenance = requiresMaintenance
      ? [
          ...state.maintenanceRecords,
          {
            id: createRecordId(),
            deviceId: device.id,
            internalSerial: device.internalSerial,
            deviceName: device.deviceName,
            deviceType: device.deviceType,
            organization: device.organization,
            problemDescription: `Return inspection required: ${input.returnCondition}`,
            reportedDate: input.returnDate,
            status: 'Reported',
            repairCost: '',
            vendorTechnician: '',
            resolutionDate: '',
            remarks: input.returnRemarks.trim(),
            createdAt: now,
            updatedAt: now,
          },
        ]
      : state.maintenanceRecords

    const updatedDevice = await updateDeviceRequest(device.id, {
      ...device,
      status: nextDeviceStatus,
    })
    saveOperations(nextAllocations, nextMaintenance)
    setState((current) => ({
      ...current,
      devices: replaceDevice(current.devices, updatedDevice),
    }))
    return returnedAllocation
  }

  async function addMaintenanceRecord(input) {
    ensureDeviceServiceReady()
    ensureOperationsAvailable()
    const device = findDeviceBySerial(state.devices, input.internalSerial)
    if (!device) throw new Error('No registered device matches that internal ID.')
    if (device.status === 'Allocated') {
      throw new Error('Return the device before creating a maintenance record.')
    }
    if (device.status === 'Retired') {
      throw new Error('Retired devices cannot start a new maintenance record.')
    }
    if (!isDateValue(input.reportedDate)) throw new Error('Enter a valid reported date.')
    if (!input.problemDescription.trim()) {
      throw new Error('Problem description is required.')
    }

    const now = new Date().toISOString()
    const record = {
      id: createRecordId(),
      deviceId: device.id,
      internalSerial: device.internalSerial,
      deviceName: device.deviceName,
      deviceType: device.deviceType,
      organization: device.organization,
      problemDescription: input.problemDescription.trim(),
      reportedDate: input.reportedDate,
      status: input.status,
      repairCost: input.repairCost === '' ? '' : Number(input.repairCost),
      vendorTechnician: input.vendorTechnician.trim(),
      resolutionDate: input.resolutionDate,
      remarks: input.remarks.trim(),
      createdAt: now,
      updatedAt: now,
    }

    let updatedDevice = device
    if (record.status !== 'Resolved') {
      updatedDevice = await updateDeviceRequest(device.id, {
        ...device,
        status: 'Under Maintenance',
      })
    } else if (
      device.status === 'Under Maintenance' &&
      !hasOpenMaintenance(state.maintenanceRecords, device.id)
    ) {
      updatedDevice = await updateDeviceRequest(device.id, {
        ...device,
        status: 'Available',
      })
    }

    saveOperations(state.allocations, [...state.maintenanceRecords, record])
    if (updatedDevice !== device) {
      setState((current) => ({
        ...current,
        devices: replaceDevice(current.devices, updatedDevice),
      }))
    }
    return record
  }

  async function updateMaintenanceRecord(id, input) {
    ensureDeviceServiceReady()
    ensureOperationsAvailable()
    const currentRecord = state.maintenanceRecords.find((record) => record.id === id)
    if (!currentRecord) throw new Error('This maintenance record no longer exists.')
    const device = state.devices.find((item) => item.id === currentRecord.deviceId)
    if (!device) throw new Error('The device linked to this maintenance record was not found.')
    if (device.status === 'Allocated' && input.status !== 'Resolved') {
      throw new Error('Return the device before updating maintenance.')
    }
    if (!isDateValue(input.reportedDate)) throw new Error('Enter a valid reported date.')
    if (input.status === 'Resolved' && !input.resolutionDate) {
      throw new Error('Enter a resolution date when resolving maintenance.')
    }
    if (input.resolutionDate && !isDateValue(input.resolutionDate)) {
      throw new Error('Enter a valid resolution date.')
    }

    const updatedRecord = {
      ...currentRecord,
      ...input,
      id: currentRecord.id,
      deviceId: currentRecord.deviceId,
      internalSerial: currentRecord.internalSerial,
      updatedAt: new Date().toISOString(),
    }
    const otherOpenRecords = hasOpenMaintenance(
      state.maintenanceRecords,
      device.id,
      currentRecord.id,
    )
    let updatedDevice = device
    if (updatedRecord.status !== 'Resolved') {
      if (device.status === 'Retired') {
        throw new Error('Retired devices cannot be placed under maintenance.')
      }
      updatedDevice = await updateDeviceRequest(device.id, {
        ...device,
        status: 'Under Maintenance',
      })
    } else if (
      !otherOpenRecords &&
      device.status === 'Under Maintenance' &&
      !state.allocations.some(
        (record) => record.deviceId === device.id && record.status === 'Assigned',
      )
    ) {
      updatedDevice = await updateDeviceRequest(device.id, {
        ...device,
        status: 'Available',
      })
    }

    const nextMaintenanceRecords = state.maintenanceRecords.map((record) =>
      record.id === id ? updatedRecord : record,
    )
    saveOperations(state.allocations, nextMaintenanceRecords)
    if (updatedDevice !== device) {
      setState((current) => ({
        ...current,
        devices: replaceDevice(current.devices, updatedDevice),
      }))
    }
    return updatedRecord
  }

  const value = {
    devices: state.devices,
    allocations: state.allocations,
    maintenanceRecords: state.maintenanceRecords,
    loading: state.loading,
    error: state.error,
    operationError: state.operationError,
    addDevice,
    updateDevice,
    createAllocation,
    returnDevice,
    addMaintenanceRecord,
    updateMaintenanceRecord,
  }

  return <DeviceContext.Provider value={value}>{children}</DeviceContext.Provider>
}

export { DeviceProvider }
