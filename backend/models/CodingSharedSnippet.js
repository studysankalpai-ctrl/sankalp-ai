const mongoose = require('mongoose');

const codingSharedSnippetSchema = new mongoose.Schema(
  {
    share_code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    language: {
      type: String,
      enum: ['c', 'cpp', 'python', 'java', 'javascript', 'typescript'],
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    custom_input: {
      type: String,
      default: '',
    },
    mode: {
      type: String,
      enum: ['playground', 'learn', 'dsa'],
      default: 'playground',
    },
    expires_at: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// MongoDB TTL index: automatically deletes expired shares from DB (zero permanent DB bloat)
codingSharedSnippetSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('CodingSharedSnippet', codingSharedSnippetSchema);
