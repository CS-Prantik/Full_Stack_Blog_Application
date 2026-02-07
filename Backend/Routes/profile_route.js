const express = require('express');
const router = express.Router();
const Profile = require('../Models/profile');
const authMiddleware = require('../OAUTH/auth')
router.get('/profile', authMiddleware, async (req, res) => {
  try {

    let profile = await Profile.findOne({ userId: req.user.id });
    if (!profile) 
    {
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


router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { bio, bioImage } = req.body;
    if (bio && bio.length > 5000) {
      return res.status(400).json({ 
        message: 'Bio exceeds maximum length of 5000 characters' 
      });
    }

    let profile = await Profile.findOne({ userId: req.user.id });
    
    if (!profile) {

      profile = new Profile({
        userId: req.user.id,
        bio: bio || "",
        bioImage: bioImage || ""
      });
    } else {
      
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


router.delete('/delete-bio', authMiddleware, async (req, res) => {
  try {
    let profile = await Profile.findOne({ userId: req.user.id });
    
    if (profile) {
      profile.bio = "";
      profile.bioImage = "";
      await profile.save();
    }

    res.status(200).json({
      message: 'Bio deleted successfully',
      bio: "",
      bioImage: ""
    });
  } catch (error) {
    console.error('Error deleting bio:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;