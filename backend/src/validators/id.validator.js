import { param } from "express-validator";

export const postIdValidator = [
  param("id").isMongoId().withMessage("Invalid post ID."),
];

export const commentIdValidator = [
  param("commentId").isMongoId().withMessage("Invalid comment ID."),
];

export const userIdValidator = [
  param("id").isMongoId().withMessage("Invalid user ID."),
];

export const postIdParamValidator = [
  param("postId").isMongoId().withMessage("Invalid post ID."),
];

export const userIdParamValidator = [
  param("userId").isMongoId().withMessage("Invalid user ID."),
];
