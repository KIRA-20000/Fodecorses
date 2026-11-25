import TestCase from '../models/TestCase.js';
import Problem from '../models/Problem.js';

async function checkProblem(problemId) {
  const problem = await Problem.findById(problemId);
  if (!problem) {
    const error = new Error('Problem not found.');
    error.statusCode = 404;
    throw error;
  }
}

export async function getSampleTestCases(problemId) {
  await checkProblem(problemId);
  return TestCase.find({ problemId, isSample: true }).select('input expectedOutput');
}

export async function getProblemTestCases(problemId) {
  await checkProblem(problemId);
  return TestCase.find({ problemId });
}

export async function createTestCase(problemId, data) {
  await checkProblem(problemId);
  return TestCase.create({ ...data, problemId });
}

export async function updateTestCase(id, data) {
  const testCase = await TestCase.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true
  });
  if (!testCase) {
    const error = new Error('Test case not found.');
    error.statusCode = 404;
    throw error;
  }
  return testCase;
}

export async function deleteTestCase(id) {
  const testCase = await TestCase.findByIdAndDelete(id);
  if (!testCase) {
    const error = new Error('Test case not found.');
    error.statusCode = 404;
    throw error;
  }
  return testCase;
}
