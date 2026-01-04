import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateAddress, fetchAddresses } from '../../redux/slices/addressSlice';
import { addressSchema } from '../../utils/validationSchema';
import { FaMapMarkerAlt, FaArrowLeft, FaSave } from 'react-icons/fa';
import toast from 'react-hot-toast';

const UpdateAddress = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { savedAddresses, loading } = useSelector((state) => state.address);
  
  // Find the address to edit
  const addressToEdit = savedAddresses.find(addr => addr._id === id);

  // Initialize react-hook-form with zod validation
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: '',
      street: '',
      city: '',
      state: '',
      pincode: '',
      mobileNumber: '',
      landmark: '',
      isDefault: false
    }
  });

  // Fetch addresses if not loaded
  useEffect(() => {
    if (!addressToEdit && savedAddresses.length === 0) {
      dispatch(fetchAddresses());
    }
  }, [addressToEdit, savedAddresses.length, dispatch]);

  // Populate form with existing address data
  useEffect(() => {
    if (addressToEdit) {
      reset({
        label: addressToEdit.label || '',
        street: addressToEdit.street || '',
        city: addressToEdit.city || '',
        state: addressToEdit.state || '',
        pincode: addressToEdit.pincode || '',
        mobileNumber: addressToEdit.mobileNumber || '',
        landmark: addressToEdit.landmark || '',
        isDefault: addressToEdit.isDefault || false
      });
    }
  }, [addressToEdit, reset]);

  // Handle form submission
  const onSubmit = async (data) => {
    try {
      await dispatch(updateAddress({ 
        id, 
        updatedAddress: data 
      })).unwrap();
      
      toast.success('Address updated successfully!');
      navigate(-1); // Go back to previous page
    } catch (error) {
      console.error('Failed to update address:', error);
      toast.error(error || 'Failed to update address. Please try again.');
    }
  };

  // If address not found
  if (!addressToEdit && !loading && savedAddresses.length > 0) {
    return (
      <div className="max-w-2xl mx-auto mt-8 p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 mb-4">Address not found</p>
          <button
            onClick={() => navigate(-1)}
            className="cursor-pointer bg-gray-800 text-white px-6 py-2 rounded-lg hover:bg-black transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading || !addressToEdit) {
    return (
      <div className="max-w-2xl mx-auto mt-8 p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-8 p-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="cursor-pointer text-gray-600 hover:text-gray-800 transition-colors"
            type="button"
          >
            <FaArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FaMapMarkerAlt className="text-orange-600" />
            Update Address
          </h2>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Address Label */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Address Label <span className="text-red-500">*</span>
            </label>
            <select
              {...register('label')}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all ${
                errors.label ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Select Label</option>
              <option value="Home">Home</option>
              <option value="Work">Work</option>
              <option value="Other">Other</option>
            </select>
            {errors.label && (
              <p className="text-red-500 text-xs mt-1">{errors.label.message}</p>
            )}
          </div>

          {/* Street Address */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Street Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('street')}
              placeholder="House No., Building Name, Street"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all ${
                errors.street ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.street && (
              <p className="text-red-500 text-xs mt-1">{errors.street.message}</p>
            )}
          </div>

          {/* Landmark */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Landmark (Optional)
            </label>
            <input
              type="text"
              {...register('landmark')}
              placeholder="Near famous place"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            />
            {errors.landmark && (
              <p className="text-red-500 text-xs mt-1">{errors.landmark.message}</p>
            )}
          </div>

          {/* City and State */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register('city')}
                placeholder="City"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all ${
                  errors.city ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.city && (
                <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                State <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register('state')}
                placeholder="State"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all ${
                  errors.state ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.state && (
                <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>
              )}
            </div>
          </div>

          {/* Pincode and Mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Pincode <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register('pincode')}
                placeholder="6-digit pincode"
                maxLength="6"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all ${
                  errors.pincode ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.pincode && (
                <p className="text-red-500 text-xs mt-1">{errors.pincode.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                {...register('mobileNumber')}
                placeholder="10-digit mobile number"
                maxLength="10"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all ${
                  errors.mobileNumber ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.mobileNumber && (
                <p className="text-red-500 text-xs mt-1">{errors.mobileNumber.message}</p>
              )}
            </div>
          </div>

          {/* Default Address Checkbox */}
          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              {...register('isDefault')}
              id="isDefault"
              className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
            />
            <label htmlFor="isDefault" className="text-sm text-gray-700">
              Set as default address
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">

            {/* cancel button  */}
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="cursor-pointer flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>

            {/* Submit Button  */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer flex-1 px-6 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin">⏳</span>
                  Updating...
                </>
              ) : (
                <>
                  <FaSave size={16} />
                  Update Address
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateAddress;