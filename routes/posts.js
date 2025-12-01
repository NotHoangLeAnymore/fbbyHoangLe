const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Post = require("../models/Post");
const authmw = require("../middleware/authmw");
const { findByIdAndDelete } = require("../models/User");

// ==========================
// 1. Tạo bài viết (CREATE)
// ==========================
router.post("/", authmw, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content)
      return res
        .status(400)
        .json({ message: "Bài viết bắt buộc phải nhập nội dung" });

    const newPost = new Post({
      content,
      author: req.user.id, // middleware đã gán req.user.id từ token
    });

    await newPost.save();

    res.status(201).json({
      message: "Tạo bài viết thành công",
      post: newPost,
      comment: newPost.comment,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ==========================
// 2. Xem tất cả bài viết (READ ALL)
// ==========================
router.get("/all", authmw, async (req, res) => {
  try {
    const posts = await Post.find();
    res.status(200).json(posts);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ==========================
// 3. Xem bài viết theo id (GET _id)
// ==========================
router.get("/:id", authmw, async (req, res) => {
  try {
    // Phần này để khi cố nhập sai ID bài viết
    // Code sẽ chạy đến return ... " Bài viết với ID này không tồn tại"
    // Nếu không có sẽ bị nhảy sang Catch luôn
    const id = req.params.id;

    // Kiểm tra ID hợp lệ
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    const post = await Post.findById(id);
    if (!post)
      return res
        .status(400)
        .json({ message: " Bài viết với ID này không tồn tại" });

    res.status(200).json(post);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ==========================
// 4. Sửa bài viết (UPDATE)
// ==========================
router.put("/:id", authmw, async (req, res) => {
  try {
    // Kiếm tra ID bài viết có tồn tại ??
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Không có bài viết với ID này" });
    }

    const post = await Post.findById(id);
    // if (!post)
    //   return res.status(404).json({ message: "Không có bài viết với ID này" });

    const { content } = req.body;
    if (!content)
      return res
        .status(400)
        .json({ message: "Bạn chưa nhập bất cứ nội dung nào" });

    // phân quyền sửa bài viết
    if (post.author.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Bạn không thể sửa bài viết này" });
    }

    post.content = content;
    await post.save();

    res
      .status(200)
      .json({ id: `Bài viết với ID ${id}`, message: "Đã được sửa lại", post });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ==========================
// 5. Xoá bài viết (DELETE)
// ==========================
router.delete("/:id", authmw, async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ message: "Không tìm thấy ID bài viết này để xoá" });
    }

    const post = await Post.findById(id);

    // phân quyền xoá bài viết
    if (post.author.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Bạn không thể xoá bài viết này" });
    }

    await Post.findByIdAndDelete(id);

    // await post.save();

    res.status(200).json({ message: `Bài viết với ID ${id} đã bị xoá` });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ==========================
// 6. Tính năng cmt
// ==========================
router.patch("/:id", authmw, async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy bài viết bạn định cmt" });
    }

    const post = await Post.findById(id);

    const { text } = req.body;
    if (!text)
      return res
        .status(400)
        .json({ message: "Bạn chưa viết nội dung bình luận" });

    post.comment = {
      // user: req.user.id,
      text: text,
      createAt: new Date(),
    };

    await post.save();

    res
      .status(200)
      .json({ message: `Ai đó đã bình luận bài viết ID ${id}`, post });
  } catch (error) {}
});

module.exports = router;
