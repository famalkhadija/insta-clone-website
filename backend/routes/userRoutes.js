const express =require("express")
const router=express.Router();
const userController=require("../controllers/userController")
const upload = require("../middleware/upload");
router.post("/createUser", userController.createUser);
router.post("/login",userController.login);
router.put("/updateProfile/:id",upload.single("avatar"),userController.updateProfile);
router.get("/:id",userController.getUserProfile);
module.exports=router;