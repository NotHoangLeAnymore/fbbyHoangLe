const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const router = express.Router();
const User = require("../models/User");

router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    // Check user tồn tại
    const isExistedUser = await User.findOne({ username });
    if (isExistedUser) {
      return res.status(400).json({ message: "Username đã tồn tại!!" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    /// Tạo user và lưu vào Mongo
    const newUser = new User({
      username: username,
      password: hashedPassword,
    });
    await newUser.save();

    // Tạo JWT để trả về
    const token = jwt.sign(
      {
        userId: newUser._id,
      },
      process.env.JWT_SECRET
    );

    res.status(201).json({
      message: "Tạo tài khoản thành công",
      id: newUser._id,
      username: newUser.username,
      token: token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res
        .status(401)
        .json({ message: "Bạn cần điền Tài khoản hoặc Mật khẩu" });

    // Check user tồn tại
    const isExistedUser = await User.findOne({ username });
    if (!isExistedUser) {
      return res.status(403).json({ message: "Username không tồn tại!!" });
    }

    // So sánh hashed Mật Khẩu
    const isMatchPassword = await bcrypt.compare(
      password,
      isExistedUser.password
    );
    if (!isMatchPassword)
      return res.status(400).json({ message: "Sai tài khoản hoặc mật khẩu" });

    const token = jwt.sign({ id: isExistedUser._id }, process.env.JWT_SECRET);

    res.status(201).json({
      message: "Đăng nhập thành công",
      token: token,
      id: isExistedUser._id,
      username: isExistedUser.username,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
