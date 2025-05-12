/**
 * Seed script — creates demo users + sample videos
 * Usage:  node src/utils/seed.js
 *
 * Works standalone — does NOT need the backend server to be running.
 * Only needs MongoDB running and a valid MONGO_URI in backend/.env
 */

require("dotenv").config();
const mongoose = require("mongoose");

// ─── Inline minimal schemas to avoid slug hook issues ──────────────────────
const bcrypt = require("bcryptjs");
const slugify = require("slugify");

// ── connect ────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/videotube";

// ── seed data ──────────────────────────────────────────────────────────────
const USERS = [
  {
    username: "demouser",
    email: "user@demo.com",
    fullName: "Demo User",
    password: "Demo@1234",
    role: "creator",
    avatar: { url: "https://ui-avatars.com/api/?name=Demo+User&background=ff4444&color=fff&size=200", publicId: "" },
  },
  {
    username: "techcreator",
    email: "creator@demo.com",
    fullName: "Tech Creator",
    password: "Demo@1234",
    role: "creator",
    avatar: { url: "https://ui-avatars.com/api/?name=Tech+Creator&background=378ADD&color=fff&size=200", publicId: "" },
  },
];

const VIDEOS = [
  {
    title: "Getting Started with Node.js and Express",
    description: "A complete beginner guide to building REST APIs with Node.js, Express and MongoDB. We cover routing, middleware, error handling and connecting to a database.",
    category: "Technology",
    tags: ["nodejs", "express", "javascript", "tutorial", "backend"],
    isPublished: true,
    views: 4821,
    likesCount: 312,
    commentsCount: 24,
    videoFile: {
      url: "https://res.cloudinary.com/demo/video/upload/dog.mp4",
      publicId: "seed_video_1",
      duration: 1245,
      format: "mp4",
    },
    thumbnail: {
      url: "https://placehold.co/1280x720/1a1a2e/ffffff?text=Node.js+%26+Express",
      publicId: "seed_thumb_1",
    },
  },
  {
    title: "React Hooks Explained in 20 Minutes",
    description: "Master useState, useEffect, useCallback, useMemo, useContext and custom hooks — all with real-world examples you can use in your projects today.",
    category: "Education",
    tags: ["react", "hooks", "javascript", "frontend", "web"],
    isPublished: true,
    views: 9340,
    likesCount: 718,
    commentsCount: 53,
    videoFile: {
      url: "https://res.cloudinary.com/demo/video/upload/dog.mp4",
      publicId: "seed_video_2",
      duration: 1200,
      format: "mp4",
    },
    thumbnail: {
      url: "https://placehold.co/1280x720/0f3460/ffffff?text=React+Hooks+Deep+Dive",
      publicId: "seed_thumb_2",
    },
  },
  {
    title: "MongoDB Aggregation Pipeline — Full Guide",
    description: "Deep dive into MongoDB aggregation: $match, $group, $project, $lookup, $unwind, $addFields and real performance tips for production queries.",
    category: "Technology",
    tags: ["mongodb", "database", "aggregation", "backend", "nosql"],
    isPublished: true,
    views: 3102,
    likesCount: 205,
    commentsCount: 18,
    videoFile: {
      url: "https://res.cloudinary.com/demo/video/upload/dog.mp4",
      publicId: "seed_video_3",
      duration: 2100,
      format: "mp4",
    },
    thumbnail: {
      url: "https://placehold.co/1280x720/16213e/ffffff?text=MongoDB+Aggregation",
      publicId: "seed_thumb_3",
    },
  },
  {
    title: "Redux Toolkit — State Management Made Easy",
    description: "Stop wrestling with plain Redux boilerplate. Learn Redux Toolkit: createSlice, createAsyncThunk, RTK Query and how to wire it all into a React app.",
    category: "Education",
    tags: ["redux", "react", "state-management", "javascript"],
    isPublished: true,
    views: 6750,
    likesCount: 498,
    commentsCount: 37,
    videoFile: {
      url: "https://res.cloudinary.com/demo/video/upload/dog.mp4",
      publicId: "seed_video_4",
      duration: 1860,
      format: "mp4",
    },
    thumbnail: {
      url: "https://placehold.co/1280x720/0d1117/61dafb?text=Redux+Toolkit",
      publicId: "seed_thumb_4",
    },
  },
  {
    title: "JWT Authentication — Access and Refresh Tokens",
    description: "Build a secure auth system from scratch: sign tokens, verify them, implement refresh token rotation, store tokens safely and protect your API routes.",
    category: "Technology",
    tags: ["jwt", "auth", "security", "nodejs", "backend"],
    isPublished: true,
    views: 11200,
    likesCount: 890,
    commentsCount: 71,
    videoFile: {
      url: "https://res.cloudinary.com/demo/video/upload/dog.mp4",
      publicId: "seed_video_5",
      duration: 1560,
      format: "mp4",
    },
    thumbnail: {
      url: "https://placehold.co/1280x720/1e1e2e/cba6f7?text=JWT+Auth+Guide",
      publicId: "seed_thumb_5",
    },
  },
  {
    title: "Tailwind CSS Crash Course for Beginners",
    description: "Learn Tailwind CSS utility classes, responsive design, dark mode, custom themes and how to build beautiful layouts without writing a single line of custom CSS.",
    category: "Education",
    tags: ["tailwind", "css", "frontend", "design", "web"],
    isPublished: true,
    views: 15400,
    likesCount: 1102,
    commentsCount: 88,
    videoFile: {
      url: "https://res.cloudinary.com/demo/video/upload/dog.mp4",
      publicId: "seed_video_6",
      duration: 3600,
      format: "mp4",
    },
    thumbnail: {
      url: "https://placehold.co/1280x720/0f172a/38bdf8?text=Tailwind+CSS",
      publicId: "seed_thumb_6",
    },
  },
];

// ── helpers ────────────────────────────────────────────────────────────────
function makeSlug(title) {
  return slugify(title, { lower: true, strict: true });
}

async function run() {
  console.log("\n🔌 Connecting to MongoDB...");
  console.log(`   URI: ${MONGO_URI}\n`);

  await mongoose.connect(MONGO_URI, {
    serverSelectionTimeoutMS: 8000,
  });
  console.log("✅ Connected to MongoDB\n");

  const db = mongoose.connection.db;

  // ── wipe previous seed ────────────────────────────────────────────────
  console.log("🧹 Clearing previous seed data...");
  await db.collection("users").deleteMany({ email: { $in: USERS.map((u) => u.email) } });
  await db.collection("videos").deleteMany({ "videoFile.publicId": { $regex: /^seed_video_/ } });
  console.log("   Done.\n");

  // ── create users (hash passwords manually since we bypass hooks) ──────
  console.log("👤 Creating users...");
  const hashedUsers = await Promise.all(
    USERS.map(async (u) => ({
      ...u,
      password: await bcrypt.hash(u.password, 12),
      isActive: true,
      isVerified: true,
      subscribersCount: 0,
      subscribedToCount: 0,
      watchHistory: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }))
  );
  const userResult = await db.collection("users").insertMany(hashedUsers);
  const userIds = Object.values(userResult.insertedIds);
  console.log(`   ✅ Created ${userIds.length} users\n`);

  // ── create videos ──────────────────────────────────────────────────────
  console.log("🎬 Creating videos...");
  const now = new Date();
  const videoDocuments = VIDEOS.map((v, i) => ({
    ...v,
    slug: makeSlug(v.title) + "-" + (i + 1),
    owner: userIds[i % userIds.length],
    dislikesCount: 0,
    playlist: [],
    createdAt: new Date(now - (VIDEOS.length - i) * 24 * 60 * 60 * 1000), // stagger dates
    updatedAt: new Date(),
  }));
  const videoResult = await db.collection("videos").insertMany(videoDocuments);
  console.log(`   ✅ Created ${Object.keys(videoResult.insertedIds).length} videos\n`);

  // ── summary ────────────────────────────────────────────────────────────
  console.log("━".repeat(48));
  console.log("🎉 Seed complete!\n");
  console.log("🔑 Login credentials:");
  USERS.forEach((u) => {
    console.log(`   📧 ${u.email}`);
    console.log(`   🔒 Demo@1234\n`);
  });
  console.log("🌐 Open: http://localhost:3000");
  console.log("━".repeat(48));

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("\n❌ Seed FAILED:", err.message);
  if (err.message.includes("ECONNREFUSED") || err.message.includes("connect")) {
    console.error("\n💡 Fix: MongoDB is not running.");
    console.error("   Windows → open PowerShell as Admin and run:");
    console.error("   net start MongoDB\n");
    console.error("   OR install MongoDB from:");
    console.error("   https://www.mongodb.com/try/download/community\n");
  }
  process.exit(1);
});
