import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Core fields
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: false },

    // OAuth
    googleId: { type: String, unique: true, sparse: true },
    githubId: { type: String, unique: true, sparse: true },

    // Profile
    title: { type: String, default: "Member" },
    bio: { type: String, default: "", maxlength: 500 },
    avatar: { type: String, default: "" },
    coverPhoto: { type: String, default: "" },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },

    // Skills
    skillsOffered: { type: [String], default: [] },
    skillsWanted: { type: [String], default: [] },
    experienceLevel: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"],
      default: "beginner",
    },
    languages: { type: [String], default: ["English"] },

    // Availability (structured schedule)
    availability: {
      timezone: { type: String, default: "UTC" },
      slots: [
        {
          day: { type: String, enum: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] },
          startTime: String, // "09:00"
          endTime: String,   // "17:00"
        },
      ],
    },

    // Social links
    socialLinks: {
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      portfolio: { type: String, default: "" },
      twitter: { type: String, default: "" },
    },

    // Resume
    resumeUrl: { type: String, default: "" },

    // Social
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // Gamification
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streak: { type: Number, default: 0 },
    lastActiveDate: { type: Date, default: Date.now },
    badges: [
      {
        name: String,
        icon: String,
        earnedAt: { type: Date, default: Date.now },
      },
    ],
    certificates: [
      {
        title: String,
        issuedAt: { type: Date, default: Date.now },
        skillName: String,
        pdfUrl: String,
      },
    ],

    // Ratings
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },

    // Role & status
    role: { type: String, enum: ["user", "admin", "moderator"], default: "user" },
    isVerified: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: false },
    isBanned: { type: Boolean, default: false },

    // Auth
    refreshToken: { type: String, default: "" },
    emailVerificationOTP: { type: String },
    emailVerificationExpiry: { type: Date },
    resetPasswordOTP: { type: String },
    resetPasswordExpiry: { type: Date },

    // Presence
    onlineStatus: { type: String, enum: ["online", "offline", "away"], default: "offline" },
    lastSeen: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.refreshToken;
        delete ret.emailVerificationOTP;
        delete ret.emailVerificationExpiry;
        delete ret.resetPasswordOTP;
        delete ret.resetPasswordExpiry;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes for search
userSchema.index({ username: "text", bio: "text", skillsOffered: "text", skillsWanted: "text" });
userSchema.index({ "rating.average": -1 });

// Virtual for follower count
userSchema.virtual("followerCount").get(function () {
  return this.followers?.length || 0;
});

userSchema.virtual("followingCount").get(function () {
  return this.following?.length || 0;
});

const User = mongoose.model("User", userSchema);
export default User;
