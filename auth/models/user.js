const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    email: {
        type: String,
        unique: true,
        required: true,
        trim: true,
        lowercase: true,

    },
    password: {
        required: true,
        type: String,

    },
    role: {
        type: String,
        enum: ['admin', 'user'],
        default: 'user',

    },
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);