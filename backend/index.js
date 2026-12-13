const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const app = express();
const port = 7000;
const userRoutes=require("./routes/userRoutes")
const postRoutes=require("./routes/postRoutes")
mongoose.connect("mongodb://localhost:27017/instaCloneDB").then(() => {
  console.log("MongoDB connected")
}
).catch((err)=>{
console.log(err.message);
})
app.use(express.json());//built-in middleware
app.use("/uploads", express.static(path.join(__dirname, "uploads"),{maxAge:"30d"}));
app.use(cors());//third-party middleware
app.use("/users/",userRoutes);
app.use("/posts/",postRoutes);
app.listen(port, () => {
  console.log("server running on", port);
});
 