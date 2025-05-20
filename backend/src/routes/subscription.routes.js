const express = require("express");
const router = express.Router();
const { verifyJWT, optionalAuth } = require("../middleware/auth");
const {
  toggleSubscription,
  getChannelSubscribers,
  getSubscribedChannels,
  checkSubscription,
} = require("../controllers/subscription.controller");

router.get("/channel/:channelId/subscribers", getChannelSubscribers);
router.get("/check/:channelId", optionalAuth, checkSubscription);

router.use(verifyJWT);
router.post("/channel/:channelId", toggleSubscription);
router.get("/my", getSubscribedChannels);

module.exports = router;
