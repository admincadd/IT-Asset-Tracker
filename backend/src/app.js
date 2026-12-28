import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import healthRoutes from './routes/healthRoutes.js'
import deviceRoutes from './routes/deviceRoutes.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'

const app = express()
const allowedClientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
})

app.use(helmet())
app.use(
  cors({
    origin: allowedClientUrl,
    credentials: true,
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use('/api/v1', apiRateLimit)

app.use('/api/v1/health', healthRoutes)
app.use('/api/v1/devices', deviceRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
