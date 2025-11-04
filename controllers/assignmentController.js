const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const Submission = require('../models/Submission');

// Professor: Create Assignment
exports.createAssignment = async (req, res) => {
  try {
    const { title, description, courseId, dueDate, submissionType } = req.body;
    
    const assignment = new Assignment({
      title,
      description,
      course: courseId,
      dueDate,
      submissionType,
      createdBy: req.user.id
    });
    
    await assignment.save();
    await Course.findByIdAndUpdate(courseId, { $push: { assignments: assignment._id } });
    
    res.status(201).json({ message: 'Assignment created', assignment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all assignments for a course
exports.getAssignmentsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const assignments = await Assignment.find({ course: courseId })
      .populate('createdBy', 'name')
      .sort({ dueDate: 1 });
    
    res.status(200).json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single assignment with submission details
exports.getAssignmentDetails = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const assignment = await Assignment.findById(assignmentId)
      .populate('course', 'name')
      .populate('createdBy', 'name');
    
    const submissions = await Submission.find({ assignment: assignmentId })
      .populate('submittedBy', 'name email')
      .populate('group');
    
    res.status(200).json({ assignment, submissions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
