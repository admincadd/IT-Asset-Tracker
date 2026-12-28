import mongoose from 'mongoose'
import Device from '../models/Device.js'

function validateMongoId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid device ID.',
    })
  }
  next()
}

function duplicateInternalSerialResponse(res) {
  return res.status(409).json({
    success: false,
    message: 'That internal asset ID is already registered.',
  })
}

async function getDevices(req, res) {
  const devices = await Device.find().sort({ createdAt: -1 })
  res.status(200).json({
    success: true,
    data: { devices },
  })
}

async function getDevice(req, res) {
  const device = await Device.findById(req.params.id)
  if (!device) {
    return res.status(404).json({ success: false, message: 'Device not found.' })
  }
  res.status(200).json({ success: true, data: { device } })
}

async function createDevice(req, res) {
  if (req.validatedDevice.status === 'Allocated') {
    return res.status(400).json({
      success: false,
      message: 'New devices must be registered before they can be allocated.',
    })
  }

  if (await Device.exists({ internalSerial: req.validatedDevice.internalSerial })) {
    return duplicateInternalSerialResponse(res)
  }

  const device = await Device.create(req.validatedDevice)
  res.status(201).json({
    success: true,
    message: 'Device created successfully.',
    data: { device },
  })
}

async function updateDevice(req, res) {
  const duplicate = await Device.exists({
    internalSerial: req.validatedDevice.internalSerial,
    _id: { $ne: req.params.id },
  })
  if (duplicate) return duplicateInternalSerialResponse(res)

  const device = await Device.findByIdAndUpdate(
    req.params.id,
    req.validatedDevice,
    { new: true, runValidators: true },
  )
  if (!device) {
    return res.status(404).json({ success: false, message: 'Device not found.' })
  }
  res.status(200).json({
    success: true,
    message: 'Device updated successfully.',
    data: { device },
  })
}

async function retireDevice(req, res) {
  const device = await Device.findById(req.params.id)
  if (!device) {
    return res.status(404).json({ success: false, message: 'Device not found.' })
  }
  if (device.status === 'Allocated') {
    return res.status(409).json({
      success: false,
      message: 'Return the device before retiring it.',
    })
  }

  device.status = 'Retired'
  await device.save()
  res.status(200).json({
    success: true,
    message: 'Device retired. Its history has been retained.',
    data: { device },
  })
}

export { createDevice, getDevice, getDevices, retireDevice, updateDevice, validateMongoId }
