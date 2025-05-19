const express = require("express");
const router = express.Router();
const { verifyJWT, optionalAuth } = require("../middleware/auth");
const { uploadVideo, uploadThumbnail } = require("../config/cloudinary");
const {
  uploadVideo: uploadVideoCtrl,
  getAllVideos,
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublish,
  getRecommendations,
} = require("../controllers/video.controller");

const uploadFields = uploadVideo.fields([
  { name: "videoFile", maxCount: 1 },
  { name: "thumbnail", maxCount: 1 },
]);

router.get("/", optionalAuth, getAllVideos);
router.get("/:videoId", optionalAuth, getVideoById);
router.get("/:videoId/recommendations", getRecommendations);

router.use(verifyJWT);
router.post("/", uploadFields, uploadVideoCtrl);
router.patch("/:videoId", uploadThumbnail.single("thumbnail"), updateVideo);
router.delete("/:videoId", deleteVideo);
router.patch("/:videoId/toggle-publish", togglePublish);

module.exports = router;
