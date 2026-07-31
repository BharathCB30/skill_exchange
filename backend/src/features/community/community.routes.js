import express from "express";
import CommunityPost from "./community.model.js";
import User from "../users/user.model.js";
import { verifyToken, optionalAuth } from "../../middleware/auth.js";

const router = express.Router();

// ─── Get all posts ──────────────────────────────────────────
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { category, type, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (category && category !== "All") query.category = category;
    if (type) query.type = type;
    if (search) query.$text = { $search: search };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const posts = await CommunityPost.find(query)
      .populate("author", "username avatar title level")
      .populate("comments.author", "username avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Create post ──────────────────────────────────────────
router.post("/", verifyToken, async (req, res) => {
  try {
    const { title, content, category, type, tags } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const newPost = new CommunityPost({
      author: req.user.id,
      title,
      content,
      category: category || "General",
      type: type || "discussion",
      tags: tags || [],
    });
    await newPost.save();

    // Reward XP for community contribution
    await User.findByIdAndUpdate(req.user.id, { $inc: { xp: 15 } });

    await newPost.populate("author", "username avatar title level");
    res.status(201).json(newPost);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Upvote post ──────────────────────────────────────────
router.post("/:id/upvote", verifyToken, async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const index = post.upvotes.indexOf(req.user.id);
    if (index === -1) {
      post.upvotes.push(req.user.id);
    } else {
      post.upvotes.splice(index, 1);
    }

    await post.save();
    res.json({ upvotesCount: post.upvotes.length, isUpvoted: index === -1 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Comment on post ──────────────────────────────────────────
router.post("/:id/comment", verifyToken, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Comment text required" });

    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.push({
      author: req.user.id,
      text,
    });
    await post.save();

    await post.populate("comments.author", "username avatar");
    res.json(post.comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
