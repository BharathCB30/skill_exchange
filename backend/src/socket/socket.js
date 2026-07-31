import { Server } from "socket.io";
import Message from "../features/chat/chat.model.js";
import User from "../features/users/user.model.js";
import env from "../config/env.js";

const onlineUsers = new Map(); // userId -> Set of socketIds

const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.ALLOWED_ORIGINS,
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // ─── User joins their room ──────────────────────────────
    socket.on("join", async (userId) => {
      if (!userId) return;

      socket.userId = userId;
      socket.join(userId);

      // Track online status
      if (!onlineUsers.has(userId)) {
        onlineUsers.set(userId, new Set());
      }
      onlineUsers.get(userId).add(socket.id);

      // Update DB
      try {
        await User.findByIdAndUpdate(userId, {
          onlineStatus: "online",
          lastSeen: new Date(),
        });
      } catch (e) { /* ignore */ }

      // Broadcast online status
      io.emit("userOnline", { userId, status: "online" });
      console.log(`👤 User ${userId} is online`);
    });

    // ─── Send message ──────────────────────────────
    socket.on("sendMessage", async (data) => {
      try {
        const { sender, receiver, text, type = "text", fileUrl, fileName, fileSize, fileMimeType, replyTo } = data;

        const newMessage = new Message({
          sender,
          receiver,
          text: text || "",
          type,
          fileUrl: fileUrl || "",
          fileName: fileName || "",
          fileSize: fileSize || 0,
          fileMimeType: fileMimeType || "",
          replyTo: replyTo || undefined,
        });
        await newMessage.save();

        // Populate reply if exists
        if (replyTo) {
          await newMessage.populate("replyTo", "text sender");
        }

        const messageData = {
          _id: newMessage._id,
          sender,
          receiver,
          text: newMessage.text,
          type: newMessage.type,
          fileUrl: newMessage.fileUrl,
          fileName: newMessage.fileName,
          fileSize: newMessage.fileSize,
          fileMimeType: newMessage.fileMimeType,
          replyTo: newMessage.replyTo,
          isRead: false,
          createdAt: newMessage.createdAt,
        };

        // Emit to both users
        io.to(receiver).emit("receiveMessage", messageData);
        io.to(sender).emit("receiveMessage", messageData);
      } catch (error) {
        console.error("Error saving message:", error);
        socket.emit("messageError", { error: "Failed to send message" });
      }
    });

    // ─── Typing indicator ──────────────────────────────
    socket.on("typing", ({ sender, receiver }) => {
      io.to(receiver).emit("userTyping", { userId: sender });
    });

    socket.on("stopTyping", ({ sender, receiver }) => {
      io.to(receiver).emit("userStopTyping", { userId: sender });
    });

    // ─── Message read ──────────────────────────────
    socket.on("messageRead", async ({ messageId, readBy }) => {
      try {
        await Message.findByIdAndUpdate(messageId, {
          isRead: true,
          readAt: new Date(),
        });

        // Notify the sender that their message was read
        const msg = await Message.findById(messageId);
        if (msg) {
          io.to(msg.sender.toString()).emit("messageReadConfirm", {
            messageId,
            readBy,
            readAt: new Date(),
          });
        }
      } catch (e) { /* ignore */ }
    });

    // ─── Mark all messages in conversation as read ──────────────────────────────
    socket.on("markConversationRead", async ({ userId, otherUserId }) => {
      try {
        await Message.updateMany(
          { sender: otherUserId, receiver: userId, isRead: false },
          { isRead: true, readAt: new Date() }
        );
        io.to(otherUserId).emit("conversationRead", { readBy: userId });
      } catch (e) { /* ignore */ }
    });

    // ─── Disconnect ──────────────────────────────
    socket.on("disconnect", async () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);

      if (socket.userId) {
        const userSockets = onlineUsers.get(socket.userId);
        if (userSockets) {
          userSockets.delete(socket.id);
          if (userSockets.size === 0) {
            onlineUsers.delete(socket.userId);

            // Update DB
            try {
              await User.findByIdAndUpdate(socket.userId, {
                onlineStatus: "offline",
                lastSeen: new Date(),
              });
            } catch (e) { /* ignore */ }

            // Broadcast offline status
            io.emit("userOffline", { userId: socket.userId, lastSeen: new Date() });
          }
        }
      }
    });
  });

  return io;
};

export default initSocket;
