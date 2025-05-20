const express = require("express");
const router = express.Router();
const { verifyJWT } = require("../middleware/auth");
const { toggleVideoLike, getLikedVideos } = require("../controllers/like.controller");

router.use(verifyJWT);
router.post("/video/:videoId", toggleVideoLike);
router.get("/videos", getLikedVideos);

module.exports = router;
