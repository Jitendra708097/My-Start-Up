const Contact = require('../models/Contact');

// Submit contact form
const submitContactForm = async(req, res) => {
    // Logic to handle contact form submission
    const { name, email, message, phone } = req.body;
    if (!name || !email || !message) {
        return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    try {
        const newContact = new Contact({ name, email, message, phone });
        await newContact.save();
        return res.status(201).json({ message: 'Contact form submitted successfully' });
    } catch (error) {
        return res.status(500).json({ message: `Server error ${error}` });
    }
};

// Get all contacts
const getContacts = async(req, res) => {
    
    try {
        const contacts = await Contact.find().sort({ date: -1 });
        res.status(200).json({message: 'Contacts fetched successfully', data: contacts });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

// Delete contact by ID
const deleteContact = async(req, res) => {
    const contactId = req.params.id;
    if (!contactId) {
        res.status(400).json({ error: 'Contact ID is required' });
        return;
    }

    try {
        await Contact.findByIdAndDelete(contactId);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
        return;
    }
    res.status(200).json({ message: `Contact with id ${contactId} deleted successfully` });
};  

module.exports = {
    submitContactForm,
    getContacts,
    deleteContact
};