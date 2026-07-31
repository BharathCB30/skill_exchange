import express from "express";
import User from "../users/user.model.js";
import { verifyToken } from "../../middleware/auth.js";

const router = express.Router();

// ─── Smart Skill Matching Algorithm ──────────────────────────────────────────
router.get("/matches", verifyToken, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) return res.status(404).json({ message: "User not found" });

    const allUsers = await User.find({
      _id: { $ne: currentUser._id },
      isBanned: { $ne: true },
    }).select("-password -refreshToken").lean();

    const matches = allUsers.map(u => {
      let score = 0;

      // 1. Direct match: They offer what I want
      const wantMatches = currentUser.skillsWanted.filter(s =>
        u.skillsOffered.some(o => o.toLowerCase().includes(s.toLowerCase()))
      );
      score += wantMatches.length * 40;

      // 2. Mutual match: I offer what they want
      const offerMatches = currentUser.skillsOffered.filter(s =>
        u.skillsWanted.some(w => w.toLowerCase().includes(s.toLowerCase()))
      );
      score += offerMatches.length * 40;

      // 3. Rating bonus
      if (u.rating?.average) {
        score += (u.rating.average / 5) * 15;
      }

      // 4. Verification bonus
      if (u.isVerified) score += 5;

      const matchPercentage = Math.min(99, Math.max(20, Math.round(score)));

      return {
        user: u,
        matchPercentage,
        commonSkills: {
          theyCanTeachYou: wantMatches,
          youCanTeachThem: offerMatches,
        },
      };
    });

    // Sort by highest match percentage
    matches.sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.json(matches.slice(0, 10));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── AI Chatbot Assistant Endpoint ──────────────────────────────────────────
router.post("/chatbot", async (req, res) => {
  try {
    const { message, context } = req.body;
    if (!message) return res.status(400).json({ message: "Message is required" });

    const msgLower = message.toLowerCase();
    let reply = "";

    if (msgLower.includes("how") && msgLower.includes("swap")) {
      reply = "To start a skill swap: 1. Go to Explore 2. Find a mentor 3. Click 'Request Swap' and select the skills you want to exchange!";
    } else if (msgLower.includes("price") || msgLower.includes("free") || msgLower.includes("cost")) {
      reply = "SkillSwap is 100% free for peer-to-peer skill exchange! We also offer optional Premium memberships for featured listings and badges.";
    } else if (msgLower.includes("react") || msgLower.includes("python") || msgLower.includes("design") || msgLower.includes("roadmap")) {
      reply = `Here is a recommended learning path for ${message}: 1. Master Core Fundamentals 2. Build 3 hands-on projects 3. Exchange skills with a mentor on SkillSwap to get feedback!`;
    } else if (msgLower.includes("profile") || msgLower.includes("improve")) {
      reply = "To make your profile stand out: Add at least 3 skills you can teach, write a bio, upload a clear profile photo, and complete a few 5-star swaps!";
    } else {
      reply = "I'm your SkillSwap AI Assistant! I can help you with skill roadmaps, platform features, profile optimization, or finding the best mentors. What would you like to know?";
    }

    res.json({ reply, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
