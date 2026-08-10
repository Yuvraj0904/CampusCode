import Notification from "../models/notification.model.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    recipient: req.user._id,
  })
    .populate("sender", "name username avatar")
    .populate("post", "title")
    .populate("badge")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: notifications.length,
    notifications,
  });
});

export const markNotificationAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification not found.",
    });
  }

  if (notification.recipient.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Unauthorized.",
    });
  }

  notification.isRead = true;

  await notification.save();

  return res.status(200).json({
    success: true,
    message: "Notification marked as read.",
  });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification not found.",
    });
  }

  if (notification.recipient.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Unauthorized.",
    });
  }

  await Notification.findByIdAndDelete(notification._id);

  return res.status(200).json({
    success: true,
    message: "Notification deleted successfully.",
  });
});
