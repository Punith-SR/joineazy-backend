const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const auth = require('../middleware/auth');

// GET assignment details
router.get('/:assignmentId/details', auth, async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findById(assignmentId)
      .populate('course', 'name code')
      .populate('createdBy', 'name');

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.json({
      assignment,
      submissions: [],
    });
  } catch (error) {
    console.error('Error fetching assignment:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST create assignment
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, dueDate, submissionType, course } = req.body;
    const createdBy = req.user.id;

    const foundCourse = await Course.findById(course);
    if (!foundCourse) return res.status(404).json({ message: 'Course not found' });
    if (foundCourse.professor.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized to add assignment' });

    const newAssignment = new Assignment({
      title,
      description,
      dueDate,
      submissionType,
      course,
      createdBy,
    });

    await newAssignment.save();

    foundCourse.assignments.push(newAssignment._id);
    await foundCourse.save();

    res.status(201).json(newAssignment);
  } catch (error) {
    console.error('Error adding assignment:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
