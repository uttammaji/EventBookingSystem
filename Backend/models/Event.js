const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    date: {
        type: Date,
        required: [true, 'Date is required']
    },
    time: {
        type: String,
        default: '00:00'
    },
    location: {
        type: String,
        required: [true, 'Location is required']
    },
    ticketPrice: {
        type: Number,
        required: [true, 'Ticket price is required'],
        min: 0
    },
    category: {
        type: String,
        default: 'General'
    },
    totalSeats: {
        type: Number,
        default: 100,
        min: 1
    },
    availableSeats: {
        type: Number,
        default: 100,
        min: 0
    },
    imageUrl: {
        type: String,
        default: ''
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);