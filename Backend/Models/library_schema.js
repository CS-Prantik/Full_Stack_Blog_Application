const mongoose = require('mongoose');

const listSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        maxlength: 60
    },
    description: {
        type: String,
        maxlength: 280,
        default: ''
    },
    isPrivate: {
        type: Boolean,
        default: false
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    stories: [{
        blogId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Post'
        },
        addedAt: {
            type: Date,
            default: Date.now
        }
    }]
}, {
    timestamps: true
});


const readingHistorySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    blogId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
        required: true
    },
    title: String,
    subtitle: String,
    author: String,
    image: String,
    readAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

readingHistorySchema.index({ userId: 1, blogId: 1 }, { unique: true });

const List = mongoose.model('List', listSchema);
const ReadingHistory = mongoose.model('ReadingHistory', readingHistorySchema);

module.exports = { List, ReadingHistory };