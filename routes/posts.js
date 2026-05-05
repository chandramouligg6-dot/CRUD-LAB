const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

// ─────────────────────────────────────────────
// CREATE — POST /api/posts
// Creates a new post in the database
// ─────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    // Validation — title and content are required
    if (!req.body.title || !req.body.content || !req.body.author) {
      return res.status(400).json({ message: 'Title, content and author are required' });
    }

    // Create a new Post document using the data from request body
    const post = new Post({
      title: req.body.title,
      content: req.body.content,
      author: req.body.author,
      status: req.body.status || 'draft',
      tags: req.body.tags || []
    });

    // .save() actually stores it in MongoDB
    const savedPost = await post.save();

    res.status(201).json({
      message: '✅ Post created successfully',
      post: savedPost
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─────────────────────────────────────────────
// READ ALL — GET /api/posts
// Returns all posts from the database
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    // .find() with no arguments returns ALL documents
    // -__v hides the version field MongoDB adds automatically
    const posts = await Post.find().select('-__v');

    res.json({
      message: '✅ Posts fetched successfully',
      count: posts.length,
      posts: posts
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─────────────────────────────────────────────
// READ ONE — GET /api/posts/:id
// Returns a single post by its MongoDB ID
// ─────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    // .findById() finds a document by its _id field
    const post = await Post.findById(req.params.id).select('-__v');

    // If no post found with that ID
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json({
      message: '✅ Post fetched successfully',
      post: post
    });

  } catch (error) {
    // This catches invalid ID format errors too
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─────────────────────────────────────────────
// UPDATE — PUT /api/posts/:id
// Updates an existing post by its ID
// ─────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    // findByIdAndUpdate() finds AND updates in one step
    // { new: true } returns the UPDATED document, not the old one
    // { runValidators: true } makes sure schema rules still apply
    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        content: req.body.content,
        author: req.body.author,
        status: req.body.status,
        tags: req.body.tags
      },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!updatedPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json({
      message: '✅ Post updated successfully',
      post: updatedPost
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─────────────────────────────────────────────
// DELETE — DELETE /api/posts/:id
// Deletes a post by its ID
// ─────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    // findByIdAndDelete() finds AND deletes in one step
    const deletedPost = await Post.findByIdAndDelete(req.params.id);

    if (!deletedPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json({
      message: '✅ Post deleted successfully',
      deletedPost: deletedPost
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─────────────────────────────────────────────
// BONUS — GET /api/posts/status/:status
// Filter posts by status (draft or published)
// ─────────────────────────────────────────────
router.get('/filter/:status', async (req, res) => {
  try {
    // .find() with a condition filters documents
    const posts = await Post.find({ status: req.params.status }).select('-__v');

    res.json({
      message: `✅ ${req.params.status} posts fetched`,
      count: posts.length,
      posts: posts
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;