const User = require("../models/userModel");
const bcrypt = require("bcrypt");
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
