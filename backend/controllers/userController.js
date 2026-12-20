const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
exports.createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const foundUser = await User.findOne({ email });
    if (foundUser) {
      return res
        .status(409)
        .json({ success: false, message: "user already exist" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    await User.create({ name, email, password: hashedPassword });
    res.status(201).json({ success: true, message: "added to users" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const foundUser = await User.findOne({ email });
    if (!foundUser) {
      return res
        .status(404)
        .json({ message: "You are not a registered user. sign up first" });
    }
    const isMatch = await bcrypt.compare(password, foundUser.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid Credentials" });
    }
    const { password: _, ...userWithoutPassword } = foundUser.toObject();
    return res.status(200).json({
      success: true,
      message: "login successfully",
      foundUser: userWithoutPassword,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
exports.updateProfile=  async (req, res) => {
    try {
          const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
      const updates = {
        name: req.body.name,
        bio: req.body.bio,
      };
      if (req.file) {
              if (user.avatar) {
        const oldPath = path.join(__dirname, "..", user.avatar.replace(/^\/+/, ""));
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
        const uniqueName = `avatar-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
        const outputPath = path.join("uploads/", uniqueName);

        await sharp(req.file.buffer)
          .resize(400, 400, { fit: "cover" })
          .webp({ quality: 80 })
          .toFile(outputPath);
        updates.avatar = `/uploads/${uniqueName}`;
      }
      const updatedUser = await User.findByIdAndUpdate(
        req.params.id,
        updates,
        { new: true }
      ).select("-password");
      // const postsCount = await Post.countDocuments({ user: req.params.id });
      res.json({ user: updatedUser });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };
  exports.getUserProfile=async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};