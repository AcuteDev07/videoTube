const mongoose = require("mongoose");
const User = require("../models/User");
const Video = require("../models/Video");
const Subscription = require("../models/Subscription");
const { deleteFromCloudinary } = require("../config/cloudinary");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, username } = req.body;

  if (username) {
    const exists = await User.findOne({ username, _id: { $ne: req.user._id } });
    if (exists) throw new ApiError(409, "Username already taken");
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { fullName, username } },
    { new: true, runValidators: true }
  ).select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, updated, "Profile updated"));
});

const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Avatar image is required");

  const user = await User.findById(req.user._id);
  if (user.avatar?.publicId) {
    await deleteFromCloudinary(user.avatar.publicId);
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: { url: req.file.path, publicId: req.file.filename } },
    { new: true }
  ).select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, updated, "Avatar updated"));
});

const updateCoverImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Cover image is required");

  const user = await User.findById(req.user._id);
  if (user.coverImage?.publicId) {
    await deleteFromCloudinary(user.coverImage.publicId);
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { coverImage: { url: req.file.path, publicId: req.file.filename } },
    { new: true }
  ).select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, updated, "Cover image updated"));
});

const getChannelProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;

  const channel = await User.aggregate([
    { $match: { username: username.toLowerCase() } },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "subscriber",
        as: "subscribedTo",
      },
    },
    {
      $addFields: {
        subscribersCount: { $size: "$subscribers" },
        subscribedToCount: { $size: "$subscribedTo" },
        isSubscribed: req.user
          ? {
              $in: [
                new mongoose.Types.ObjectId(req.user._id),
                "$subscribers.subscriber",
              ],
            }
          : false,
      },
    },
    {
      $project: {
        username: 1, fullName: 1, email: 1, avatar: 1, coverImage: 1,
        subscribersCount: 1, subscribedToCount: 1, isSubscribed: 1,
        createdAt: 1, role: 1,
      },
    },
  ]);

  if (!channel?.length) throw new ApiError(404, "Channel not found");

  return res.status(200).json(new ApiResponse(200, channel[0], "Channel fetched"));
});

const getWatchHistory = asyncHandler(async (req, res) => {
  const user = await User.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(req.user._id) } },
    { $unwind: "$watchHistory" },
    { $sort: { "watchHistory.watchedAt": -1 } },
    { $limit: 50 },
    {
      $lookup: {
        from: "videos",
        localField: "watchHistory.video",
        foreignField: "_id",
        as: "video",
        pipeline: [
          { $match: { isPublished: true } },
          {
            $lookup: {
              from: "users",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
              pipeline: [{ $project: { username: 1, fullName: 1, avatar: 1 } }],
            },
          },
          { $unwind: "$owner" },
        ],
      },
    },
    { $unwind: { path: "$video", preserveNullAndEmpty: false } },
    { $replaceRoot: { newRoot: "$video" } },
  ]);

  return res.status(200).json(new ApiResponse(200, user, "Watch history fetched"));
});

const clearWatchHistory = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $set: { watchHistory: [] } });
  return res.status(200).json(new ApiResponse(200, {}, "Watch history cleared"));
});

module.exports = {
  updateProfile,
  updateAvatar,
  updateCoverImage,
  getChannelProfile,
  getWatchHistory,
  clearWatchHistory,
};
