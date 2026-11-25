import {
  getSampleTestCases,
  getProblemTestCases,
  createTestCase,
  updateTestCase,
  deleteTestCase
} from '../services/testCaseService.js';

export async function listSamples(req, res) {
  const testCases = await getSampleTestCases(req.params.problemId);
  res.json({ success: true, data: testCases });
}

export async function listProblemTestCases(req, res) {
  const testCases = await getProblemTestCases(req.params.problemId);
  res.json({ success: true, data: testCases });
}

export async function addTestCase(req, res) {
  const testCase = await createTestCase(req.params.problemId, req.body);
  res.status(201).json({ success: true, message: 'Test case created.', data: testCase });
}

export async function editTestCase(req, res) {
  const testCase = await updateTestCase(req.params.id, req.body);
  res.json({ success: true, message: 'Test case updated.', data: testCase });
}

export async function removeTestCase(req, res) {
  await deleteTestCase(req.params.id);
  res.json({ success: true, message: 'Test case deleted.' });
}
