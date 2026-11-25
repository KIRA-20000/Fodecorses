import {
  getAllProblems,
  getProblemById,
  createProblem,
  updateProblem,
  deleteProblem
} from '../services/problemService.js';

export async function listProblems(req, res) {
  const problems = await getAllProblems(req.query);
  res.json({ success: true, data: problems });
}

export async function getProblem(req, res) {
  const problem = await getProblemById(req.params.id);
  res.json({ success: true, data: problem });
}

export async function addProblem(req, res) {
  const problem = await createProblem(req.body, req.user._id);
  res.status(201).json({ success: true, message: 'Problem created.', data: problem });
}

export async function editProblem(req, res) {
  const problem = await updateProblem(req.params.id, req.body);
  res.json({ success: true, message: 'Problem updated.', data: problem });
}

export async function removeProblem(req, res) {
  await deleteProblem(req.params.id);
  res.json({ success: true, message: 'Problem deleted.' });
}
