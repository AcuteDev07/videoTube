const express = require("express");
const router = express.Router();
const { verifyJWT } = require("../middleware/auth");
const {
  getChannelStats,
  getViewsAnalytics,
  getChannelVideos,
} = require("../controllers/dashboard.controller");

router.use(verifyJWT);
router.get("/stats", getChannelStats);
router.get("/analytics", getViewsAnalytics);
router.get("/videos", getChannelVideos);

module.exports = router;
