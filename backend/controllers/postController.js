const Post = require("../models/postModel");
const Like = require("../models/likeModel");
const Comment = require("../models/commentModel");
const { isValidObjectId } = require("mongoose");
const fs = require("fs");
const path = require("path");
exports.getPosts = async (req, res) => {
  try {
    const { userId } = req.query;
    const posts = await Post.find()
      .populate("user", "name avatar")
      .sort({ createdAt: -1 })
      .lean();
    const likedIds = isValidObjectId(userId)
      ? await Like.find({ user: userId, post: { $in: posts.map((p) => p._id) } }).distinct("post")
      : [];
    const liked = new Set(likedIds.map(String));
    const result = posts.map((post) => ({ ...post, isLiked: liked.has(String(post._id)) }));
    res.status(200).json({ success: true, message: "Read Posts successfully", posts: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
exports.createPost = async (req, res) => {
  try {
    const { description, hashtags, user } = req.body;
    const imagePaths = req.processedImages;
    if (!imagePaths || imagePaths.length === 0) {
      return res.status(400).json({ error: "at least one Image is required" });
    }
    const newPost = await Post.create({ user, image: imagePaths, description, hashtags });
    res.status(201).json({ message: "Post created successfully!", post: newPost });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.toggleLike = async (req, res) => {
  try {
    const { postId } = req.params;
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }
    if (!(await Post.exists({ _id: postId }))) {
      return res.status(404).json({ error: "Post not found" });
    }
    const removed = await Like.findOneAndDelete({ post: postId, user: userId });
    let change = -1;
    if (!removed) {
      const result = await Like.updateOne(
        { post: postId, user: userId },
        { $setOnInsert: { post: postId, user: userId } },
        { upsert: true },
      );
      change = result.upsertedCount;
    }
    const post = await Post.findByIdAndUpdate(postId, { $inc: { likesCount: change } }, { new: true });
    res.json({ postId, isLiked: !removed, likesCount: post.likesCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.updatePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { userId, description, hashtags } = req.body;
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    if (post.user.toString() !== userId) {
      return res.status(403).json({ error: "Not authorized to edit this post" });
    }
    post.description = description;
    post.hashtags = hashtags;
    await post.save();
    res.json({ postId: post._id, description: post.description, hashtags: post.hashtags });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.deletePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { userId } = req.body;
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    if (post.user.toString() !== userId) {
      return res.status(403).json({ error: "Not authorized to delete this post" });
    }
    post.image.forEach((imgPath) => {
      const fullPath = path.join(__dirname, "..", imgPath.replace(/^\/+/, ""));
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    });
    await Promise.all([
      Like.deleteMany({ post: postId }),
      Comment.deleteMany({ post: postId }),
      Post.findByIdAndDelete(postId),
    ]);
    res.json({ postId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.getComments = async (req, res) => {
  try {
    const { postId } = req.params;
    const comments = await Comment.find({ post: postId })
      .populate("user", "name")
      .sort({ createdAt: 1 })
      .lean();
    res.json({ postId, comments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.addComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { userId, text, parentCommentId = null } = req.body;
    if (!userId || !text || !text.trim()) {
      return res.status(400).json({ error: "userId and comment text are required" });
    }
    if (!(await Post.exists({ _id: postId }))) {
      return res.status(404).json({ error: "Post not found" });
    }
    if (parentCommentId && !(await Comment.exists({ _id: parentCommentId, post: postId }))) {
      return res.status(404).json({ error: "Parent comment not found" });
    }
    const comment = await Comment.create({ post: postId, user: userId, text, parentCommentId });
    await comment.populate("user", "name");
    const post = await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } }, { new: true });
    res.status(201).json({ postId, comment, commentsCount: post.commentsCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};