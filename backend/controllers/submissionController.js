import {
  createSubmission,
  getSubmission
} from '../services/submissionService.js';

export async function submitCode(req, res) {
  const result = await createSubmission(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Submission saved.',
    data: result
  });
}

export async function getSubmissionDetails(req, res) {
  const submission = await getSubmission(req.params.id, req.user);
  res.json({ success: true, data: submission });
}
