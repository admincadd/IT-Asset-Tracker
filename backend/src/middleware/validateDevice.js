import { z } from 'zod'

const deviceTypeSchema = z
  .enum(['Desktop', 'Laptop', 'Smartphone', 'SIM', 'SIM Card', 'Landline', 'Printer'])
  .transform((value) => value === 'SIM' ? 'SIM Card' : value)

const optionalText = (maxLength = 120) =>
  z.string().trim().max(maxLength).optional().default('')

const dateOnly = z.union([z.iso.date(), z.literal('')]).optional().default('')

const deviceInputSchema = z.object({
  deviceName: z.string().trim().min(1).max(120),
  deviceType: deviceTypeSchema,
  organization: z.enum(['CADD Mantra', 'DigiFootprints', 'Design Gateway']),
  internalSerial: z.string().trim().min(1).max(80).transform((value) => value.toUpperCase()),
  manufacturer: optionalText(),
  model: optionalText(),
  physicalSerial: optionalText(),
  purchaseDate: dateOnly,
  purchaseCost: z
    .union([z.number().finite().min(0), z.literal('')])
    .optional()
    .transform((value) => value === '' || value === undefined ? null : value),
  warrantyExpiry: dateOnly,
  status: z.enum(['Available', 'Allocated', 'Under Maintenance', 'Retired']),
  remarks: optionalText(1000),
  specs: z.record(z.string(), z.string()).optional().default({}),
})

function validateDevice(req, res, next) {
  const result = deviceInputSchema.safeParse(req.body)
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Please check the device details and required fields.',
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    })
  }

  req.validatedDevice = result.data
  next()
}

export { validateDevice }
