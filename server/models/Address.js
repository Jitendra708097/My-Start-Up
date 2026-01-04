const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // required: true
  },

  // Personal Info
  name: {
    type: String,
    required: true,
    trim: true
  },

  isActive: {
    type: Boolean,
    default: true
  },

  mobileNumber: {
    type: String,
    required: true,
    trim: true
  },

  // Address Details
  houseNumber: {
    type: String,
    required: true,
    trim: true
  },

  street: {
    type: String,
    required: true,
    trim: true
  },

  area: {
    type: String,
    required: true,
    trim: true
  },

  city: {
    type: String,
    required: true,
    trim: true
  },

  state: {
    type: String,
    required: true,
    trim: true
  },

  pincode: {
    type: String,
    required: true,
    trim: true
  },

  // Optional
  landmark: {
    type: String,
    trim: true,
    default: ''
  },

  label: {
    type: String,
    enum: ['Home', 'Work', 'Other'],
    default: 'Home'
  },

  isDefault: {
    type: Boolean,
    default: false
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Address = mongoose.model('Address', addressSchema);

module.exports =  Address;