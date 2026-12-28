import 'dotenv/config'
import mongoose from 'mongoose'
import app from './app.js'
import connectDB, { getSafeErrorDetails } from './config/db.js'

const port = Number(process.env.PORT) || 5000

async function startServer() {
  try {
    await connectDB()
    const server = app.listen(port, () => {
      console.info(`SICCES IT Asset Hub API listening on port ${port}.`)
    })

    async function shutdown(signal) {
      console.info(`${signal} received. Closing the API server.`)
      server.close(async () => {
        await mongoose.disconnect()
        process.exit(0)
      })
    }

    process.on('SIGINT', () => shutdown('SIGINT'))
    process.on('SIGTERM', () => shutdown('SIGTERM'))
  } catch (error) {
    console.error('API startup failed.', getSafeErrorDetails(error))
    process.exitCode = 1
  }
}

startServer()
