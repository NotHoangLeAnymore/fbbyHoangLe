const mongoose = require("mongoose");
const { applyTimestamps } = require("./User");

const postSchema = new mongoose.Schema(
  {
    // postId: { type: String, unique: true },
    content: { type: String, required: true },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    comment: 
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        text: { type: String, },
        createdAt: { type: Date, default: Date.now },
      },    
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);
