const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  bio: {
    type: String,
    default: "",
    maxlength: 5000 // Limit bio length
  },
  bioImage: {
    type: String,
    default: "" // Base64 or URL for bio section image
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Profile', profileSchema);