import express from "express";
import protectRoute from "../middleware/userAuth.middleware.js";
import adminMiddleware from "../middleware/admin.middleware.js";
import validate from "../middleware/validation.middleware.js";

import {
  userIdParamValidator,
  postIdParamValidator,
} from "../validators/id.validator.js";
import {
  getDashboardStats,
  deletePost,
  toggleBanUser,
  togglePinPost,
  toggleVerifyPost,
  getAdminUsers,
  getAdminPosts,
} from "../controllers/admin.controller.js";

const router = express.Router();

router.get("/dashboard", protectRoute, adminMiddleware, getDashboardStats);
router.get("/users", protectRoute, adminMiddleware, getAdminUsers);
router.get("/posts", protectRoute, adminMiddleware, getAdminPosts);

router.delete(
  "/posts/:postId",
  protectRoute,
  adminMiddleware,
  postIdParamValidator,
  validate,
  deletePost,
);

router.patch(
  "/users/:userId/ban",
  protectRoute,
  adminMiddleware,
  userIdParamValidator,
  validate,
  toggleBanUser,
);

router.patch(
  "/posts/:postId/toggle-pin",
  protectRoute,
  adminMiddleware,
  postIdParamValidator,
  validate,
  togglePinPost,
);

router.patch(
  "/posts/:postId/toggle-verify",
  protectRoute,
  adminMiddleware,
  postIdParamValidator,
  validate,
  toggleVerifyPost,
);

export default router;
