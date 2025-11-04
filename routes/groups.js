const express = require('express');
const router = express.Router();
const Group = require('../models/Group');
const auth = require('../middleware/auth');

// Create group
router.post('/', auth, async (req, res) => {
  try {
    const { name, courseId, memberIds } = req.body;
    const group = new Group({
      name,
      course: courseId,
      leader: req.user.id,
      members: [req.user.id, ...memberIds]
    });
    await group.save();
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get group details
router.get('/:groupId', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('leader', 'name')
      .populate('members', 'name email')
      .populate('assignment');
    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
