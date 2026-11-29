import Problem from '../models/Problem.js';
import Submission from '../models/Submission.js';
import { sendToJudge } from './judgeService.js';

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function createSubmission(userId, { problemId, sourceCode }) {
  if (!problemId || typeof sourceCode !== 'string' || !sourceCode.trim()) {
    throw createError('Problem ID and source code are required.', 400);
  }

  if (Buffer.byteLength(sourceCode, 'utf8') > 2 * 1024 * 1024) {
    throw createError('C++ source code must not exceed 2 MB.', 400);
  }

  const problem = await Problem.findById(problemId);
  if (!problem) throw createError('Problem not found.', 404);
  if (!problem.judgeProblemKey) {
    throw createError('This problem is not connected to the Judge Server yet.', 409);
  }

  const submission = await Submission.create({
    userId,
    problemId,
    sourceCode,
    language: 'cpp',
    verdict: 'PENDING'
  });

  try {
    // Judginger runs synchronously and returns its final verdict in this request.
    const judgeResult = await sendToJudge(submission, problem);

    submission.judgeSubmissionId = judgeResult.judgeSubmissionId;
    submission.judgeVerdict = judgeResult.judgeVerdict;
    submission.judgeTest = judgeResult.failedTest;
    submission.verdict = judgeResult.verdict;
    submission.executionTime = judgeResult.executionTime;
    submission.memoryUsed = judgeResult.memoryUsed;
    submission.judgeError = null;
    await submission.save();

    return {
      submission,
      judge: {
        sent: true,
        verdict: judgeResult.judgeVerdict,
        submissionId: judgeResult.judgeSubmissionId
      }
    };
  } catch (error) {
    submission.verdict = 'JUDGE_ERROR';
    submission.judgeError = error.message;
    await submission.save();

    return {
      submission,
      judge: {
        sent: false,
        message: error.message
      }
    };
  }
}

export async function getSubmission(id, currentUser) {
  const submission = await Submission.findById(id)
    .populate('problemId', 'title difficulty judgeProblemKey')
    .populate('userId', 'username');

  if (!submission) throw createError('Submission not found.', 404);

  const ownerId = submission.userId._id.toString();
  if (currentUser.role !== 'admin' && ownerId !== currentUser._id.toString()) {
    throw createError('You are not allowed to view this submission.', 403);
  }

  return submission;
}

export async function getUserSubmissions(userId) {
  return Submission.find({ userId })
    .select('-sourceCode')
    .populate('problemId', 'title difficulty')
    .sort({ createdAt: -1 });
}
