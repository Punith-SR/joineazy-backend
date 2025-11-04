const courseSchema = new Schema({
  _id: ObjectId,
  name: String,
  code: String (unique),
  description: String,
  professor: { type: ObjectId, ref: 'User' },
  students: [{ type: ObjectId, ref: 'User' }],
  assignments: [{ type: ObjectId, ref: 'Assignment' }],
  createdAt: Date,
  updatedAt: Date
});
