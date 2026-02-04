const express = require('express');
const router = express.Router();
const { List, ReadingHistory } = require('../Models/library_schema'); // Adjust path as needed
const authMiddleware = require('../OAUTH/auth'); // Your auth middleware

// ============ LISTS ROUTES ============

// Get all lists
router.get('/lists', authMiddleware, async (req, res) => {
    try {
        const lists = await List.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(lists);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get single list
router.get('/lists/:id', authMiddleware, async (req, res) => {
    try {
        const list = await List.findOne({ _id: req.params.id, userId: req.user.id })
            .populate('stories.blogId', 'title subtitle image');
        
        if (!list) {
            return res.status(404).json({ message: 'List not found' });
        }
        res.json(list);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Create list
router.post('/lists', authMiddleware, async (req, res) => {
    try {
        const { name, description, isPrivate } = req.body;
        
        const newList = new List({
            name,
            description: description || '',
            isPrivate: isPrivate || false,
            userId: req.user.id,
            stories: []
        });
        
        await newList.save();
        res.status(201).json(newList);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Update list
router.put('/lists/:id', authMiddleware, async (req, res) => {
    try {
        const { name, description, isPrivate } = req.body;
        
        const list = await List.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { 
                ...(name && { name }),
                ...(description !== undefined && { description }),
                ...(isPrivate !== undefined && { isPrivate })
            },
            { new: true }
        ).populate('stories.blogId', 'title subtitle image');
        
        if (!list) {
            return res.status(404).json({ message: 'List not found' });
        }
        
        res.json(list);
    } catch (error) {
        console.error('Error updating list:', error);
        res.status(500).json({ message: 'Failed to update list', error: error.message });
    }
});

// Delete list
router.delete('/lists/:id', authMiddleware, async (req, res) => {
    try {
        const list = await List.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
        
        if (!list) {
            return res.status(404).json({ message: 'List not found' });
        }
        
        res.json({ message: 'List deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ============ READING HISTORY ROUTES ============

// Get all reading history
router.get('/reading-history', authMiddleware, async (req, res) => {
    try {
        const history = await ReadingHistory.find({ userId: req.user.id })
            .sort({ readAt: -1 });
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Add to reading history
router.post('/reading-history', authMiddleware, async (req, res) => {
    try {
        const { blogId, title, subtitle, author, image } = req.body;
        
        const historyEntry = await ReadingHistory.findOneAndUpdate(
            { userId: req.user.id, blogId },
            {
                userId: req.user.id,
                blogId,
                title,
                subtitle,
                author,
                image,
                readAt: new Date()
            },
            { new: true, upsert: true }
        );
        
        res.json(historyEntry);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Delete single history entry
router.delete('/reading-history/:id', authMiddleware, async (req, res) => {
    try {
        const history = await ReadingHistory.findOneAndDelete({ 
            _id: req.params.id, 
            userId: req.user.id 
        });
        
        if (!history) {
            return res.status(404).json({ message: 'History entry not found' });
        }
        
        res.json({ message: 'History entry deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Clear all history
router.delete('/reading-history', authMiddleware, async (req, res) => {
    try {
        await ReadingHistory.deleteMany({ userId: req.user.id });
        res.json({ message: 'Reading history cleared' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;