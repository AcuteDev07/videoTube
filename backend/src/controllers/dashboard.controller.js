const Video = require("../models/Video");
const Subscription = require("../models/Subscription");
const Like = require("../models/Like");
const Comment = require("../models/Comment");
const User = require("../models/User");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

const getChannelStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    totalVideos,
    totalSubscribers,
    videoStats,
    recentSubscribers,
    topVideos,
  ] = await Promise.all([
    Video.countDocuments({ owner: userId }),
    Subscription.countDocuments({ channel: userId }),
    Video.aggregate([
      { $match: { owner: userId } },
      {
        $group: {
          _id: null,
          totalViews: { $sum: "$views" },
          totalLikes: { $sum: "$likesCount" },
          totalComments: { $sum: "$commentsCount" },
        },
      },
    ]),
    Subscription.find({ channel: userId })
      .populate("subscriber", "username fullName avatar")
      .sort({ createdAt: -1 })
      .limit(5),
    Video.find({ owner: userId })
      .sort({ views: -1 })
      .limit(5)
      .select("title thumbnail views likesCount commentsCount createdAt"),
  ]);

  const stats = videoStats[0] || { totalViews: 0, totalLikes: 0, totalComments: 0 };

  return res.status(200).json(
    new ApiResponse(200, {
      totalVideos,
      totalSubscribers,
      totalViews: stats.totalViews,
      totalLikes: stats.totalLikes,
      totalComments: stats.totalComments,
      recentSubscribers: recentSubscribers.map((s) => s.subscriber),
      topVideos,
    })
  );
});

const getViewsAnalytics = asyncHandler(async (req, res) => {
  const { period = "7" } = req.query; // days
  const days = parseInt(period);
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const videos = await Video.find({
    owner: req.user._id,
    createdAt: { $gte: startDate },
  }).select("title views createdAt likesCount commentsCount");

  // Group views by day
  const viewsByDay = {};
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    viewsByDay[date.toISOString().split("T")[0]] = 0;
  }

  videos.forEach((v) => {
    const day = v.createdAt.toISOString().split("T")[0];
    if (viewsByDay[day] !== undefined) {
      viewsByDay[day] += v.views;
    }
  });

  const chartData = Object.entries(viewsByDay)
    .map(([date, views]) => ({ date, views }))
    .reverse();

  return res.status(200).json(new ApiResponse(200, { chartData, videos }));
});

const getChannelVideos = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [videos, total] = await Promise.all([
    Video.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select("title thumbnail views likesCount commentsCount isPublished createdAt"),
    Video.countDocuments({ owner: req.user._id }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      videos,
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    })
  );
});

module.exports = { getChannelStats, getViewsAnalytics, getChannelVideos };
