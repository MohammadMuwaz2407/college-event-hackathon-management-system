const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student ID is required'],
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CourseOrEvent',
      required: [true, 'Event ID is required'],
    },
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate enrollment for same student in same event
enrollmentSchema.index({ studentId: 1, eventId: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
