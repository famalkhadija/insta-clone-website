const express = require("express");
const router = express.Router();
const sharp = require("sharp");
const upload = require("../middleware/upload");
const path = require("path");
const fs = require("fs");
const postController = require("../controllers/postController");
const uploadDir = "uploads/";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const processImages = async (req, res, next) => {
  if (!req.files || req.files.length === 0) return next();
  try {
    req.processedImages = await Promise.all(
      req.files.map(async (file) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
        await sharp(file.buffer)
          .resize(1080, 1080, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(path.join(uploadDir, uniqueName));
        return `/uploads/${uniqueName}`;
      }),
    );
    next();
  } catch (err) {
    return res.status(400).json({ message: "upload valid image." });
  }
};
router.get("/getPosts", postController.getPosts);
router.post("/createPost", upload.array("image", 10), processImages, postController.createPost);
router.put("/like/:postId", postController.toggleLike);
router.put("/updatePost/:postId", postController.updatePost);
router.delete("/deletePost/:postId", postController.deletePost);
router.get("/comments/:postId", postController.getComments);
router.post("/comment/:postId", postController.addComment);
module.exports = router;