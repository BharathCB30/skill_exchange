import express from "express";
import User from "./user.model.js";
import { verifyToken } from "../../middleware/auth.js";
import { uploadAvatar, uploadCover, getFileUrl } from "../../middleware/upload.js";
import createNotification from "../../services/notification.service.js";

const router = express.Router();

// ─── Get all users (public, for explore) ──────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const { search, skill, experience, page = 1, limit = 20 } = req.query;
    const query = { isBanned: { $ne: true } };

    if (search) {
      query.$text = { $search: search };
    }

    if (skill) {
      query.$or = [
        { skillsOffered: { $regex: skill, $options: "i" } },
        { skillsWanted: { $regex: skill, $options: "i" } },
      ];
    }

    if (experience) {
      query.experienceLevel = experience;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const users = await User.find(query)
      .select("-password -refreshToken -emailVerificationOTP -resetPasswordOTP")
      .sort({ "rating.average": -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Update profile (MUST BE DECLARED BEFORE /:id ROUTE) ──────────────────────
router.put("/profile", verifyToken, (req, res, next) => {
  uploadAvatar(req, res, (err) => {
    if (err) {
      console.warn("Avatar upload warning:", err.message);
    }
    next();
  });
}, async (req, res) => {
  try {
    let user = await User.findById(req.user.id);
    if (!user && req.user.email) {
      user = await User.findOne({ email: req.user.email.toLowerCase() });
    }

    if (!user) {
      return res.status(404).json({ message: "User account not found in database. Please log in or sign up again." });
    }

    let {
      username, title, bio, location, phone,
      skillsOffered, skillsWanted,
      experienceLevel, languages,
      socialLinks, avatarUrl,
      availability,
    } = req.body;

    // Helper to safely parse strings or return object
    const parseJSON = (val) => {
      if (typeof val === "string") {
        try { return JSON.parse(val); } catch { return val; }
      }
      return val;
    };

    if (skillsOffered !== undefined) user.skillsOffered = parseJSON(skillsOffered) || [];
    if (skillsWanted !== undefined) user.skillsWanted = parseJSON(skillsWanted) || [];
    if (languages !== undefined) user.languages = parseJSON(languages);
    if (socialLinks !== undefined) user.socialLinks = { ...user.socialLinks, ...parseJSON(socialLinks) };
    if (availability !== undefined) user.availability = parseJSON(availability);

    if (username) user.username = username;
    if (title !== undefined) user.title = title;
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;
    if (phone !== undefined) user.phone = phone;
    if (experienceLevel) user.experienceLevel = experienceLevel;

    // Handle avatar file or avatar URL
    if (req.file) {
      user.avatar = getFileUrl(req, req.file.filename);
    } else if (avatarUrl) {
      user.avatar = avatarUrl;
    }

    await user.save();

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        _id: user._id,
        username: user.username,
        email: user.email,
        title: user.title,
        bio: user.bio,
        location: user.location,
        phone: user.phone,
        avatar: user.avatar,
        experienceLevel: user.experienceLevel,
        skillsOffered: user.skillsOffered,
        skillsWanted: user.skillsWanted,
        socialLinks: user.socialLinks,
        rating: user.rating,
        xp: user.xp,
        level: user.level,
        streak: user.streak,
        isVerified: user.isVerified,
        isPremium: user.isPremium,
      },
    });
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ message: err.message || "Internal server error" });
  }
});

// ─── Update cover photo ──────────────────────────────────────────────────
router.put("/cover-photo", verifyToken, (req, res, next) => {
  uploadCover(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
}, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (req.file) {
      user.coverPhoto = getFileUrl(req, req.file.filename);
      await user.save();
    }

    res.json({ message: "Cover photo updated", coverPhoto: user.coverPhoto });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Get user by ID (public profile) ──────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password -refreshToken -emailVerificationOTP -resetPasswordOTP")
      .populate("followers", "username avatar title")
      .populate("following", "username avatar title")
      .lean();

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Follow / Unfollow ──────────────────────────────────────────────────
router.post("/:id/follow", verifyToken, async (req, res) => {
  try {
    if (req.user.id === req.params.id) {
      return res.status(400).json({ message: "Cannot follow yourself" });
    }

    const [currentUser, targetUser] = await Promise.all([
      User.findById(req.user.id),
      User.findById(req.params.id),
    ]);

    if (!targetUser) return res.status(404).json({ message: "User not found" });

    const isFollowing = currentUser.following.includes(targetUser._id);

    if (isFollowing) {
      currentUser.following.pull(targetUser._id);
      targetUser.followers.pull(currentUser._id);
    } else {
      currentUser.following.push(targetUser._id);
      targetUser.followers.push(currentUser._id);

      // Send notification
      createNotification(req.app.get("io"), {
        user: targetUser._id,
        type: "follow",
        title: "New Follower",
        message: `${currentUser.username} started following you`,
        link: `/user/${currentUser._id}`,
        actor: currentUser._id,
      });
    }

    await Promise.all([currentUser.save(), targetUser.save()]);

    res.json({
      message: isFollowing ? "Unfollowed" : "Following",
      isFollowing: !isFollowing,
      followerCount: targetUser.followers.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Get user stats (for dashboard) ──────────────────────────────────────────────────
router.get("/:id/stats", async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("xp level streak rating badges certificates followers following")
      .lean();

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      xp: user.xp,
      level: user.level,
      streak: user.streak,
      rating: user.rating,
      badgeCount: user.badges?.length || 0,
      certificateCount: user.certificates?.length || 0,
      followerCount: user.followers?.length || 0,
      followingCount: user.following?.length || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
