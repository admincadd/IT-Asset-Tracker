import { useContext } from 'react'
import { DeviceContext } from './deviceContext.js'

function useDevices() {
  const context = useContext(DeviceContext)
  if (!context) {
    throw new Error('useDevices must be used within a DeviceProvider.')
  }
  return context
}

export default useDevices
