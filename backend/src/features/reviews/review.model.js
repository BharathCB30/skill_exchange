import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    // Who wrote and who received
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reviewee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Related swap
    swap: { type: mongoose.Schema.Types.ObjectId, ref: "SwapRequest", required: true },

    // Review content
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "", maxlength: 1000 },

    // Categorized ratings
    skillRating: { type: Number, min: 1, max: 5 },
    communicationRating: { type: Number, min: 1, max: 5 },
    punctualityRating: { type: Number, min: 1, max: 5 },

    // Role in the swap
    role: { type: String, enum: ["teacher", "student"], required: true },

    // Skill that was exchanged
    skillName: { type: String, required: true },

    // Moderation
    isApproved: { type: Boolean, default: true },
    isFlagged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// One review per user per swap
reviewSchema.index({ reviewer: 1, swap: 1 }, { unique: true });
reviewSchema.index({ reviewee: 1, createdAt: -1 });

const Review = mongoose.model("Review", reviewSchema);
export default Review;
