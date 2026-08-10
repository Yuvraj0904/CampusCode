import Notification from "../models/notification.model.js";
import { getIO } from "../socket/socket.js";

const createNotification = async ({
  recipient,
  sender = null,
  type,
  post = null,
  comment = null,
  badge = null,
}) => {
  // Don't notify yourself
  if (sender && recipient.toString() === sender.toString()) {
    return;
  }

  const notification = await Notification.create({
    recipient,
    sender,
    type,
    post,
    comment,
    badge,
  });

  const populatedNotification = await Notification.findById(notification._id)
    .populate("sender", "name username avatar")
    .populate("post", "title")
    .populate("comment")
    .populate("badge");

  const io = getIO();

  io.to(`user:${recipient}`).emit("notification", populatedNotification);
};

export default createNotification;
