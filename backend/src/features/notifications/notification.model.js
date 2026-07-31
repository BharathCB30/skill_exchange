import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    type: {
      type: String,
      enum: [
        "swap_request", "swap_accepted", "swap_declined", "swap_scheduled",
        "swap_completed", "message", "review", "badge_earned",
        "level_up", "follow", "system", "meeting_reminder",
      ],
      required: true,
    },

    title: { type: String, required: true },
    message: { type: String, required: true },

    // Navigation link
    link: { type: String, default: "" },

    // Extra data (flexible JSON)
    data: { type: mongoose.Schema.Types.Mixed, default: {} },

    // Actor (who triggered the notification)
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Read status
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
  },
  { timestamps: true }
);

// Indexes
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ user: 1, createdAt: -1 });

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
