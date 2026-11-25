import mongoose from 'mongoose';

const testResultSchema = new mongoose.Schema({
  testCaseId: mongoose.Schema.Types.ObjectId,
  verdict: String,
  executionTime: Number,
  memoryUsed: Number
}, { _id: false });

const submissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  sourceCode: { type: String, required: true },
  language: { type: String, default: 'cpp' },
  verdict: {
    type: String,
    enum: [
      'PENDING',
      'RUNNING',
      'ACCEPTED',
      'WRONG_ANSWER',
      'TIME_LIMIT_EXCEEDED',
      'MEMORY_LIMIT_EXCEEDED',
      'COMPILATION_ERROR',
      'RUNTIME_ERROR'
    ],
    default: 'PENDING'
  },
  executionTime: { type: Number, default: 0 },
  memoryUsed: { type: Number, default: 0 },
  testResults: [testResultSchema]
}, { timestamps: true });

export default mongoose.model('Submission', submissionSchema);
