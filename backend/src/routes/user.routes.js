const express = require("express");
const router = express.Router();
const { verifyJWT, optionalAuth } = require("../middleware/auth");
const { uploadAvatar } = require("../config/cloudinary");
const {
  updateProfile,
  updateAvatar,
  updateCoverImage,
  getChannelProfile,
  getWatchHistory,
  clearWatchHistory,
} = require("../controllers/user.controller");

router.get("/channel/:username", optionalAuth, getChannelProfile);

router.use(verifyJWT);
router.patch("/profile", updateProfile);
router.patch("/avatar", uploadAvatar.single("avatar"), updateAvatar);
router.patch("/cover-image", uploadAvatar.single("coverImage"), updateCoverImage);
router.get("/history", getWatchHistory);
router.delete("/history", clearWatchHistory);

module.exports = router;
