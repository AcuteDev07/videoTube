const mongoose = require("mongoose");
const Video = require("../models/Video");
const User = require("../models/User");
const Like = require("../models/Like");
const { deleteFromCloudinary } = require("../config/cloudinary");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

const uploadVideo = asyncHandler(async (req, res) => {
  const { title, description, category, tags, isPublished } = req.body;

  if (!req.files?.videoFile?.[0]) throw new ApiError(400, "Video file is required");

  const videoFile = req.files.videoFile[0];
  const thumbnail = req.files?.thumbnail?.[0];

  const video = await Video.create({
    title,
    description,
    category,
    tags: tags ? tags.split(",").map((t) => t.trim()) : [],
    isPublished: isPublished !== "false",
    owner: req.user._id,
    videoFile: {
      url: videoFile.path,
      publicId: videoFile.filename,
      duration: videoFile.duration || 0,
      format: videoFile.format || videoFile.mimetype,
      size: videoFile.size,
    },
    thumbnail: thumbnail
      ? { url: thumbnail.path, publicId: thumbnail.filename }
      : { url: "", publicId: "" },
  });

  if (req.user.role === "user") {
    await User.findByIdAndUpdate(req.user._id, { role: "creator" });
  }

  return res.status(201).json(new ApiResponse(201, video, "Video uploaded successfully"));
});

const getAllVideos = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    query,
    sortBy = "createdAt",
    sortType = "desc",
    userId,
    category,
  } = req.query;

  const pipeline = [];

  const matchStage = { isPublished: true };
  if (query) {
    matchStage.$or = [
      { title: { $regex: query, $options: "i" } },
      { description: { $regex: query, $options: "i" } },
      { tags: { $in: [new RegExp(query, "i")] } },
    ];
  }
  if (userId) matchStage.owner = new mongoose.Types.ObjectId(userId);
  if (category) matchStage.category = category;

  pipeline.push({ $match: matchStage });

  pipeline.push({
    $lookup: {
      from: "users",
      localField: "owner",
      foreignField: "_id",
      as: "owner",
      pipeline: [{ $project: { username: 1, fullName: 1, avatar: 1 } }],
    },
  });

  pipeline.push({ $unwind: "$owner" });

  const sortOrder = sortType === "asc" ? 1 : -1;
  pipeline.push({ $sort: { [sortBy]: sortOrder } });

  const skip = (parseInt(page) - 1) * parseInt(limit);
  pipeline.push({ $skip: skip });
  pipeline.push({ $limit: parseInt(limit) });

  const [videos, totalCount] = await Promise.all([
    Video.aggregate(pipeline),
    Video.countDocuments(matchStage),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      videos,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / parseInt(limit)),
      },
    })
  );
});

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  const video = await Video.findById(videoId)
    .populate("owner", "username fullName avatar subscribersCount")
    .lean();

  if (!video) throw new ApiError(404, "Video not found");
  if (!video.isPublished && String(video.owner._id) !== String(req.user?._id)) {
    throw new ApiError(403, "This video is private");
  }

  // Increment views
  await Video.findByIdAndUpdate(videoId, { $inc: { views: 1 } });

  // Add to user watch history
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { watchHistory: { video: videoId } },
    });
    await User.findByIdAndUpdate(req.user._id, {
      $push: { watchHistory: { $each: [{ video: videoId }], $position: 0 } },
    });
  }

  // Get user's like status
  let userLikeStatus = null;
  if (req.user) {
    const like = await Like.findOne({ likedBy: req.user._id, video: videoId });
    userLikeStatus = like?.type || null;
  }

  return res.status(200).json(
    new ApiResponse(200, { ...video, userLikeStatus }, "Video fetched successfully")
  );
});

const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { title, description, category, tags, isPublished } = req.body;

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");
  if (String(video.owner) !== String(req.user._id) && req.user.role !== "admin") {
    throw new ApiError(403, "You don't have permission to update this video");
  }

  if (req.file) {
    if (video.thumbnail.publicId) {
      await deleteFromCloudinary(video.thumbnail.publicId);
    }
    video.thumbnail = { url: req.file.path, publicId: req.file.filename };
  }

  if (title) video.title = title;
  if (description !== undefined) video.description = description;
  if (category) video.category = category;
  if (tags) video.tags = tags.split(",").map((t) => t.trim());
  if (isPublished !== undefined) video.isPublished = isPublished === "true";

  await video.save();

  return res.status(200).json(new ApiResponse(200, video, "Video updated successfully"));
});

const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");
  if (String(video.owner) !== String(req.user._id) && req.user.role !== "admin") {
    throw new ApiError(403, "You don't have permission to delete this video");
  }

  await Promise.all([
    deleteFromCloudinary(video.videoFile.publicId, "video"),
    video.thumbnail.publicId && deleteFromCloudinary(video.thumbnail.publicId),
    Video.findByIdAndDelete(videoId),
  ]);

  return res.status(200).json(new ApiResponse(200, {}, "Video deleted successfully"));
});

const togglePublish = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");
  if (String(video.owner) !== String(req.user._id)) {
    throw new ApiError(403, "Unauthorized");
  }

  video.isPublished = !video.isPublished;
  await video.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, { isPublished: video.isPublished }, "Publish status toggled"));
});

const getRecommendations = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  const recommendations = await Video.aggregate([
    {
      $match: {
        _id: { $ne: video._id },
        isPublished: true,
        $or: [
          { category: video.category },
          { tags: { $in: video.tags } },
        ],
      },
    },
    {
      $addFields: {
        relevanceScore: {
          $add: [
            { $multiply: [{ $size: { $setIntersection: ["$tags", video.tags] } }, 3] },
            { $cond: [{ $eq: ["$category", video.category] }, 2, 0] },
          ],
        },
      },
    },
    { $sort: { relevanceScore: -1, views: -1 } },
    { $limit: 10 },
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
  ]);

  return res.status(200).json(new ApiResponse(200, recommendations, "Recommendations fetched"));
});

module.exports = {
  uploadVideo,
  getAllVideos,
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublish,
  getRecommendations,
};
