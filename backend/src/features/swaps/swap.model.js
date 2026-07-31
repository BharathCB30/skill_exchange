import mongoose from "mongoose";

const swapRequestSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    skillOffered: { type: String, required: true },
    skillWanted: { type: String, required: true },

    message: { type: String, default: "" },
    negotiationNotes: { type: String, default: "" },

    status: {
      type: String,
      enum: ["pending", "accepted", "declined", "scheduled", "in_progress", "completed", "reviewed", "cancelled"],
      default: "pending",
    },

    // Scheduling
    scheduledAt: { type: Date },
    scheduledDuration: { type: Number, default: 60 }, // minutes
    completedAt: { type: Date },

    // Meeting
    meetingLink: { type: String, default: "" },
    meetingType: { type: String, enum: ["jitsi", "zoom", "google_meet", "custom"], default: "jitsi" },
    meetingRoomId: { type: String, default: "" },

    // Session details
    sessionNotes: { type: String, default: "" },
    recordingUrl: { type: String, default: "" },
    attendanceConfirmed: {
      sender: { type: Boolean, default: false },
      receiver: { type: Boolean, default: false },
    },

    // Reviews (references to Review model)
    senderReview: { type: mongoose.Schema.Types.ObjectId, ref: "Review" },
    receiverReview: { type: mongoose.Schema.Types.ObjectId, ref: "Review" },
  },
  { timestamps: true }
);

// Indexes
swapRequestSchema.index({ sender: 1, status: 1 });
swapRequestSchema.index({ receiver: 1, status: 1 });
swapRequestSchema.index({ status: 1, scheduledAt: 1 });

const SwapRequest = mongoose.model("SwapRequest", swapRequestSchema);
export default SwapRequest;
