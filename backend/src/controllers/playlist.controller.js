const Playlist = require("../models/Playlist");
const Video = require("../models/Video");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

const createPlaylist = asyncHandler(async (req, res) => {
  const { name, description, isPublic } = req.body;
  const playlist = await Playlist.create({
    name,
    description,
    owner: req.user._id,
    isPublic: isPublic !== false,
  });
  return res.status(201).json(new ApiResponse(201, playlist, "Playlist created"));
});

const getUserPlaylists = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const isOwner = String(userId) === String(req.user?._id);

  const filter = { owner: userId };
  if (!isOwner) filter.isPublic = true;

  const playlists = await Playlist.find(filter)
    .populate({ path: "videos", select: "title thumbnail views", options: { limit: 1 } })
    .sort({ createdAt: -1 });

  return res.status(200).json(new ApiResponse(200, playlists, "Playlists fetched"));
});

const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  const playlist = await Playlist.findById(playlistId)
    .populate("owner", "username fullName avatar")
    .populate({
      path: "videos",
      match: { isPublished: true },
      populate: { path: "owner", select: "username fullName avatar" },
    });

  if (!playlist) throw new ApiError(404, "Playlist not found");
  if (!playlist.isPublic && String(playlist.owner._id) !== String(req.user?._id)) {
    throw new ApiError(403, "This playlist is private");
  }

  return res.status(200).json(new ApiResponse(200, playlist, "Playlist fetched"));
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  const [playlist, video] = await Promise.all([
    Playlist.findById(playlistId),
    Video.findById(videoId),
  ]);

  if (!playlist) throw new ApiError(404, "Playlist not found");
  if (!video) throw new ApiError(404, "Video not found");
  if (String(playlist.owner) !== String(req.user._id)) {
    throw new ApiError(403, "You don't own this playlist");
  }
  if (playlist.videos.includes(videoId)) {
    throw new ApiError(400, "Video already in playlist");
  }

  playlist.videos.push(videoId);
  await playlist.save();

  return res.status(200).json(new ApiResponse(200, playlist, "Video added to playlist"));
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) throw new ApiError(404, "Playlist not found");
  if (String(playlist.owner) !== String(req.user._id)) {
    throw new ApiError(403, "You don't own this playlist");
  }

  playlist.videos = playlist.videos.filter((v) => String(v) !== videoId);
  await playlist.save();

  return res.status(200).json(new ApiResponse(200, playlist, "Video removed from playlist"));
});

const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) throw new ApiError(404, "Playlist not found");
  if (String(playlist.owner) !== String(req.user._id)) {
    throw new ApiError(403, "You don't own this playlist");
  }

  await Playlist.findByIdAndDelete(playlistId);
  return res.status(200).json(new ApiResponse(200, {}, "Playlist deleted"));
});

const updatePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const { name, description, isPublic } = req.body;

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) throw new ApiError(404, "Playlist not found");
  if (String(playlist.owner) !== String(req.user._id)) {
    throw new ApiError(403, "You don't own this playlist");
  }

  if (name) playlist.name = name;
  if (description !== undefined) playlist.description = description;
  if (isPublic !== undefined) playlist.isPublic = isPublic;

  await playlist.save();
  return res.status(200).json(new ApiResponse(200, playlist, "Playlist updated"));
});

module.exports = {
  createPlaylist,
  getUserPlaylists,
  getPlaylistById,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  deletePlaylist,
  updatePlaylist,
};
