const express = require("express");
const router = express.Router();
const { verifyJWT, optionalAuth } = require("../middleware/auth");
const {
  createPlaylist,
  getUserPlaylists,
  getPlaylistById,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  deletePlaylist,
  updatePlaylist,
} = require("../controllers/playlist.controller");

router.get("/user/:userId", optionalAuth, getUserPlaylists);
router.get("/:playlistId", optionalAuth, getPlaylistById);

router.use(verifyJWT);
router.post("/", createPlaylist);
router.patch("/:playlistId", updatePlaylist);
router.delete("/:playlistId", deletePlaylist);
router.patch("/:playlistId/add/:videoId", addVideoToPlaylist);
router.patch("/:playlistId/remove/:videoId", removeVideoFromPlaylist);

module.exports = router;
