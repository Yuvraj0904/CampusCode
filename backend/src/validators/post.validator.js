import { body } from "express-validator";

export const createPostValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required.")
    .isLength({ max: 200 })
    .withMessage("Title cannot exceed 200 characters."),

  body("content").trim().notEmpty().withMessage("Content is required."),

  body("postType")
    .trim()
    .notEmpty()
    .withMessage("Post type is required.")
    .bail()
    .isIn(["Project", "Discussion", "Question", "Achievement"])
    .withMessage("Invalid post type."),
  body("githubLink")
    .optional({ values: "falsy" })
    .isURL()
    .withMessage("Invalid GitHub URL."),

  body("liveDemoLink")
    .optional({ values: "falsy" })
    .isURL()
    .withMessage("Invalid live demo URL."),

  body("youtubeLink")
    .optional({ values: "falsy" })
    .isURL()
    .withMessage("Invalid YouTube URL."),
];

export const updatePostValidator = [
  body("title")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Title cannot exceed 200 characters."),

  body("content")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Content cannot be empty."),

  body("postType")
    .optional()
    .trim()
    .isIn(["Project", "Discussion", "Question", "Achievement"])
    .withMessage("Invalid post type."),

  body("githubLink")
    .optional({ values: "falsy" })
    .isURL()
    .withMessage("Invalid GitHub URL."),

  body("liveDemoLink")
    .optional({ values: "falsy" })
    .isURL()
    .withMessage("Invalid live demo URL."),

  body("youtubeLink")
    .optional({ values: "falsy" })
    .isURL()
    .withMessage("Invalid YouTube URL."),
];
