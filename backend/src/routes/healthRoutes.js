import { Router } from 'express'

const healthRoutes = Router()

healthRoutes.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SICCES IT Asset Hub API is running',
  })
})

export default healthRoutes
