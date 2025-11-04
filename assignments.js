const assignmentSchema = new Schema({
  _id: ObjectId,
  title: String,
  description: String,
  course: { type: ObjectId, ref: 'Course' },
  dueDate: Date,
  submissionType: Enum['Individual', 'Group'],
  createdBy: { type: ObjectId, ref: 'User' }, // Professor
  submissions: [{ type: ObjectId, ref: 'Submission' }],
  createdAt: Date,
  updatedAt: Date
});
