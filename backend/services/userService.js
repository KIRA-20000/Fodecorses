import User from '../models/User.js';
import Submission from '../models/Submission.js';

export async function getUserById(userId) {
  const user = await User.findById(userId).select('username role rating createdAt');
  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    throw error;
  }

  const [totalSubmissions, acceptedSubmissions] = await Promise.all([
    Submission.countDocuments({ userId }),
    Submission.find({ userId, verdict: 'ACCEPTED' })
      .select('problemId')
      .populate('problemId', 'difficulty')
  ]);

  // A problem is counted once, even if the user submitted multiple accepted solutions.
  const solvedProblems = new Map();
  for (const submission of acceptedSubmissions) {
    const problem = submission.problemId;
    if (problem?._id) {
      solvedProblems.set(problem._id.toString(), problem.difficulty || 'Easy');
    }
  }

  const solvedByDifficulty = { Easy: 0, Medium: 0, Hard: 0 };
  for (const difficulty of solvedProblems.values()) {
    if (Object.prototype.hasOwnProperty.call(solvedByDifficulty, difficulty)) {
      solvedByDifficulty[difficulty] += 1;
    }
  }

  return {
    ...user.toObject(),
    stats: {
      totalSubmissions,
      acceptedSubmissions: acceptedSubmissions.length,
      solvedProblems: solvedProblems.size,
      solvedByDifficulty
    }
  };
}

export async function getMySubmissions(userId) {
  return Submission.find({ userId })
    .populate('problemId', 'title difficulty')
    .sort({ createdAt: -1 });
}
