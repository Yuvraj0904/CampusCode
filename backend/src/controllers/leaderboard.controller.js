import User from "../models/user.models.js";
import Post from "../models/post.model.js";
import getRank from "../utils/getRank.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getLeaderboard = asyncHandler(async (req, res) => {
  const leaderboard = await User.aggregate([
    {
      $lookup: {
        from: "posts",
        localField: "_id",
        foreignField: "author",
        as: "posts",
      },
    },

    {
      $addFields: {
        totalPosts: {
          $size: "$posts",
        },

        totalFollowers: {
          $size: "$followers",
        },
      },
    },

    {
      $project: {
        name: 1,
        username: 1,
        avatar: 1,
        points: 1,
        totalPosts: 1,
        totalFollowers: 1,
      },
    },

    {
      $sort: {
        points: -1,
      },
    },

    {
      $limit: 50,
    },
  ]);

  const rankedUsers = leaderboard.map((user, index) => ({
    position: index + 1,
    ...user,
    rankTitle: getRank(user.points),
  }));

  return res.status(200).json({
    success: true,
    count: rankedUsers.length,
    leaderboard: rankedUsers,
  });
});

export const getMyRank = asyncHandler(async (req, res) => {
  const higherPointsCount = await User.countDocuments({
    points: { $gt: req.user.points || 0 },
  });
  const position = higherPointsCount + 1;

  const totalPosts = await Post.countDocuments({ author: req.user._id });
  const totalFollowers = Array.isArray(req.user.followers)
    ? req.user.followers.length
    : 0;

  return res.status(200).json({
    success: true,
    position,
    user: {
      _id: req.user._id,
      name: req.user.name,
      username: req.user.username,
      avatar: req.user.avatar,
      points: req.user.points || 0,
      totalPosts,
      totalFollowers,
      rankTitle: getRank(req.user.points || 0),
    },
  });
});
