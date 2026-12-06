import mongoose from 'mongoose';

const riskZoneSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    level: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Low',
    },
    drainsFlagged: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const RiskZone = mongoose.model('RiskZone', riskZoneSchema);

export default RiskZone;
