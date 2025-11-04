const submissionSchema = new Schema({
  _id: ObjectId,
  assignment: { type: ObjectId, ref: 'Assignment' },
  submittedBy: { type: ObjectId, ref: 'User' }, // Individual student or group leader
  submissionType: Enum['Individual', 'Group'],
  group: { type: ObjectId, ref: 'Group' }, // null for individual
  status: Enum['pending', 'submitted', 'acknowledged'],
  acknowledgedAt: Date,
  acknowledgedBy: { type: ObjectId, ref: 'User' },
  createdAt: Date,
  updatedAt: Date
});
