const express = require('express');
const router = express.Router();
const Profile = require('../Models/profile');
const authMiddleware = require('../OAUTH/auth');

// GET user profile bio
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    // Find or create profile for this user
    let profile = await Profile.findOne({ userId: req.user.id });
    
    if (!profile) {
      // Create empty profile if doesn't exist
      profile = new Profile({
        userId: req.user.id,
        bio: "",
        bioImage: ""
      });
      await profile.save();
    }

    res.json({
      bio: profile.bio,
      bioImage: profile.bioImage
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE user profile bio
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { bio, bioImage } = req.body;

    // Validate bio length
    if (bio && bio.length > 5000) {
      return res.status(400).json({ 
        message: 'Bio exceeds maximum length of 5000 characters' 
      });
    }

    // Find or create profile
    let profile = await Profile.findOne({ userId: req.user.id });
    
    if (!profile) {
      // Create new profile
      profile = new Profile({
        userId: req.user.id,
        bio: bio || "",
        bioImage: bioImage || ""
      });
    } else {
      // Update existing profile
      if (bio !== undefined) profile.bio = bio;
      if (bioImage !== undefined) profile.bioImage = bioImage;
    }

    await profile.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      bio: profile.bio,
      bioImage: profile.bioImage
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;