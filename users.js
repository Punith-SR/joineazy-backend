const userSchema = new Schema({
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: Enum['student', 'professor'],
  enrolledCourses: [{ type: ObjectId, ref: 'Course' }],
  createdAt: Date,
  updatedAt: Date
});
