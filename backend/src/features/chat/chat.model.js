import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Content
    text: { type: String, default: "" },
    type: {
      type: String,
      enum: ["text", "image", "file", "voice", "system", "emoji"],
      default: "text",
    },

    // File attachment
    fileUrl: { type: String, default: "" },
    fileName: { type: String, default: "" },
    fileSize: { type: Number, default: 0 },
    fileMimeType: { type: String, default: "" },

    // Reply threading
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },

    // Read status
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },

    // Soft delete
    deletedBySender: { type: Boolean, default: false },
    deletedByReceiver: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Indexes for efficient queries
messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, isRead: 1 });

const Message = mongoose.model("Message", messageSchema);
export default Message;
