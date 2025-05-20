const express = require("express");
const router = express.Router();
const { verifyJWT } = require("../middleware/auth");
const {
  getVideoComments,
  addComment,
  updateComment,
  deleteComment,
} = require("../controllers/comment.controller");

router.get("/:videoId", getVideoComments);

router.use(verifyJWT);
router.post("/:videoId", addComment);
router.patch("/:commentId", updateComment);
router.delete("/:commentId", deleteComment);

module.exports = router;
