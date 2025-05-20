const Like = require("../models/Like");
const Video = require("../models/Video");
const Comment = require("../models/Comment");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { type = "like" } = req.body; // "like" or "dislike"

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  const existing = await Like.findOne({ likedBy: req.user._id, video: videoId });

  if (existing) {
    if (existing.type === type) {
      // Remove reaction
      await Like.findByIdAndDelete(existing._id);
      const field = type === "like" ? "likesCount" : "dislikesCount";
      await Video.findByIdAndUpdate(videoId, { $inc: { [field]: -1 } });
      return res.status(200).json(new ApiResponse(200, { action: "removed", type }, "Reaction removed"));
    } else {
      // Switch reaction
      const oldField = existing.type === "like" ? "likesCount" : "dislikesCount";
      const newField = type === "like" ? "likesCount" : "dislikesCount";
      existing.type = type;
      await existing.save();
      await Video.findByIdAndUpdate(videoId, {
        $inc: { [oldField]: -1, [newField]: 1 },
      });
      return res.status(200).json(new ApiResponse(200, { action: "switched", type }, "Reaction updated"));
    }
  }

  await Like.create({ likedBy: req.user._id, video: videoId, type });
  const field = type === "like" ? "likesCount" : "dislikesCount";
  await Video.findByIdAndUpdate(videoId, { $inc: { [field]: 1 } });

  return res.status(201).json(new ApiResponse(201, { action: "added", type }, "Reaction added"));
});

const getLikedVideos = asyncHandler(async (req, res) => {
  const likes = await Like.find({ likedBy: req.user._id, type: "like", video: { $ne: null } })
    .populate({
      path: "video",
      populate: { path: "owner", select: "username fullName avatar" },
    })
    .sort({ createdAt: -1 });

  const videos = likes.map((l) => l.video).filter(Boolean);
  return res.status(200).json(new ApiResponse(200, videos, "Liked videos fetched"));
});

module.exports = { toggleVideoLike, getLikedVideos };
