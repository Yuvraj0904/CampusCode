import express from "express";
import {
  getLeaderboard,
  getMyRank,
} from "../controllers/leaderboard.controller.js";
import protectRoute from "../middleware/userAuth.middleware.js";

const router = express.Router();

router.get("/me", protectRoute, getMyRank);
router.get("/", getLeaderboard);

export default router;
