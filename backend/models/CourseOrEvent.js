const mongoose = require('mongoose');

const courseOrEventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['course', 'hackathon', 'workshop'],
      required: [true, 'Type is required'],
      default: 'course',
    },
    fromDate: {
      type: String,
      default: '',
      trim: true,
    },
    toDate: {
      type: String,
      default: '',
      trim: true,
    },
    day: {
      type: String,
      default: '',
      trim: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required (e.g., 10:00)'],
      trim: true,
    },
    endTime: {
      type: String,
      required: [true, 'End time is required (e.g., 12:00)'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue or Link is required'],
      trim: true,
    },
    facultyInCharge: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    facultyName: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    capacity: {
      type: Number,
      default: 60,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CourseOrEvent', courseOrEventSchema);
