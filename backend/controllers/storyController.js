const Story = require("../models/storyModel");
const StoryView = require("../models/storyViewModel");
const { isValidObjectId } = require("mongoose");
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
exports.getStories = async (req, res) => {
  try {
    const { userId } = req.query;
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const stories = await Story.find({ createdAt: { $gte: since } })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .lean();
    const seenIds = isValidObjectId(userId)
      ? await StoryView.find({ user: userId, story: { $in: stories.map((s) => s._id) } }).distinct("story")
      : [];
    const seen = new Set(seenIds.map(String));
    res.json({ stories: stories.map((s) => ({ ...s, seen: seen.has(String(s._id)) })) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.createStory = async (req, res) => {
  try {
    const { userId,description  } = req.body;
    if (!req.file || !isValidObjectId(userId)) {
      return res.status(400).json({ error: "userId and image are required" });
    }
    const fileName = `story-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
    await sharp(req.file.buffer)
      .resize(1080, 1920, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join("uploads", fileName));
    const old = await Story.findOneAndDelete({ user: userId });
    if (old) {
      await StoryView.deleteMany({ story: old._id });
      const oldPath = path.join(__dirname, "..", old.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    await Story.create({ user: userId, image: `/uploads/${fileName}`,description  });
    res.status(201).json({ message: "Story added" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.viewStory = async (req, res) => {
  try {
    const { storyId } = req.params;
    const { userId } = req.body;
    if (!isValidObjectId(userId) || !(await Story.exists({ _id: storyId }))) {
      return res.status(404).json({ error: "Story not found" });
    }
    await StoryView.updateOne(
      { user: userId, story: storyId },
      { $setOnInsert: { user: userId, story: storyId } },
      { upsert: true },
    );
    res.json({ storyId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.deleteExpiredStories = async () => {
  try {
    const before = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const expired = await Story.find({ createdAt: { $lt: before } });
    for (const story of expired) {
      const filePath = path.join(__dirname, "..", story.image);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      await StoryView.deleteMany({ story: story._id });
      await story.deleteOne();
    }
  } catch (err) {
    console.error(err.message);
  }
};