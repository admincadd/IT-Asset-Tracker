import mongoose from 'mongoose'

const deviceTypes = ['Desktop', 'Laptop', 'Smartphone', 'SIM Card', 'Landline', 'Printer']
const organizations = ['CADD Mantra', 'DigiFootprints', 'Design Gateway']
const deviceStatuses = ['Available', 'Allocated', 'Under Maintenance', 'Retired']

const deviceSchema = new mongoose.Schema(
  {
    deviceName: { type: String, required: true, trim: true, maxlength: 120 },
    deviceType: { type: String, required: true, enum: deviceTypes },
    organization: { type: String, required: true, enum: organizations },
    internalSerial: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 80,
      unique: true,
    },
    manufacturer: { type: String, trim: true, default: '', maxlength: 120 },
    model: { type: String, trim: true, default: '', maxlength: 120 },
    physicalSerial: { type: String, trim: true, default: '', maxlength: 120 },
    purchaseDate: { type: String, default: '' },
    purchaseCost: { type: Number, min: 0, default: null },
    warrantyExpiry: { type: String, default: '' },
    status: { type: String, enum: deviceStatuses, default: 'Available' },
    remarks: { type: String, trim: true, default: '', maxlength: 1000 },
    specs: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  },
  { timestamps: true },
)

deviceSchema.set('toJSON', {
  transform(_document, record) {
    record.id = record._id.toString()
    delete record._id
    delete record.__v
    return record
  },
})

const Device = mongoose.models.Device || mongoose.model('Device', deviceSchema)

export default Device
