import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema({
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  input: { type: String, required: true },
  expectedOutput: { type: String, required: true },
  isSample: { type: Boolean, default: false }
}, { timestamps: true });

testCaseSchema.index({ problemId: 1, isSample: 1 });

export default mongoose.model('TestCase', testCaseSchema);
