import express from "express";

import protectRoute from "../middleware/userAuth.middleware.js";
import upload from "../middleware/upload.middleware.js";
import validate from "../middleware/validation.middleware.js";

import { updatePostValidator } from "../validators/post.validator.js";
import { postIdValidator } from "../validators/id.validator.js";

import {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLikePost,
  toggleSavePost,
  getSavedPosts,
  searchPosts,
  getTrendingPosts,
  getFeedPosts,
  getUserPosts,
} from "../controllers/post.controller.js";

const router = express.Router();

router.post("/create", protectRoute, upload.array("images", 5), createPost);

router.get("/", getAllPosts);

router.get("/feed", protectRoute, getFeedPosts);

router.get("/saved", protectRoute, getSavedPosts);

router.get("/search", searchPosts);

router.get("/trending", getTrendingPosts);

router.get("/user/:username", protectRoute, getUserPosts);

router.get("/:id", protectRoute, postIdValidator, validate, getPostById);

router.put(
  "/:id",
  protectRoute,
  postIdValidator,
  updatePostValidator,
  validate,
  updatePost,
);

router.delete("/:id", protectRoute, postIdValidator, validate, deletePost);

router.put(
  "/:id/like",
  protectRoute,
  postIdValidator,
  validate,
  toggleLikePost,
);

router.put(
  "/:id/save",
  protectRoute,
  postIdValidator,
  validate,
  toggleSavePost,
);

export default router;
