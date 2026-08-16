import mongoose from "mongoose";
import Post from "../models/post.model.js";
import Comment from "../models/comment.model.js";
import Notification from "../models/notification.model.js";
import PointHistory from "../models/pointHistory.model.js";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";
import createNotification from "../utils/createNotification.js";
import User from "../models/user.models.js";
import updatePoints from "../utils/updatePoints.js";
import { POINTS } from "../constants/points.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createPost = asyncHandler(async (req, res) => {
  const {
    title,
    content,
    postType,
    tags,
    githubLink,
    liveDemoLink,
    youtubeLink,
  } = req.body;

  if (!title || !content || !postType) {
    return res.status(400).json({
      success: false,
      message: "Title, content and post type are required.",
    });
  }

  const uploadedImages = [];

  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "CampusCode/posts",
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          },
        );

        streamifier.createReadStream(file.buffer).pipe(uploadStream);
      });

      uploadedImages.push({
        url: result.secure_url,
        public_id: result.public_id,
      });
    }
  }

  const post = await Post.create({
    author: req.user._id,
    title,
    content,
    postType,
    images: uploadedImages,
    tags,
    githubLink,
    liveDemoLink,
    youtubeLink,
  });

  await updatePoints({
    userId: req.user._id,
    points: POINTS.CREATE_POST,
    action: "CREATE_POST",
    referenceId: post._id,
    referenceModel: "Post",
  });

  return res.status(201).json({
    success: true,
    message: "Post created successfully.",
    post,
  });
});

export const getAllPosts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 10));

  const skip = (page - 1) * limit;

  const totalPosts = await Post.countDocuments();
  const totalPages = Math.ceil(totalPosts / limit);

  const hasNextPage = page < totalPages;
  const hasPreviousPage = page > 1;

  const posts = await Post.find()
    .populate("author", "name username avatar")
    .sort({
      isPinned: -1,
      createdAt: -1,
    })
    .skip(skip)
    .limit(limit);

  return res.status(200).json({
    success: true,
    currentPage: page,
    totalPages,
    totalPosts,
    hasNextPage,
    hasPreviousPage,
    posts,
  });
});

export const getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate(
    "author",
    "name username avatar",
  );

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found.",
    });
  }

  post.views += 1;
  await post.save();

  const user = await User.findById(req.user._id).select("savedPosts");

  const isSaved = user.savedPosts.some(
    (id) => id.toString() === post._id.toString(),
  );

  const postObject = post.toObject();
  postObject.isSaved = isSaved;

  return res.status(200).json({
    success: true,
    post: postObject,
  });
});

export const updatePost = asyncHandler(async (req, res) => {
  const {
    title,
    content,
    postType,
    tags,
    githubLink,
    liveDemoLink,
    youtubeLink,
  } = req.body;

  const post = await Post.findById(req.params.id);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found.",
    });
  }

  if (post.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to update this post.",
    });
  }

  post.title = title || post.title;
  post.content = content || post.content;
  post.postType = postType || post.postType;
  post.tags = tags || post.tags;
  post.githubLink = githubLink || post.githubLink;
  post.liveDemoLink = liveDemoLink || post.liveDemoLink;
  post.youtubeLink = youtubeLink || post.youtubeLink;

  post.isEdited = true;

  await post.save();

  return res.status(200).json({
    success: true,
    message: "Post updated successfully.",
    post,
  });
});

export const deletePost = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this post.",
      });
    }

    await session.withTransaction(async () => {
      const comments = await Comment.find({
        post: post._id,
      }).session(session);

      const commentIds = comments.map((comment) => comment._id);

      await Notification.deleteMany(
        {
          $or: [{ post: post._id }, { comment: { $in: commentIds } }],
        },
        { session },
      );

      await PointHistory.deleteMany(
        {
          $or: [
            {
              referenceId: post._id,
              referenceModel: "Post",
            },
            {
              referenceId: { $in: commentIds },
              referenceModel: "Comment",
            },
          ],
        },
        { session },
      );

      await Comment.deleteMany(
        {
          post: post._id,
        },
        { session },
      );

      await Post.deleteOne(
        {
          _id: post._id,
        },
        { session },
      );
    });

    for (const image of post.images) {
      if (image.public_id) {
        await cloudinary.uploader.destroy(image.public_id);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully.",
    });
  } finally {
    await session.endSession();
  }
});

export const toggleLikePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found.",
    });
  }

  const alreadyLiked = post.likes.some(
    (id) => id.toString() === req.user._id.toString(),
  );

  if (alreadyLiked) {
    post.likes = post.likes.filter(
      (id) => id.toString() !== req.user._id.toString(),
    );

    await post.save();

    return res.status(200).json({
      success: true,
      message: "Post unliked successfully.",
      likes: post.likes.length,
    });
  }

  post.likes.push(req.user._id);

  await post.save();

  if (post.author.toString() !== req.user._id.toString()) {
    await updatePoints({
      userId: post.author,
      points: POINTS.RECEIVE_LIKE,
      action: "RECEIVE_LIKE",
      referenceId: post._id,
      referenceModel: "Post",
    });
  }

  await createNotification({
    recipient: post.author,
    sender: req.user._id,
    type: "like",
    post: post._id,
  });

  return res.status(200).json({
    success: true,
    message: "Post liked successfully.",
    likes: post.likes.length,
  });
});

export const toggleSavePost = asyncHandler(async (req, res) => {
  const postId = req.params.id;

  const post = await Post.findById(postId);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found.",
    });
  }

  const user = await User.findById(req.user._id);

  const alreadySaved = user.savedPosts.some((id) => id.toString() === postId);

  if (alreadySaved) {
    user.savedPosts = user.savedPosts.filter((id) => id.toString() !== postId);

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Post removed from saved posts.",
    });
  }

  user.savedPosts.push(postId);

  await user.save();

  return res.status(200).json({
    success: true,
    message: "Post saved successfully.",
  });
});

export const getSavedPosts = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "savedPosts",
    populate: {
      path: "author",
      select: "name username avatar",
    },
  });

  return res.status(200).json({
    success: true,
    count: user.savedPosts.length,
    posts: user.savedPosts,
  });
});

export const searchPosts = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({
      success: false,
      message: "Search query is required.",
    });
  }

  const posts = await Post.find({
    $or: [
      {
        title: {
          $regex: q,
          $options: "i",
        },
      },
      {
        content: {
          $regex: q,
          $options: "i",
        },
      },
      {
        tags: {
          $regex: q,
          $options: "i",
        },
      },
    ],
  })
    .populate("author", "name username avatar")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: posts.length,
    posts,
  });
});

export const getTrendingPosts = asyncHandler(async (req, res) => {
  const posts = await Post.aggregate([
    {
      $addFields: {
        trendingScore: {
          $add: [
            "$views",
            {
              $multiply: [
                {
                  $size: "$likes",
                },
                3,
              ],
            },
            {
              $multiply: ["$commentsCount", 5],
            },
          ],
        },
      },
    },
    {
      $sort: {
        trendingScore: -1,
      },
    },
    {
      $limit: 10,
    },
  ]);

  await Post.populate(posts, {
    path: "author",
    select: "name username avatar",
  });

  return res.status(200).json({
    success: true,
    posts,
  });
});

export const getUserPosts = asyncHandler(async (req, res) => {
  const { username } = req.params;

  const user = await User.findOne({ username }).select("_id");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const posts = await Post.find({ author: user._id })
    .populate("author", "name username avatar")
    .sort({ createdAt: -1 });

  const currentUser = await User.findById(req.user._id).select("savedPosts");
  const savedPostIds = new Set(
    (currentUser?.savedPosts || []).map((id) => id.toString()),
  );

  const postsWithSaveStatus = posts.map((post) => {
    const postObject = post.toObject();
    postObject.isSaved = savedPostIds.has(post._id.toString());
    return postObject;
  });

  return res.status(200).json({
    success: true,
    count: postsWithSaveStatus.length,
    posts: postsWithSaveStatus,
  });
});

export const getFeedPosts = asyncHandler(async (req, res) => {
 const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 20));

 
  const user = await User.findById(req.user._id).select("following savedPosts");

  const followingIds = user?.following || [];

  // Include the logged-in user + followed users
  const priorityAuthors = [req.user._id, ...followingIds];

  // Count all posts
  const totalPosts = await Post.countDocuments();

  // Calculate total pages
  const totalPages = Math.max(1, Math.ceil(totalPosts / limit));

  // Pick a random page every time the feed is requested
  const page = Math.floor(Math.random() * totalPages) + 1;

  const skip = (page - 1) * limit;

  const posts = await Post.find({})
    .populate("author", "name username avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const savedPostIds = new Set(
      (user?.savedPosts || []).map((id) => id.toString()),
    );

    const postsWithSaveStatus = posts.map((post) => {
      const postObject = post.toObject();

      postObject.isSaved = savedPostIds.has(post._id.toString());

      return postObject;
    });
  return res.status(200).json({
    success: true,
    currentPage: page,
    totalPages,
    limit,
    totalPosts,
    posts: postsWithSaveStatus,
  });
});
