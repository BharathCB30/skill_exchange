import express from "express";
import bcrypt from "bcryptjs";
import User from "../users/user.model.js";
import { verifyToken, generateTokens, verifyRefreshToken } from "../../middleware/auth.js";
import { sendMail, generateOTP, sendOTPEmail } from "../../services/mail.service.js";
import { uploadAvatar, getFileUrl } from "../../middleware/upload.js";
import passport from "../../config/passport.js";
import env from "../../config/env.js";

const router = express.Router();

// ─── Register ──────────────────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, title, skillsOffered, skillsWanted } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Username, email, and password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const newUser = new User({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      title: title || "Member",
      skillsOffered: skillsOffered || [],
      skillsWanted: skillsWanted || [],
      emailVerificationOTP: otp,
      emailVerificationExpiry: otpExpiry,
    });
    await newUser.save();

    // Send verification OTP (non-blocking)
    sendOTPEmail(email, otp, "verification").catch(() => {});

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(newUser);
    newUser.refreshToken = refreshToken;
    await newUser.save();

    res.status(201).json({
      message: "Registration successful!",
      token: accessToken,
      refreshToken,
      user: {
        id: newUser._id,
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        title: newUser.title,
        avatar: newUser.avatar,
        skillsOffered: newUser.skillsOffered,
        skillsWanted: newUser.skillsWanted,
        isEmailVerified: newUser.isEmailVerified,
        xp: newUser.xp,
        level: newUser.level,
        streak: newUser.streak,
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: err.message || "Registration failed" });
  }
});

// ─── Login ──────────────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (user.isBanned) {
      return res.status(403).json({ message: "Your account has been suspended" });
    }

    if (!user.password) {
      return res.status(400).json({ message: "Please login with Google or GitHub" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const { accessToken, refreshToken } = generateTokens(user);
    user.refreshToken = refreshToken;
    user.lastSeen = new Date();
    await user.save();

    // Send login notification (non-blocking)
    sendMail({
      to: user.email,
      subject: "Login Notification — SkillExchange",
      text: `Hi ${user.username},\n\nYour account was just accessed. If this was you, you can safely ignore this email.`,
    }).catch(() => {});

    res.status(200).json({
      message: "Login successful",
      token: accessToken,
      refreshToken,
      user: {
        id: user._id,
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        title: user.title,
        bio: user.bio,
        location: user.location,
        avatar: user.avatar,
        skillsOffered: user.skillsOffered,
        skillsWanted: user.skillsWanted,
        isEmailVerified: user.isEmailVerified,
        isPremium: user.isPremium,
        xp: user.xp,
        level: user.level,
        streak: user.streak,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: err.message || "Login failed" });
  }
});

// ─── Refresh Token ──────────────────────────────────────────────────
router.post("/refresh-token", async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token required" });
    }

    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const tokens = generateTokens(user);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    res.json({
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Verify Email OTP ──────────────────────────────────────────────────
router.post("/verify-email", verifyToken, async (req, res) => {
  try {
    const { otp } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isEmailVerified) return res.status(400).json({ message: "Email already verified" });

    if (!user.emailVerificationOTP || user.emailVerificationExpiry < new Date()) {
      return res.status(400).json({ message: "OTP expired. Please request a new one." });
    }

    if (user.emailVerificationOTP !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    user.isEmailVerified = true;
    user.emailVerificationOTP = undefined;
    user.emailVerificationExpiry = undefined;
    user.xp += 50; // Reward for verifying email
    await user.save();

    res.json({ message: "Email verified successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Resend Verification OTP ──────────────────────────────────────────────────
router.post("/resend-otp", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isEmailVerified) return res.status(400).json({ message: "Email already verified" });

    const otp = generateOTP();
    user.emailVerificationOTP = otp;
    user.emailVerificationExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOTPEmail(user.email, otp, "verification");
    res.json({ message: "OTP sent to your email" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Forgot Password ──────────────────────────────────────────────────
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });

    if (!user) {
      return res.json({ message: "If an account exists, an OTP has been sent" });
    }

    const otp = generateOTP();
    user.resetPasswordOTP = otp;
    user.resetPasswordExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOTPEmail(email, otp, "reset");
    res.json({ message: "If an account exists, an OTP has been sent" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Reset Password ──────────────────────────────────────────────────
router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, OTP, and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Invalid request" });
    }

    if (!user.resetPasswordOTP || user.resetPasswordExpiry < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    if (user.resetPasswordOTP !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Google OAuth ──────────────────────────────────────────────────
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: "/login" }),
  (req, res) => {
    const { accessToken, refreshToken } = generateTokens(req.user);
    req.user.refreshToken = refreshToken;
    req.user.save().catch(() => {});

    const userData = encodeURIComponent(JSON.stringify({
      id: req.user._id,
      _id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
      avatar: req.user.avatar,
      isEmailVerified: req.user.isEmailVerified,
    }));
    res.redirect(`${env.FRONTEND_URL}/login-success?token=${accessToken}&refreshToken=${refreshToken}&user=${userData}`);
  }
);

// ─── GitHub OAuth ──────────────────────────────────────────────────
router.get("/github", passport.authenticate("github", { scope: ["user:email"] }));

router.get(
  "/github/callback",
  passport.authenticate("github", { session: false, failureRedirect: "/login" }),
  (req, res) => {
    const { accessToken, refreshToken } = generateTokens(req.user);
    req.user.refreshToken = refreshToken;
    req.user.save().catch(() => {});

    const userData = encodeURIComponent(JSON.stringify({
      id: req.user._id,
      _id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
      avatar: req.user.avatar,
      isEmailVerified: req.user.isEmailVerified,
    }));
    res.redirect(`${env.FRONTEND_URL}/login-success?token=${accessToken}&refreshToken=${refreshToken}&user=${userData}`);
  }
);

// ─── Get Current User Profile ──────────────────────────────────────────────────
router.get("/profile", verifyToken, async (req, res) => {
  try {
    let user = await User.findById(req.user.id).select("-password -refreshToken -emailVerificationOTP -resetPasswordOTP").lean();
    if (!user && req.user.email) {
      user = await User.findOne({ email: req.user.email.toLowerCase() }).select("-password -refreshToken -emailVerificationOTP -resetPasswordOTP").lean();
    }
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ ...user, id: user._id, _id: user._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Update Profile Alias (PUT /api/auth/profile) ───────────────────────────
router.put("/profile", verifyToken, (req, res, next) => {
  uploadAvatar(req, res, (err) => {
    if (err) console.warn("Avatar upload warning:", err.message);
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
    } = req.body;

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

    if (username) user.username = username;
    if (title !== undefined) user.title = title;
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;
    if (phone !== undefined) user.phone = phone;
    if (experienceLevel) user.experienceLevel = experienceLevel;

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

// ─── Get All Profiles (for explore) ──────────────────────────────────────────────────
router.get("/profiles", verifyToken, async (req, res) => {
  try {
    const users = await User.find({ isBanned: { $ne: true } })
      .select("-password -refreshToken -emailVerificationOTP -resetPasswordOTP")
      .lean();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Logout ──────────────────────────────────────────────────
router.post("/logout", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      user.refreshToken = "";
      user.onlineStatus = "offline";
      user.lastSeen = new Date();
      await user.save();
    }
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
