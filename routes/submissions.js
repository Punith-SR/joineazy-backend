const express = require('express');
const submissionController = require('../controllers/submissionController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/:assignmentId/submit-individual', auth, submissionController.submitAssignmentIndividual);
router.post('/:assignmentId/group/:groupId/acknowledge', auth, async (req, res) => {
  // Only group leader!
  const group = await Group.findById(req.params.groupId);
  if (group.leader.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Only group leader can acknowledge' });
  }
  const submission = await Submission.findOneAndUpdate(
    { assignment: req.params.assignmentId, group: req.params.groupId },
    { status: 'acknowledged', acknowledgedAt: new Date(), acknowledgedBy: req.user.id },
    { new: true }
  );
  res.json({ message: 'Acknowledged!', submission });
});

module.exports = router;
