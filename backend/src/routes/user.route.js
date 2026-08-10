import express from "express";
import protectRoute from "../middleware/userAuth.middleware.js";
import validate from "../middleware/validation.middleware.js";
import upload from "../middleware/upload.middleware.js";

import {
  getMyProfile,
  updateProfile,
  getUserProfile,
  searchUsers,
  followUser,
  unfollowUser,
  uploadAvatar,
  getUserActivity,
} from "../controllers/user.controller.js";

import { userIdValidator } from "../validators/id.validator.js";

const router = express.Router();

router.get("/me", protectRoute, getMyProfile);

router.put("/update-profile", protectRoute, updateProfile);

router.get("/search/users", searchUsers);

router.get("/activity", protectRoute, getUserActivity);

router.put("/follow/:id", protectRoute, userIdValidator, validate, followUser);

router.put(
  "/unfollow/:id",
  protectRoute,
  userIdValidator,
  validate,
  unfollowUser,
);

router.put(
  "/upload-avatar",
  protectRoute,
  upload.single("avatar"),
  uploadAvatar,
);

router.get("/:username", getUserProfile);

export default router;
