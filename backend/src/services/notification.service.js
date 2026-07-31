import Notification from "../features/notifications/notification.model.js";

// Create and optionally emit a notification via socket
export const createNotification = async (io, { user, type, title, message, link, data, actor }) => {
  try {
    const notification = new Notification({ user, type, title, message, link, data, actor });
    await notification.save();

    // Populate actor for socket emission
    await notification.populate("actor", "username avatar");

    // Emit via socket if io is available
    if (io) {
      io.to(user.toString()).emit("notification", notification);
    }

    return notification;
  } catch (error) {
    console.error("Error creating notification:", error.message);
    return null;
  }
};

export default createNotification;
