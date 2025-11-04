const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Get all courses (Professor's own courses + Student's enrolled courses)
router.get('/', auth, async (req, res) => {
  try {
    let courses;
    
    if (req.user.role === 'professor') {
      // Professors see only their courses
      courses = await Course.find({ professor: req.user.id })
        .populate('professor', 'name')
        .populate('students', 'name email')
        .populate('assignments');
    } else {
      // Students see courses they're enrolled in
      courses = await Course.find({ students: req.user.id })
        .populate('professor', 'name')
        .populate('assignments');
    }
    
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single course
router.get('/:courseId', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId)
      .populate('professor', 'name')
      .populate('students', 'name email')
      .populate('assignments');
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create course (Professor only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'professor') {
      return res.status(403).json({ message: 'Only professors can create courses' });
    }

    const { name, code, description } = req.body;
    
    const course = new Course({
      name,
      code,
      description,
      professor: req.user.id
    });
    
    await course.save();
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add student to course by email
router.post('/:courseId/add-student-by-email', auth, async (req, res) => {
  try {
    const { studentEmail } = req.body;
    
    // Find course
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // Check if requester is professor of this course
    if (course.professor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only professor can add students' });
    }

    // Find student by email
    const student = await User.findOne({ email: studentEmail, role: 'student' });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    // Add student if not already added
    if (!course.students.includes(student._id)) {
      course.students.push(student._id);
      await course.save();
    }

    // Also add course to student's enrolledCourses
    if (!student.enrolledCourses.includes(course._id)) {
      student.enrolledCourses.push(course._id);
      await student.save();
    }

    res.json({ message: 'Student added successfully', course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add student to course by ID
router.post('/:courseId/add-student/:studentId', auth, async (req, res) => {
  try {
    const { courseId, studentId } = req.params;
    
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const student = await User.findById(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    if (!course.students.includes(studentId)) {
      course.students.push(studentId);
      await course.save();
    }

    if (!student.enrolledCourses.includes(courseId)) {
      student.enrolledCourses.push(courseId);
      await student.save();
    }

    res.json({ message: 'Student added successfully', course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all students (for listing)
router.get('/:courseId/students', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId)
      .populate('students', 'name email _id');
    res.json(course.students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
