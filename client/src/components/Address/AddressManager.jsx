
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { FaMapMarkerAlt, FaPlus, FaCheckCircle, FaTrash, FaPen } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAddresses, deleteAddress, selectAddress } from '../../redux/slices/addressSlice';
import toast from 'react-hot-toast';

const AddressManager = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { savedAddresses, selectedAddressId, loading } = useSelector((state) => state.address);
  const [localSelectedId, setLocalSelectedId] = useState(null);

  // Fetch addresses on component mount
  useEffect(() => {
    dispatch(fetchAddresses());
  }, [dispatch]);

  // Sync local selection with Redux state
  useEffect(() => {
    if (selectedAddressId) {
      setLocalSelectedId(selectedAddressId);
    } else if (savedAddresses.length > 0 && !localSelectedId) {
      setLocalSelectedId(savedAddresses[0]._id);
    }
  }, [selectedAddressId, savedAddresses, localSelectedId]);

  // Format address helper
  const formatAddress = (addr) => {
    return `${addr.street}, ${addr.city}, ${addr.state} - ${addr.pincode}`;
  };

  // Handle address selection
  const handleAddressSelect = (addr) => {
    setLocalSelectedId(addr._id);
    dispatch(selectAddress(addr._id));
  };

  // Handle delete address
  const handleDeleteAddress = async (e, id) => {
    e.stopPropagation(); // Prevent triggering selection click
    
    if (!id) {
      toast.error("Cannot delete address. Invalid ID.");
      return;
    }

    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        await dispatch(deleteAddress(id)).unwrap();
        // Address will be removed from state automatically
      } catch (error) {
        console.error('Failed to delete address:', error);
      }
    }
  };

  // Handle edit address
  const handleEdit = (e, addr) => {
    e.stopPropagation(); // Prevent triggering selection click
    navigate(`/address/edit/${addr._id}`);
  };

  // Loading state
  if (loading && savedAddresses.length === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm p-8 mb-6 border border-gray-100 text-center">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mx-auto mb-4"></div>
            <div className="h-20 bg-gray-200 rounded mb-3"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6 border border-gray-100">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-gray-700 flex items-center gap-2">
            <FaMapMarkerAlt className="text-orange-600" /> Delivery Address
          </h2>
          <button 
            onClick={() => navigate('/address')}
            className="cursor-pointer text-sm text-orange-600 font-semibold hover:text-orange-800 flex items-center gap-1 transition-colors"
          >
            <FaPlus size={12} /> Add New Address
          </button>
        </div>

        {/* Content Logic */}
        {savedAddresses.length > 0 ? (
          <div className="space-y-3">
            {savedAddresses.map((addr) => {
              const isSelected = localSelectedId === addr._id;

              return (
                <div 
                  key={addr._id}
                  onClick={() => handleAddressSelect(addr)}
                  className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all flex justify-between items-start group ${
                    isSelected 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {/* Address Details */}
                  <div className="flex-1 pr-10">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                        isSelected 
                          ? 'bg-green-200 text-green-800' 
                          : 'bg-gray-200 text-gray-600'
                      }`}>
                        {addr.label || 'Home'}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {formatAddress(addr)}
                    </p>
                    <p className="text-gray-500 text-xs mt-1">
                      Phone: {addr.mobileNumber}
                    </p>
                  </div>
                  
                  {/* Selection & Actions Area */}
                  <div className="ml-4 flex flex-col items-end justify-between h-full gap-2">
                    {/* Checkmark Icon */}
                    <div>
                      {isSelected ? (
                        <FaCheckCircle className="text-green-600" size={20} />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300 group-hover:border-gray-400" />
                      )}
                    </div>

                    {/* Management Buttons (Edit/Delete) */}
                    <div className="flex gap-3 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* Edit Address Button */}
                      <button 
                        onClick={(e) => handleEdit(e, addr)}
                        className="cursor-pointer text-gray-400 hover:text-blue-600 transition-colors"
                        title="Edit"
                        disabled={loading}
                      >
                        <FaPen size={14} />
                      </button>

                      {/* Delete Address Button */}
                      <button 
                        onClick={(e) => handleDeleteAddress(e, addr._id)}
                        className="cursor-pointer text-gray-400 hover:text-red-600 transition-colors"
                        title="Delete"
                        disabled={loading}
                      >
                        <FaTrash size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <FaMapMarkerAlt className="text-4xl text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 mb-4">No addresses found</p>
            <button 
              onClick={() => navigate('/address')}
              className="bg-gray-800 text-white px-6 py-2 rounded-lg text-sm hover:bg-black cursor-pointer shadow-md transition-all"
            >
              Add Your First Address
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressManager;