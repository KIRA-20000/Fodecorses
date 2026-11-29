import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  // String key assigned to the same problem in the Java Judge Server.
  judgeProblemKey: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  inputFormat: { type: String, default: '' },
  outputFormat: { type: String, default: '' },
  constraints: { type: String, default: '' },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Easy'
  },
  timeLimit: { type: Number, default: 2000 },
  memoryLimit: { type: Number, default: 256 },
  tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Sparse unique index keeps older problem documents without a Judge key valid.
problemSchema.index({ judgeProblemKey: 1 }, { unique: true, sparse: true });

export default mongoose.model('Problem', problemSchema);
