const Comment = require("../models/Comment");
const Video = require("../models/Video");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

const getVideoComments = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [comments, total] = await Promise.all([
    Comment.find({ video: videoId, parentComment: null })
      .populate("owner", "username fullName avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Comment.countDocuments({ video: videoId, parentComment: null }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      comments,
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    })
  );
});

const addComment = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { content, parentComment } = req.body;

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  const comment = await Comment.create({
    content,
    video: videoId,
    owner: req.user._id,
    parentComment: parentComment || null,
  });

  await Video.findByIdAndUpdate(videoId, { $inc: { commentsCount: 1 } });

  const populated = await comment.populate("owner", "username fullName avatar");

  return res.status(201).json(new ApiResponse(201, populated, "Comment added"));
});

const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;

  const comment = await Comment.findById(commentId);
  if (!comment) throw new ApiError(404, "Comment not found");
  if (String(comment.owner) !== String(req.user._id)) {
    throw new ApiError(403, "You can only edit your own comments");
  }

  comment.content = content;
  comment.isEdited = true;
  await comment.save();

  return res.status(200).json(new ApiResponse(200, comment, "Comment updated"));
});

const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  const comment = await Comment.findById(commentId);
  if (!comment) throw new ApiError(404, "Comment not found");
  if (
    String(comment.owner) !== String(req.user._id) &&
    req.user.role !== "admin"
  ) {
    throw new ApiError(403, "Unauthorized to delete this comment");
  }

  await Comment.findByIdAndDelete(commentId);
  await Video.findByIdAndUpdate(comment.video, { $inc: { commentsCount: -1 } });

  return res.status(200).json(new ApiResponse(200, {}, "Comment deleted"));
});

module.exports = { getVideoComments, addComment, updateComment, deleteComment };
