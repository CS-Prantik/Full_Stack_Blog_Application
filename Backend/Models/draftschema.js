const mongoose = require("mongoose");

const draftSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "Untitled Draft"
    },
    content: {
      type: String,
      default: ""
    },
    tags: [String],
    importUrl: String,
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Draft", draftSchema);
