import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { v2 as cloudinary } from "cloudinary";

import Memory from "./models/Memory.js";

const app = express();
const PORT = process.env.PORT || 4000;

// ---- cloudinary config (reads from .env) ----
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ---- multer uploads straight to cloudinary, no local disk needed ----
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "khushi-birthday",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 1200, height: 1200, crop: "limit" }],
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB max
});

app.use(cors());
app.use(express.json());

// ---- connect to MongoDB Atlas, then start the server only once connected ----
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB Atlas");
    app.listen(PORT, () => {
      console.log(`Khushi's birthday backend running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// GET all memories, oldest first (same order the grid expects)
app.get("/api/memories", async (req, res) => {
  try {
    const memories = await Memory.find().sort({ createdAt: 1 });
    res.json(memories);
  } catch (err) {
    console.error("Fetch memories failed:", err);
    res.status(500).json({ error: "Could not fetch memories" });
  }
});

// POST a new memory — image goes to Cloudinary, url + caption saved in MongoDB
app.post("/api/memories", upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Image is required" });

  try {
    const memory = await Memory.create({
      image: req.file.path, // Cloudinary secure URL
      caption: req.body.caption || "our memory together",
    });
    res.status(201).json(memory);
  } catch (err) {
    console.error("Save memory failed:", err);
    res.status(500).json({ error: "Could not save memory" });
  }
});

// PUT update a caption
app.put("/api/memories/:id", async (req, res) => {
  try {
    const memory = await Memory.findByIdAndUpdate(
      req.params.id,
      { caption: req.body.caption },
      { new: true } // return the updated document
    );
    if (!memory) return res.status(404).json({ error: "Not found" });
    res.json(memory);
  } catch (err) {
    console.error("Update caption failed:", err);
    res.status(500).json({ error: "Could not update caption" });
  }
});