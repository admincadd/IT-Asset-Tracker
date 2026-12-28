function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

function errorHandler(error, req, res, next) {
  const duplicateAssetId = error.code === 11000
  const invalidDeviceData = error.name === 'ValidationError'
  const statusCode = duplicateAssetId
    ? 409
    : invalidDeviceData
      ? 400
      : error.statusCode || 500
  const message = duplicateAssetId
    ? 'That internal asset ID is already registered.'
    : invalidDeviceData
      ? 'Device data failed validation.'
      : statusCode >= 500
        ? 'An unexpected server error occurred.'
        : error.message

  if (statusCode >= 500) {
    console.error(`Request failed (${error.name || 'Error'}).`)
  }

  res.status(statusCode).json({
    success: false,
    message,
  })
}

export { errorHandler, notFound }
