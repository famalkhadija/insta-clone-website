const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const storyController = require("../controllers/storyController");
router.get("/getStories", storyController.getStories);
router.post("/createStory", upload.single("image"), storyController.createStory);
router.put("/view/:storyId", storyController.viewStory);
module.exports = router;