import express from "express";
import protectRoute from "../middleware/userAuth.middleware.js";
import validate from "../middleware/validation.middleware.js";

import {
  createCommentValidator,
  updateCommentValidator,
} from "../validators/comment.validator.js";

import {
  postIdParamValidator,
  commentIdValidator,
} from "../validators/id.validator.js";

import {
  createComment,
  getCommentsByPost,
  updateComment,
  deleteComment,
} from "../controllers/comment.controller.js";

const router = express.Router();

router.post(
  "/:postId",
  protectRoute,
  postIdParamValidator,
  createCommentValidator,
  validate,
  createComment,
);

router.get("/:postId", postIdParamValidator, validate, getCommentsByPost);

router.put(
  "/:commentId",
  protectRoute,
  commentIdValidator,
  updateCommentValidator,
  validate,
  updateComment,
);

router.delete(
  "/:commentId",
  protectRoute,
  commentIdValidator,
  validate,
  deleteComment,
);

export default router;
