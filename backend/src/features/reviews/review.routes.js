import express from "express";
import Review from "./review.model.js";
import SwapRequest from "../swaps/swap.model.js";
import User from "../users/user.model.js";
import { verifyToken } from "../../middleware/auth.js";
import createNotification from "../../services/notification.service.js";

const router = express.Router();

// ─── Create a Review for a Swap ──────────────────────────────────────────────
router.post("/", verifyToken, async (req, res) => {
  try {
    const { swapId, revieweeId, rating, comment, skillRating, communicationRating, punctualityRating, role, skillName } = req.body;
    const reviewerId = req.user.id;

    if (!swapId || !revieweeId || !rating) {
      return res.status(400).json({ message: "Swap ID, reviewee ID, and rating are required" });
    }

    const swap = await SwapRequest.findById(swapId);
    if (!swap) return res.status(404).json({ message: "Swap not found" });

    // Check if user already reviewed this swap
    const existing = await Review.findOne({ reviewer: reviewerId, swap: swapId });
    if (existing) {
      return res.status(400).json({ message: "You have already reviewed this swap" });
    }

    const newReview = new Review({
      reviewer: reviewerId,
      reviewee: revieweeId,
      swap: swapId,
      rating: Number(rating),
      comment: comment || "",
      skillRating: skillRating ? Number(skillRating) : Number(rating),
      communicationRating: communicationRating ? Number(communicationRating) : Number(rating),
      punctualityRating: punctualityRating ? Number(punctualityRating) : Number(rating),
      role: role || "student",
      skillName: skillName || swap.skillWanted || "Skill",
    });
    await newReview.save();

    // Link review to swap
    if (swap.sender.toString() === reviewerId) {
      swap.senderReview = newReview._id;
    } else {
      swap.receiverReview = newReview._id;
    }

    // Mark swap as reviewed if both or one reviewed
    swap.status = "reviewed";
    await swap.save();

    // Update reviewee rating stats
    const allReviews = await Review.find({ reviewee: revieweeId, isApproved: true });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    const reviewee = await User.findById(revieweeId);
    if (reviewee) {
      reviewee.rating = {
        average: Number(avgRating.toFixed(2)),
        count: allReviews.length,
      };
      // Award XP for getting a 5-star review
      if (Number(rating) === 5) {
        reviewee.xp += 100;
      } else {
        reviewee.xp += 30;
      }
      await reviewee.save();
    }

    // Award XP to reviewer for completing a review
    const reviewer = await User.findById(reviewerId);
    if (reviewer) {
      reviewer.xp += 25;
      await reviewer.save();
    }

    // Notify reviewee
    createNotification(req.app.get("io"), {
      user: revieweeId,
      type: "review",
      title: "New Review Received",
      message: `${reviewer?.username || "A partner"} left you a ${rating}-star review!`,
      link: `/user/${revieweeId}`,
      actor: reviewerId,
    });

    res.status(201).json({ message: "Review submitted successfully", review: newReview });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Get Reviews for a User ──────────────────────────────────────────────
router.get("/user/:userId", async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId, isApproved: true })
      .populate("reviewer", "username avatar title")
      .sort({ createdAt: -1 })
      .lean();

    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
