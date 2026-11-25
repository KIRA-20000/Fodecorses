import Problem from '../models/Problem.js';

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
  if (!problem) {
    const error = new Error('Problem not found.');
    error.statusCode = 404;
    throw error;
  }
  return problem;
}

export async function createProblem(data, userId) {
  return Problem.create({ ...data, createdBy: userId });
}

export async function updateProblem(id, data) {
  const problem = await Problem.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true
  });
  if (!problem) {
    const error = new Error('Problem not found.');
    error.statusCode = 404;
    throw error;
  }
  return problem;
}

export async function deleteProblem(id) {
  const problem = await Problem.findByIdAndDelete(id);
  if (!problem) {
    const error = new Error('Problem not found.');
    error.statusCode = 404;
    throw error;
  }
  return problem;
}
