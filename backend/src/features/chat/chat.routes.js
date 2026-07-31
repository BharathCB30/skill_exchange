import express from "express";
import Message from "./chat.model.js";
import { verifyToken } from "../../middleware/auth.js";
import { uploadFile, getFileUrl } from "../../middleware/upload.js";

const router = express.Router();

// ─── Get chat history between two users ──────────────────────────────────────
router.get("/history/:userId/:otherUserId", async (req, res) => {
  try {
    const { userId, otherUserId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherUserId, deletedBySender: false },
        { sender: otherUserId, receiver: userId, deletedByReceiver: false },
      ],
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("replyTo", "text sender")
      .lean();

    // Return in chronological order
    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch chat history" });
  }
});

// ─── Get all conversations ──────────────────────────────────────────────────
router.get("/conversations/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Get latest message for each conversation
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { sender: { $eq: new (await import("mongoose")).default.Types.ObjectId(userId) } },
            { receiver: { $eq: new (await import("mongoose")).default.Types.ObjectId(userId) } },
          ],
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: {
            $cond: {
              if: { $eq: ["$sender", new (await import("mongoose")).default.Types.ObjectId(userId)] },
              then: "$receiver",
              else: "$sender",
            },
          },
          lastMessage: { $first: "$$ROOT" },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$receiver", new (await import("mongoose")).default.Types.ObjectId(userId)] },
                    { $eq: ["$isRead", false] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $sort: { "lastMessage.createdAt": -1 },
      },
    ]);

    // Populate user info
    const User = (await import("../users/user.model.js")).default;
    const populatedConversations = await Promise.all(
      conversations.map(async (conv) => {
        const user = await User.findById(conv._id)
          .select("username avatar title onlineStatus lastSeen")
          .lean();
        return {
          user,
          lastMessage: conv.lastMessage,
          unreadCount: conv.unreadCount,
        };
      })
    );

    res.json(populatedConversations);
  } catch (error) {
    console.error("Conversations error:", error);
    res.status(500).json({ error: "Failed to fetch conversations" });
  }
});

// ─── Mark messages as read ──────────────────────────────────────────────────
router.put("/read/:senderId/:receiverId", async (req, res) => {
  try {
    const { senderId, receiverId } = req.params;
    await Message.updateMany(
      { sender: senderId, receiver: receiverId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
    res.json({ message: "Messages marked as read" });
  } catch (error) {
    res.status(500).json({ error: "Failed to mark messages as read" });
  }
});

// ─── Upload file in chat ──────────────────────────────────────────────────
router.post("/upload", verifyToken, (req, res, next) => {
  uploadFile(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const fileUrl = getFileUrl(req, req.file.filename);
    res.json({
      fileUrl,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileMimeType: req.file.mimetype,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to upload file" });
  }
});

// ─── Get unread count ──────────────────────────────────────────────────
router.get("/unread/:userId", async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.params.userId,
      isRead: false,
    });
    res.json({ unreadCount: count });
  } catch (error) {
    res.status(500).json({ error: "Failed to get unread count" });
  }
});

export default router;
