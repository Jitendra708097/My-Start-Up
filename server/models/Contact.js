const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ContactSchema = new Schema({
    name: {
        type: String,
        required: true,
        minLength: 2,
        maxLength: 100,
    },
    email: {    
        type: String,
        required: true,
        unique: true,
    },
    phone: {
        type: String,
        required: false,
        minLength: 10,
        maxLength: 10,
        unique: true,
    },
    message: {
        type: String,
        required: true,
        minLength: 10,
        maxLength: 1000,
    },
    date: {
        type: Date,
        default: Date.now
    }
});

const Contact = mongoose.model('Contact', ContactSchema);
module.exports = Contact;