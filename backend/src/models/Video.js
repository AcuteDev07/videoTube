const mongoose = require("mongoose");
const slugify = require("slugify");

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Video title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    slug: {
      type: String,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },
    videoFile: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
      duration: { type: Number, default: 0 },
      format: { type: String },
      size: { type: Number },
    },
    thumbnail: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    views: { type: Number, default: 0 },
    likesCount: { type: Number, default: 0 },
    dislikesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    category: {
      type: String,
      enum: [
        "Education", "Entertainment", "Gaming", "Music",
        "News", "Science", "Sports", "Technology", "Travel", "Other",
      ],
      default: "Other",
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    playlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Playlist" }],
  },
  { timestamps: true }
);

videoSchema.pre("save", async function (next) {
  if (!this.isModified("title")) return next();
  const base = slugify(this.title, { lower: true, strict: true });
  let slug = base;
  let count = 1;
  while (await mongoose.model("Video").findOne({ slug, _id: { $ne: this._id } })) {
    slug = `${base}-${count++}`;
  }
  this.slug = slug;
  next();
});

videoSchema.index({ title: "text", description: "text", tags: "text" });
videoSchema.index({ owner: 1, createdAt: -1 });
videoSchema.index({ isPublished: 1, views: -1 });
videoSchema.index({ category: 1 });

module.exports = mongoose.model("Video", videoSchema);
