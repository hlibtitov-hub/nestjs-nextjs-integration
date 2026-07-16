const mongoose = require('mongoose');

const codeTextSchema = new mongoose.Schema({
  language: { type: String, required: true },
  text: { type: String, required: true },
}, { _id: false });

const inputSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
}, { _id: false });

const testInputSchema = new mongoose.Schema({
  name: { type: String, required: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
}, { _id: false });

const testSchema = new mongoose.Schema({
  weight: { type: Number, required: true },
  inputs: { type: [testInputSchema], required: true },
  output: { type: mongoose.Schema.Types.Mixed, required: true },
});

const challengeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  level: { type: String, enum: ['Easy', 'Moderate', 'Hard'], required: true },
  code: {
    function_name: { type: String, required: true },
    code_text: { type: [codeTextSchema], required: true },
    inputs: { type: [inputSchema], default: [] },
  },
  tests: { type: [testSchema], required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Challenge', challengeSchema);
