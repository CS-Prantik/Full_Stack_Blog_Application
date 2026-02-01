const express = require('express');
const router = express.Router();
const Draft = require("../Models/draftschema");
const Post = require("../Models/postschema");
const User = require("../Models/models");
const authMiddleware = require("../OAUTH/auth");

// Import to Drafts
router.post("/import", authMiddleware, async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ message: "URL is required" });

    const response = await fetch(url);
    const html = await response.text();
    let titleMatch = html.match(/<title>(.*?)<\/title>/i);
    let title = titleMatch ? titleMatch[1] : url;

    // Fix for Cloudflare "Just a moment" or generic titles
    if (title.includes("Just a moment") || title.toLowerCase().includes("captcha")) {
        title = "Imported Story";
    }

    const draft = new Draft({
      title,
      content: `Imported from ${url}\n\n[Content import is limited]`,
      author: req.user.id,
      importUrl: url,
      tags: []
    });

    await draft.save();
    return res.status(201).json(draft);
  } catch (err) {
    console.error("Import failed:", err);
    return res.status(500).json({ message: "Import failed" });
  }
});

// Get User Drafts
router.get("/", authMiddleware, async (req, res) => {
  try {
    const drafts = await Draft.find({ author: req.user.id }).sort({ createdAt: -1 });
    res.json(drafts);
  } catch (err) {
    res.status(500).json({ message: "Fetch failed" });
  }
});

// Get Published Stories
router.get("/published", authMiddleware, async (req, res) => {
  try {
    const stories = await Post.find({ author: req.user.id, type: 'story' }).sort({ createdAt: -1 });
    res.json(stories);
  } catch (err) {
    res.status(500).json({ message: "Fetch failed" });
  }
});

// Publish Draft -> Post
router.post("/:id/publish", authMiddleware, async (req, res) => {
  try {
    const draft = await Draft.findById(req.params.id);
    if (!draft) return res.status(404).json({ message: "Draft not found" });
    
    // Create Post from Draft
    const post = new Post({
      title: draft.title,
      content: draft.content,
      tags: draft.tags,
      author: req.user.id,
      type: 'story'
    });
    
    await post.save();
    
    // Delete Draft
    await Draft.findByIdAndDelete(req.params.id);
    
    // Update stats
    await User.findByIdAndUpdate(req.user.id, { $inc: { "stats.totalCreated": 1 } });
    
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Publish failed" });
  }
});

// Delete Draft
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Draft.findByIdAndDelete(req.params.id);
    res.json({ message: "Draft deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
});

module.exports = router;