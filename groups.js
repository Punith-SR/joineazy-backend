const groupSchema = new Schema({
  _id: ObjectId,
  name: String,
  course: { type: ObjectId, ref: 'Course' },
  leader: { type: ObjectId, ref: 'User' }, // Only leader can acknowledge
  members: [{ type: ObjectId, ref: 'User' }],
  assignment: { type: ObjectId, ref: 'Assignment' },
  createdAt: Date
});
