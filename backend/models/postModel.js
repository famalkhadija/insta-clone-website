const mongoose = require("mongoose");
const postSchema = new mongoose.Schema(
  {
    image: { type: [String], required: true },
    description: { type: String, required: true, trim: true },
    hashtags: { type: String, required: true, trim: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
module.exports = mongoose.model("Post", postSchema);