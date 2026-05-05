const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    // Title of the blog post
    title: {
      type: String,
      required: true,
      trim: true
    },

    // Content/body of the post
    content: {
      type: String,
      required: true
    },

    // Author name
    author: {
      type: String,
      required: true,
      trim: true
    },

    // Post status
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft'
    },

    // Tags array
    tags: {
      type: [String],
      default: []
    }
  },
  {
    // Auto adds createdAt and updatedAt
    timestamps: true
  }
);

module.exports = mongoose.model('Post', postSchema);