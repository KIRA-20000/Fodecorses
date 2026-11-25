import Problem from '../models/Problem.js';
import Submission from '../models/Submission.js';
import { sendToJudge } from './judgeService.js';

export async function createSubmission(userId, { problemId, sourceCode }) {
  if (!problemId || !sourceCode || !sourceCode.trim()) {
    const error = new Error('Problem ID and source code are required.');
    error.statusCode = 400;
    throw error;
  }

  const problem = await Problem.findById(problemId);
  if (!problem) {
    const error = new Error('Problem not found.');
    error.statusCode = 404;
    throw error;
  }

  const submission = await Submission.create({
    userId,
    problemId,
    sourceCode,
    language: 'cpp',
    verdict: 'PENDING'
  });

  const judge = await sendToJudge(submission);
  return { submission, judge };
}

export async function getSubmission(id, currentUser) {
  const submission = await Submission.findById(id)
    .populate('problemId', 'title difficulty')
    .populate('userId', 'username');

  if (!submission) {
    const error = new Error('Submission not found.');
    error.statusCode = 404;
    throw error;
  }

  const ownerId = submission.userId._id.toString();
  if (currentUser.role !== 'admin' && ownerId !== currentUser._id.toString()) {
    const error = new Error('You are not allowed to view this submission.');
    error.statusCode = 403;
    throw error;
  }

  return submission;
}

export async function getUserSubmissions(userId) {
  return Submission.find({ userId })
    .populate('problemId', 'title difficulty')
    .sort({ createdAt: -1 });
}
