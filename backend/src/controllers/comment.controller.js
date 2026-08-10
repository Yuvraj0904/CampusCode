import Comment from "../models/comment.model.js";
import Post from "../models/post.model.js";
import createNotification from "../utils/createNotification.js";
import updatePoints from "../utils/updatePoints.js";
import { POINTS } from "../constants/points.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createComment = asyncHandler(async (req, res) => {
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({
      success: false,
      message: "Comment content is required",
    });
  }

  const post = await Post.findById(req.params.postId);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found",
    });
  }

  const comment = await Comment.create({
    post: post._id,
    user: req.user._id,
    content,
  });

  post.commentsCount += 1;
  await post.save();

  await createNotification({
    recipient: post.author,
    sender: req.user._id,
    type: "comment",
    post: post._id,
    comment: comment._id,
  });

  if (post.author.toString() !== req.user._id.toString()) {
    await updatePoints({
      userId: post.author,
      points: POINTS.RECEIVE_COMMENT,
      action: "RECEIVE_COMMENT",
      referenceId: comment._id,
      referenceModel: "Comment",
    });
  }

  return res.status(201).json({
    success: true,
    message: "Comment added successfully.",
    comment,
  });
});

export const getCommentsByPost = asyncHandler(async (req, res) => {
  const comments = await Comment.find({
    post: req.params.postId,
  })
    .populate("user", "name username avatar")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: comments.length,
    comments,
  });
});

export const updateComment = asyncHandler(async (req, res) => {
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({
      success: false,
      message: "Comment content is required.",
    });
  }

  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    return res.status(404).json({
      success: false,
      message: "Comment not found.",
    });
  }

  if (comment.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to edit this comment.",
    });
  }

  comment.content = content;
  comment.isEdited = true;

  await comment.save();

  return res.status(200).json({
    success: true,
    message: "Comment updated successfully.",
    comment,
  });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    return res.status(404).json({
      success: false,
      message: "Comment not found.",
    });
  }

  if (comment.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to delete this comment.",
    });
  }

  const post = await Post.findById(comment.post);

  if (post) {
    post.commentsCount = Math.max(0, post.commentsCount - 1);
    await post.save();
  }

  await Comment.findByIdAndDelete(comment._id);

  return res.status(200).json({
    success: true,
    message: "Comment deleted successfully.",
  });
});
