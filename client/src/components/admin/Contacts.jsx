import { useEffect, useState } from 'react';
import { FaEnvelope, FaTrash } from 'react-icons/fa';
import { fetchContactsApi, deleteContactApi } from './adminApi';
import toast from 'react-hot-toast';

const Contacts = () => {

    const [contacts, setContacts] = useState([]);

    useEffect(() => {
        fetchContacts();
    }, []);

    // Fetch contacts from API
    const fetchContacts = async () => {
        try {
            const response = await fetchContactsApi();
            setContacts(response.data.data || []);
        }
        catch (error) {
            console.error('Error fetching contacts:', error);
            toast.error('Failed to fetch contacts');
        }
    };

    // Delete contact handler
    const handleDeleteContact = async (contactId) => {
        if (!window.confirm('Are you sure you want to delete this contact?')) return;
        try {
            await deleteContactApi(contactId);
            toast.success('Contact deleted successfully');
            fetchContacts();
        }
        catch (error) {
            console.error('Error deleting contact:', error);
            toast.error('Failed to delete contact');
        }
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">Contact Form Submissions</h2>
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="p-6 border-b">
                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <FaEnvelope /> All Contacts
                    </h2>
                </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left font-semibold text-gray-700">Name</th>
                              <th className="px-4 py-3 text-left font-semibold text-gray-700">Email</th>
                              <th className="px-4 py-3 text-left font-semibold text-gray-700">Phone</th>
                              <th className="px-4 py-3 text-left font-semibold text-gray-700">Message</th>    
                              <th className="px-4 py-3 text-left font-semibold text-gray-700">Date</th>
                              <th className="px-4 py-3 text-center font-semibold text-gray-700">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {contacts.length > 0 ? (
                              contacts.map((contact) => (
                                <tr key={contact._id} className="hover:bg-gray-50 transition">
                                  <td className="px-4 py-3 font-medium text-gray-900">{contact.name}</td>
                                  <td className="px-4 py-3 text-gray-600">{contact.email}</td>
                                  <td className="px-4 py-3 text-gray-600">{contact.phone || '-'}</td>
                                  <td className="px-4 py-3 text-gray-600 text-sm">{contact.message}</td>
                                  <td className="px-4 py-3 text-gray-600">{new Date(contact.date).toLocaleString()}</td>
                                  <td className="px-4 py-3 text-center">
                                    <button
                                      onClick={() => handleDeleteContact(contact._id)}
                                      className="flex items-center justify-center gap-1 px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition cursor-pointer"
                                      title="Delete Contact"
                                    >
                                      <FaTrash className="text-xs" /> Delete
                                    </button>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="6" className="px-4 py-4 text-center text-gray-500">
                                  No contact submissions found
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
    )
}

export default Contacts;