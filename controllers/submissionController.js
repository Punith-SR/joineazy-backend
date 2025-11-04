const Submission = require('../models/Submission');
const Group = require('../models/Group');

// Student: Submit assignment (individual)
exports.submitAssignmentIndividual = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    
    let submission = await Submission.findOne({
      assignment: assignmentId,
      submittedBy: req.user.id,
      submissionType: 'Individual'
    });
    
    if (submission) {
      submission.status = 'submitted';
      submission.acknowledgedAt = null;
      await submission.save();
    } else {
      submission = new Submission({
        assignment: assignmentId,
        submittedBy: req.user.id,
        submissionType: 'Individual',
        status: 'submitted'
      });
      await submission.save();
    }
    
    res.status(200).json({ message: 'Assignment submitted', submission });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Group Leader: Acknowledge group submission
exports.acknowledgeGroupSubmission = async (req, res) => {
  try {
    const { assignmentId, groupId } = req.params;
    
    const group = await Group.findById(groupId);
    if (group.leader.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only group leader can acknowledge' });
    }
    
    const submission = await Submission.findOneAndUpdate(
      { assignment: assignmentId, group: groupId },
      {
        status: 'acknowledged',
        acknowledgedAt: new Date(),
        acknowledgedBy: req.user.id
      },
      { new: true }
    );
    
    res.status(200).json({ message: 'Submission acknowledged', submission });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Professor: Get submission statistics
exports.getSubmissionStats = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    
    const total = await Submission.countDocuments({ assignment: assignmentId });
    const submitted = await Submission.countDocuments({ 
      assignment: assignmentId, 
      status: { $in: ['submitted', 'acknowledged'] }
    });
    const acknowledged = await Submission.countDocuments({ 
      assignment: assignmentId, 
      status: 'acknowledged'
    });
    
    res.status(200).json({
      total,
      submitted,
      acknowledged,
      pending: total - submitted,
      percentage: Math.round((submitted / total) * 100)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
