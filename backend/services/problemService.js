import Problem from '../models/Problem.js';
import { validateJudgeProblemKey } from './judgeService.js';

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function validateUniqueJudgeKey(judgeProblemKey, excludeId = null) {
  const key = String(judgeProblemKey || '').trim();
  if (!key) throw createError('Judge Problem Key is required.', 400);

  const filter = { judgeProblemKey: key };
  if (excludeId) filter._id = { $ne: excludeId };

  const existing = await Problem.findOne(filter).select('_id');
  if (existing) {
    throw createError('This Judge Problem Key is already linked to another Fodecorses problem.', 409);
  }

  await validateJudgeProblemKey(key);
  return key;
}

export async function getAllProblems(query) {
  const filter = {};
  if (query.difficulty) filter.difficulty = query.difficulty;
  if (query.search) filter.title = { $regex: query.search, $options: 'i' };

  return Problem.find(filter)
    .populate('tags', 'name')
    .sort({ createdAt: -1 });
}

export async function getProblemById(id) {
  const problem = await Problem.findById(id).populate('tags', 'name');
  if (!problem) throw createError('Problem not found.', 404);
  return problem;
}

export async function createProblem(data, userId) {
  const judgeProblemKey = await validateUniqueJudgeKey(data.judgeProblemKey);
  return Problem.create({ ...data, judgeProblemKey, createdBy: userId });
}

export async function updateProblem(id, data) {
  const updateData = { ...data };
  if (Object.prototype.hasOwnProperty.call(updateData, 'judgeProblemKey')) {
    updateData.judgeProblemKey = await validateUniqueJudgeKey(updateData.judgeProblemKey, id);
  }

  const problem = await Problem.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true
  });
  if (!problem) throw createError('Problem not found.', 404);
  return problem;
}

export async function deleteProblem(id) {
  const problem = await Problem.findByIdAndDelete(id);
  if (!problem) throw createError('Problem not found.', 404);
  return problem;
}
