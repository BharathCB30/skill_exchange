import express from "express";
import SwapRequest from "./swap.model.js";
import User from "../users/user.model.js";
import { verifyToken } from "../../middleware/auth.js";
import createNotification from "../../services/notification.service.js";

const router = express.Router();

// ─── Create swap request ──────────────────────────────────────────────────
router.post("/request", verifyToken, async (req, res) => {
  try {
    const { receiverId, skillOffered, skillWanted, message } = req.body;
    const senderId = req.user.id;

    if (!receiverId) {
      return res.status(400).json({ message: "Receiver ID is required" });
    }

    if (senderId.toString() === receiverId.toString()) {
      return res.status(400).json({ message: "Cannot request a swap with yourself" });
    }

    if (!skillOffered || !skillWanted) {
      return res.status(400).json({ message: "Skills offered and wanted are required" });
    }

    // Check for duplicate pending request
    const existing = await SwapRequest.findOne({
      sender: senderId,
      receiver: receiverId,
      status: "pending",
    });
    if (existing) {
      return res.status(400).json({ message: "You already have a pending request with this user" });
    }

    const newRequest = new SwapRequest({
      sender: senderId,
      receiver: receiverId,
      skillOffered,
      skillWanted,
      message: message || "",
    });
    await newRequest.save();

    // Get sender info for notification
    try {
      const sender = await User.findById(senderId).select("username avatar");
      const senderName = sender?.username || "A learner";

      createNotification(req.app.get("io"), {
        user: receiverId,
        type: "swap_request",
        title: "New Swap Request",
        message: `${senderName} wants to exchange ${skillOffered} for ${skillWanted}`,
        link: `/dashboard?tab=swaps`,
        actor: senderId,
        data: { swapId: newRequest._id },
      });
    } catch (notifErr) {
      console.error("Notification trigger error:", notifErr);
    }

    // Populate and return
    await newRequest.populate("sender", "username email title avatar");
    await newRequest.populate("receiver", "username email title avatar");

    res.status(201).json({ message: "Swap request sent successfully", request: newRequest });
  } catch (err) {
    console.error("Swap request error:", err);
    res.status(500).json({ message: err.message || "Failed to process swap request" });
  }
});

// ─── Get my requests (sent + received) ──────────────────────────────────────
router.get("/my-requests", verifyToken, async (req, res) => {
  try {
    const { status, type } = req.query;
    const query = {
      $or: [{ sender: req.user.id }, { receiver: req.user.id }],
    };

    if (status) query.status = status;

    if (type === "sent") {
      delete query.$or;
      query.sender = req.user.id;
    } else if (type === "received") {
      delete query.$or;
      query.receiver = req.user.id;
    }

    const requests = await SwapRequest.find(query)
      .populate("sender", "username email title avatar rating")
      .populate("receiver", "username email title avatar rating")
      .sort({ createdAt: -1 })
      .lean();

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Get single swap detail ──────────────────────────────────────────────────
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const swap = await SwapRequest.findById(req.params.id)
      .populate("sender", "username email title avatar rating skillsOffered")
      .populate("receiver", "username email title avatar rating skillsOffered")
      .populate("senderReview")
      .populate("receiverReview")
      .lean();

    if (!swap) return res.status(404).json({ message: "Swap not found" });

    // Only participants can view
    if (swap.sender._id.toString() !== req.user.id && swap.receiver._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json(swap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Update swap status ──────────────────────────────────────────────────
router.put("/status/:id", verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    const swap = await SwapRequest.findById(req.params.id);

    if (!swap) return res.status(404).json({ message: "Swap not found" });

    // Only receiver can accept/decline
    if (["accepted", "declined"].includes(status) && swap.receiver.toString() !== req.user.id) {
      return res.status(403).json({ message: "Only the receiver can accept or decline" });
    }

    // Either participant can cancel
    if (status === "cancelled") {
      const isParticipant = swap.sender.toString() === req.user.id || swap.receiver.toString() === req.user.id;
      if (!isParticipant) {
        return res.status(403).json({ message: "Not authorized" });
      }
    }

    swap.status = status;
    if (status === "completed") {
      swap.completedAt = new Date();
    }

    await swap.save();

    // Send notification to the other party
    try {
      const otherUserId = swap.sender.toString() === req.user.id
        ? swap.receiver.toString()
        : swap.sender.toString();

      const statusMessages = {
        accepted: "accepted your swap request",
        declined: "declined your swap request",
        scheduled: "scheduled the session",
        completed: "marked the session as completed",
        cancelled: "cancelled the swap",
      };

      if (statusMessages[status]) {
        const actor = await User.findById(req.user.id).select("username");
        createNotification(req.app.get("io"), {
          user: otherUserId,
          type: `swap_${status}`,
          title: `Swap ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          message: `${actor?.username || "Partner"} ${statusMessages[status]}`,
          link: `/dashboard?tab=swaps`,
          actor: req.user.id,
          data: { swapId: swap._id },
        });
      }
    } catch (e) { /* ignore notification errors */ }

    res.json({ message: `Swap ${status}`, request: swap });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Schedule session ──────────────────────────────────────────────────
router.put("/schedule/:id", verifyToken, async (req, res) => {
  try {
    const { scheduledAt, duration, meetingType } = req.body;
    const swap = await SwapRequest.findById(req.params.id);

    if (!swap) return res.status(404).json({ message: "Swap not found" });
    if (swap.status !== "accepted") {
      return res.status(400).json({ message: "Swap must be accepted before scheduling" });
    }

    const isParticipant = swap.sender.toString() === req.user.id || swap.receiver.toString() === req.user.id;
    if (!isParticipant) {
      return res.status(403).json({ message: "Not authorized" });
    }

    swap.scheduledAt = new Date(scheduledAt);
    swap.scheduledDuration = duration || 60;
    swap.meetingType = meetingType || "jitsi";
    swap.status = "scheduled";

    // Generate Jitsi meeting room ID
    if (swap.meetingType === "jitsi") {
      const roomId = `skillexchange-${swap._id.toString().slice(-8)}-${Date.now().toString(36)}`;
      swap.meetingRoomId = roomId;
      swap.meetingLink = `https://meet.jit.si/${roomId}`;
    }

    await swap.save();

    res.json({ message: "Session scheduled", request: swap });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Dashboard stats ──────────────────────────────────────────────────
router.get("/stats/dashboard", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [totalSent, totalReceived, pending, accepted, completed, upcoming] = await Promise.all([
      SwapRequest.countDocuments({ sender: userId }),
      SwapRequest.countDocuments({ receiver: userId }),
      SwapRequest.countDocuments({ $or: [{ sender: userId }, { receiver: userId }], status: "pending" }),
      SwapRequest.countDocuments({ $or: [{ sender: userId }, { receiver: userId }], status: "accepted" }),
      SwapRequest.countDocuments({ $or: [{ sender: userId }, { receiver: userId }], status: "completed" }),
      SwapRequest.find({
        $or: [{ sender: userId }, { receiver: userId }],
        status: "scheduled",
        scheduledAt: { $gte: new Date() },
      }).populate("sender receiver", "username avatar").sort({ scheduledAt: 1 }).limit(5).lean(),
    ]);

    res.json({
      totalSwaps: totalSent + totalReceived,
      pending,
      accepted,
      completed,
      upcoming,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
