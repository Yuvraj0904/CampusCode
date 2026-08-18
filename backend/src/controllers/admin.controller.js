import User from "../models/user.models.js";
import Post from "../models/post.model.js";
import cloudinary from "../config/cloudinary.js";
import Comment from "../models/comment.model.js";
import Notification from "../models/notification.model.js";
import PointHistory from "../models/pointHistory.model.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalPosts, totalComments, totalProjects, verifiedUsers] =
    await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Comment.countDocuments(),
      Post.countDocuments({ postType: "Project" }),
      User.countDocuments({ isVerified: true }),
    ]);

  return res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      totalPosts,
      totalComments,
      totalProjects,
      verifiedUsers,
    },
  });
});

export const deletePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const post = await Post.findById(postId);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found.",
    });
  }

  if (post.images.length > 0) {
    for (const image of post.images) {
      await cloudinary.uploader.destroy(image.public_id);
    }
  }

  await Comment.deleteMany({
    post: post._id,
  });

  await Notification.deleteMany({
    post: post._id,
  });

  await PointHistory.deleteMany({
    referenceId: post._id,
    referenceModel: "Post",
  });

  await Post.findByIdAndDelete(post._id);

  return res.status(200).json({
    success: true,
    message: "Post deleted successfully.",
  });
});

export const toggleBanUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  if (user.role === "admin") {
    return res.status(403).json({
      success: false,
      message: "You cannot ban another admin.",
    });
  }

  user.isBanned = !user.isBanned;

  await user.save();

  return res.status(200).json({
    success: true,
    message: user.isBanned
      ? "User banned successfully."
      : "User unbanned successfully.",
    isBanned: user.isBanned,
  });
});

export const togglePinPost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const post = await Post.findById(postId);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found.",
    });
  }

  post.isPinned = !post.isPinned;

  await post.save();

  return res.status(200).json({
    success: true,
    message: post.isPinned
      ? "Post pinned successfully."
      : "Post unpinned successfully.",
    isPinned: post.isPinned,
  });
});

export const toggleVerifyPost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const post = await Post.findById(postId);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found.",
    });
  }

  post.isVerified = !post.isVerified;

  await post.save();

  return res.status(200).json({
    success: true,
    message: post.isVerified
      ? "Project verified successfully."
      : "Project verification removed.",
    isVerified: post.isVerified,
  });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const search = req.query.search ? req.query.search.trim() : "";

  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { username: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [totalUsers, users] = await Promise.all([
    User.countDocuments(query),
    User.find(query)
      .select(
        "_id name username email avatar role isVerified isBanned points createdAt",
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalUsers / limit));
  const hasNextPage = page < totalPages;

  return res.status(200).json({
    success: true,
    users,
    currentPage: page,
    totalPages,
    totalUsers,
    hasNextPage,
  });
});

export const getAdminPosts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const search = req.query.search ? req.query.search.trim() : "";

  const query = {};
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { content: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [totalPosts, posts] = await Promise.all([
    Post.countDocuments(query),
    Post.find(query)
      .select(
        "_id title content postType author images likes commentsCount views isPinned isVerified createdAt",
      )
      .populate("author", "name username avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalPosts / limit));
  const hasNextPage = page < totalPages;

  return res.status(200).json({
    success: true,
    posts,
    currentPage: page,
    totalPages,
    totalPosts,
    hasNextPage,
  });
});
