import express from "express";
import User from "../users/user.model.js";
import SwapRequest from "../swaps/swap.model.js";
import Review from "../reviews/review.model.js";
import { verifyToken, requireRole } from "../../middleware/auth.js";

const router = express.Router();

// Admin middleware requirement
router.use(verifyToken);
router.use(requireRole("admin"));

// ─── Admin Analytics Dashboard Overview ──────────────────────────────────────────
router.get("/analytics", async (req, res) => {
  try {
    const [totalUsers, totalSwaps, completedSwaps, totalReviews, premiumUsers, bannedUsers] = await Promise.all([
      User.countDocuments({}),
      SwapRequest.countDocuments({}),
      SwapRequest.countDocuments({ status: "completed" }),
      Review.countDocuments({}),
      User.countDocuments({ isPremium: true }),
      User.countDocuments({ isBanned: true }),
    ]);

    // Aggregate popular skills offered
    const skillStats = await User.aggregate([
      { $unwind: "$skillsOffered" },
      { $group: { _id: "$skillsOffered", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);

    res.json({
      analytics: {
        totalUsers,
        totalSwaps,
        completedSwaps,
        totalReviews,
        premiumUsers,
        bannedUsers,
      },
      popularSkills: skillStats.map(s => ({ skill: s._id, count: s.count })),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Manage Users (List, Filter, Ban/Unban, Verify) ──────────────────────────
router.get("/users", async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const users = await User.find(query)
      .select("-password -refreshToken")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Ban / Unban User ──────────────────────────────────────────
router.put("/users/:id/ban", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isBanned = !user.isBanned;
    await user.save();

    res.json({ message: `User ${user.isBanned ? "banned" : "unbanned"} successfully`, isBanned: user.isBanned });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Verify Mentor ──────────────────────────────────────────
router.put("/users/:id/verify", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isVerified = !user.isVerified;
    await user.save();

    res.json({ message: `Mentor ${user.isVerified ? "verified" : "unverified"}`, isVerified: user.isVerified });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
