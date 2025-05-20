const Subscription = require("../models/Subscription");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (String(channelId) === String(req.user._id)) {
    throw new ApiError(400, "You cannot subscribe to your own channel");
  }

  const channel = await User.findById(channelId);
  if (!channel) throw new ApiError(404, "Channel not found");

  const existing = await Subscription.findOne({
    subscriber: req.user._id,
    channel: channelId,
  });

  if (existing) {
    await Subscription.findByIdAndDelete(existing._id);
    await User.findByIdAndUpdate(channelId, { $inc: { subscribersCount: -1 } });
    await User.findByIdAndUpdate(req.user._id, { $inc: { subscribedToCount: -1 } });
    return res.status(200).json(new ApiResponse(200, { subscribed: false }, "Unsubscribed"));
  }

  await Subscription.create({ subscriber: req.user._id, channel: channelId });
  await User.findByIdAndUpdate(channelId, { $inc: { subscribersCount: 1 } });
  await User.findByIdAndUpdate(req.user._id, { $inc: { subscribedToCount: 1 } });

  return res.status(200).json(new ApiResponse(200, { subscribed: true }, "Subscribed"));
});

const getChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [subscribers, total] = await Promise.all([
    Subscription.find({ channel: channelId })
      .populate("subscriber", "username fullName avatar subscribersCount")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 }),
    Subscription.countDocuments({ channel: channelId }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, { subscribers: subscribers.map((s) => s.subscriber), total })
  );
});

const getSubscribedChannels = asyncHandler(async (req, res) => {
  const subs = await Subscription.find({ subscriber: req.user._id })
    .populate("channel", "username fullName avatar subscribersCount")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, subs.map((s) => s.channel), "Subscriptions fetched"));
});

const checkSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const sub = await Subscription.findOne({ subscriber: req.user._id, channel: channelId });
  return res.status(200).json(new ApiResponse(200, { isSubscribed: !!sub }));
});

module.exports = {
  toggleSubscription,
  getChannelSubscribers,
  getSubscribedChannels,
  checkSubscription,
};
