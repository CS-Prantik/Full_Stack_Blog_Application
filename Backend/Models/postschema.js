const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    title: String,
    content: String,
    tags: [String],
    author: {
      type: mongoose.Schema.Types.ObjectId,
    },
    type: {
        type: String,
        default: 'post' // 'post' or 'story'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);
