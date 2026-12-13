const express =require("express")
const router=express.Router();
const multer = require("multer");
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");
const postController=require("../controllers/postController");
const uploadDir = "uploads/";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("only image files allowed"), false);
    }
  },
});
const processImage = async (req, res, next) => {
  if (!req.file) return next();
  try {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
    const outputPath = path.join(uploadDir, uniqueName);
    await sharp(req.file.buffer)
      .resize(1080, 1080, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(outputPath);
    req.file.filename = uniqueName;
    req.file.path = outputPath;
    next();
  } catch (err) {
    return res.status(400).json({
      message: "upload valid image.",
    });
  }
};
router.get("/getPosts",postController.getPosts);
router.post("/createPost",upload.single("image"),processImage, postController.createPost );
module.exports=router;