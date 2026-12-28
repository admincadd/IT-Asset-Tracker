import { Router } from 'express'
import {
  createDevice,
  getDevice,
  getDevices,
  retireDevice,
  updateDevice,
  validateMongoId,
} from '../controllers/deviceController.js'
import { validateDevice } from '../middleware/validateDevice.js'

const deviceRoutes = Router()

deviceRoutes.route('/')
  .get(getDevices)
  .post(validateDevice, createDevice)

deviceRoutes.patch('/:id/retire', validateMongoId, retireDevice)
deviceRoutes.route('/:id')
  .get(validateMongoId, getDevice)
  .put(validateMongoId, validateDevice, updateDevice)

export default deviceRoutes
