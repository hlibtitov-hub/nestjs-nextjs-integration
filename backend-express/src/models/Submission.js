const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  challenge: { type: mongoose.Schema.Types.ObjectId, ref: 'Challenge', required: true },
  coder: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lang: { type: String, enum: ['py', 'js'], required: true },
  code: { type: String, required: true },
  status: { type: String, enum: ['passed', 'failed'], required: true },
  score: { type: Number, default: 0 },
  message: { type: String, default: '' },
  submittedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Submission', submissionSchema);
