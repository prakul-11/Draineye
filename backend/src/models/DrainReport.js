import mongoose from 'mongoose';

export const SEVERITY_LEVELS = ['Low', 'Medium', 'High', 'Critical'];
export const REPORT_STATUSES = ['Pending', 'In Progress', 'Resolved'];

const drainReportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 180,
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: -180,
      max: 180,
    },
    severity: {
      type: String,
      enum: SEVERITY_LEVELS,
      default: 'Medium',
    },
    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'Pending',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 1000,
    },
    reportedBy: {
      type: String,
      default: 'Citizen',
      trim: true,
    },
  },
  { timestamps: true }
);

const DrainReport = mongoose.model('DrainReport', drainReportSchema);

export default DrainReport;
