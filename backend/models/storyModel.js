const mongoose = require("mongoose");
const storySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    image: { type: String, required: true },
    description: { type: String, trim: true, maxlength: 150, default: "" },
  },
  { timestamps: true },
);
module.exports = mongoose.model("Story", storySchema);
