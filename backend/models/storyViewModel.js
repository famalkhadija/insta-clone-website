const mongoose = require("mongoose");
const storyViewSchema = new mongoose.Schema(
  {
    story: { type: mongoose.Schema.Types.ObjectId, ref: "Story", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);
storyViewSchema.index({ user: 1, story: 1 }, { unique: true });
storyViewSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });
module.exports = mongoose.model("StoryView", storyViewSchema);