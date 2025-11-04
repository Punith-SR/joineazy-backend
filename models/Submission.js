const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  // models/Submission.js
submissionType: { type: String, enum: ['Individual', 'Group'], required: true },
group: { type: mongoose.Schema.Types.ObjectId, ref: "Group" }, // for group type
status: { type: String, enum: ['pending', 'submitted', 'acknowledged'], default: 'pending' },
acknowledgedAt: Date,
acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Submission', submissionSchema);
