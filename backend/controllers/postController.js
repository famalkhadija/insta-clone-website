const Post = require("../models/postModel");
exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({createdAt:-1});
    res.status(200).json({
      success: "true",
      message: "Read Posts successsfully",
      posts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
exports.createPost = async (req, res) => {
  try {
       console.log("Body:", req.body);
    console.log("File:", req.file);
    const { description, hashtags } = req.body;
    const imageFile = req.file;

    if (!imageFile) {
      return res.status(400).json({ error: "Image is required" });
    }

    const imagePath = `/uploads/${imageFile.filename}`;

    const newPost = await Post.create({
      image: imagePath,
      description,
      hashtags,
    });

    res.status(201).json({
      message: "Post created successfully!",
      post: newPost,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
