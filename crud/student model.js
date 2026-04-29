const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Student name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long'],
        maxlength: [50, 'Name cannot exceed 50 characters'],
        match: [/^[a-zA-Z\s]+$/, 'Name can only contain alphabets and spaces']
    },
    rollNumber: {
        type: String,
        required: [true, 'Roll number is required'],
        unique: true,
        trim: true,
        uppercase: true,
        match: [/^[A-Z]{2,3}\d{3,5}$/, 'Roll number must be 2-3 letters followed by 3-5 digits (e.g., CS101, BCT2004)']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address']
    },
    company: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true,
        minlength: [2, 'Company name must be at least 2 characters long']
    },
    package: {
        type: Number,
        required: [true, 'Package amount is required'],
        min: [0, 'Package cannot be negative'],
        max: [200, 'Package amount seems unrealistically high (max 200 LPA)']
    },
    status: {
        type: String,
        required: [true, 'Status is required'],
        enum: {
            values: ['Placed', 'Pending', 'Rejected'],
            message: '{VALUE} is not a valid status'
        },
        default: 'Pending'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Student', studentSchema);