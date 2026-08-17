const mongoose = require('mongoose');

const memorySchema = new mongoose.Schema({
  type: {
    type: String,
    required: true
  },

  topic: {
    type: String,
    required: true
  },

  content: {
    type: String,
    required: true
  },

  importance: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },

  tags: {
    type: [String],
    default: []
  },

  source: {
    type: String,
    required: true
  },

  created_at: {
    type: Date,
    default: Date.now
  }
});



module.exports = mongoose.model('Memory', memorySchema);