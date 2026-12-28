import mongoose from 'mongoose'

function getSensitiveValues(mongoUri = '') {
  const environmentSecrets = Object.entries(process.env)
    .filter(([name, value]) =>
      value && /(?:SECRET|TOKEN|PASSWORD|PASSWD|CREDENTIAL|API[_-]?KEY|PRIVATE[_-]?KEY)/i.test(name),
    )
    .map(([, value]) => value)
  const values = [mongoUri, ...environmentSecrets]
  const credentials = mongoUri.match(/^[a-z][a-z0-9+.-]*:\/\/([^/?#@]+)@/i)?.[1]

  if (credentials) {
    const separator = credentials.indexOf(':')
    const username = separator === -1 ? credentials : credentials.slice(0, separator)
    const password = separator === -1 ? '' : credentials.slice(separator + 1)

    for (const credential of [username, password]) {
      if (!credential) continue
      values.push(credential)
      if (/^(?:[^%]|%[0-9a-f]{2})*$/i.test(credential)) {
        values.push(decodeURIComponent(credential))
      }
    }
  }

  return [...new Set(values.filter(Boolean))]
}

function redactConnectionError(value, sensitiveValues) {
  let message = String(value ?? 'Unknown error')

  for (const secret of sensitiveValues) {
    message = message.split(secret).join('[REDACTED]')
  }

  return message
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'`)\]}]+/gi, '[REDACTED_MONGODB_URI]')
    .replace(
      /(["']?(?:username|user|password|passwd|pwd|token|secret|jwt[_-]?secret)["']?\s*[:=]\s*["']?)[^,\s;"'}]+/gi,
      '$1[REDACTED]',
    )
    .replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/-]+=*/gi, '$1 [REDACTED]')
}

function getSafeErrorDetails(error) {
  const sensitiveValues = getSensitiveValues(process.env.MONGO_URI || '')
  const errorDetails = error && typeof error === 'object' ? error : {}
  const details = {
    name: redactConnectionError(errorDetails.name || 'Error', sensitiveValues),
    message: redactConnectionError(errorDetails.message || error, sensitiveValues),
  }

  if (errorDetails.code !== undefined && errorDetails.code !== null) {
    details.code = typeof errorDetails.code === 'number'
      ? errorDetails.code
      : redactConnectionError(errorDetails.code, sensitiveValues)
  }
  if (errorDetails.stack) {
    details.stack = redactConnectionError(errorDetails.stack, sensitiveValues)
  }

  return details
}

async function connectDB() {
  const { MONGO_URI: mongoUri } = process.env
  if (!mongoUri) {
    throw new Error('MONGO_URI is not configured. Create backend/.env first.')
  }

  try {
    await mongoose.connect(mongoUri)
    console.info('MongoDB connection established.')
  } catch (error) {
    console.error('MongoDB connection failed.', getSafeErrorDetails(error))
    throw error
  }
}

export { getSafeErrorDetails }
export default connectDB
