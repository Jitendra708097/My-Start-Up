import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { FaMapMarkerAlt, FaSpinner, FaSave, FaUser, FaPhone } from 'react-icons/fa';
import { addUserAddress } from '../redux/slices/addressSlice';
import toast from 'react-hot-toast';

// --- ZOD SCHEMA ---
const addressSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  mobileNumber: z.string()
    .min(10, "Mobile number must be 10 digits")
    .max(10, "Mobile number must be 10 digits")
    .regex(/^[6-9]\d{9}$/, "Please enter a valid Indian mobile number"),
  houseNumber: z.string().min(1, "House/Flat Number is required"),
  street: z.string().min(3, "Street name is required"),
  area: z.string().min(2, "Area/Locality is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string()
    .min(6, "Pincode must be 6 digits")
    .max(6, "Pincode must be 6 digits")
    .regex(/^\d{6}$/, "Please enter a valid 6-digit pincode"),
  landmark: z.string().optional(),
  label: z.enum(["Home", "Work", "Other"])
});

const AddressForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const { 
    register, 
    handleSubmit, 
    setValue, 
    watch,
    reset,
    formState: { errors } 
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: 'Home'
    }
  });

  const currentLabel = watch('label');

  const asterik = <span className='text-red-500'>*</span>

  // --- SUBMIT ---
  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await dispatch(addUserAddress(data)).unwrap();
      toast.success("Address Saved Successfully!");
      navigate('/checkout');
      reset();
    } catch (error) {
      toast.error("Failed to save address");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-20">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
        
        {/* FORM SECTION */}
        <div className="p-6 md:p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <FaMapMarkerAlt className="text-orange-600" /> Save Delivery Address
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            {/* Name and Mobile Number */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  <FaUser className="inline mr-1 text-gray-500" />
                  Full Name {asterik}
                </label>
                <input
                  {...register("name")}
                  type="text"
                  placeholder="Enter your full name"
                  className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${errors.name ? 'border-red-500' : 'border-gray-300 focus:ring-orange-200'}`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  <FaPhone className="inline mr-1 text-gray-500" />
                  Mobile Number {asterik}
                </label>
                <input
                  {...register("mobileNumber")}
                  type="tel"
                  placeholder="10-digit mobile number"
                  className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${errors.mobileNumber ? 'border-red-500' : 'border-gray-300 focus:ring-orange-200'}`}
                />
                {errors.mobileNumber && <p className="text-red-500 text-xs mt-1">{errors.mobileNumber.message}</p>}
              </div>
            </div>

            {/* House Number and Street */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">House/Flat No {asterik}</label>
                <input
                  {...register("houseNumber")}
                  type="text"
                  placeholder="e.g. A-402, Tower B"
                  className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${errors.houseNumber ? 'border-red-500' : 'border-gray-300 focus:ring-orange-200'}`}
                />
                {errors.houseNumber && <p className="text-red-500 text-xs mt-1">{errors.houseNumber.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Street/Road {asterik}</label>
                <input
                  {...register("street")}
                  type="text"
                  placeholder="e.g. MG Road, Sector 15"
                  className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${errors.street ? 'border-red-500' : 'border-gray-300 focus:ring-orange-200'}`}
                />
                {errors.street && <p className="text-red-500 text-xs mt-1">{errors.street.message}</p>}
              </div>
            </div>

            {/* Area and City */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Area/Locality {asterik}</label>
                <input
                  {...register("area")}
                  type="text"
                  placeholder="e.g. Koramangala, Connaught Place"
                  className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${errors.area ? 'border-red-500' : 'border-gray-300 focus:ring-orange-200'}`}
                />
                {errors.area && <p className="text-red-500 text-xs mt-1">{errors.area.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">City {asterik}</label>
                <input
                  {...register("city")}
                  type="text"
                  placeholder="e.g. Bangalore, Delhi"
                  className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${errors.city ? 'border-red-500' : 'border-gray-300 focus:ring-orange-200'}`}
                />
                {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
              </div>
            </div>

            {/* State and Pincode */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">State {asterik}</label>
                <input
                  {...register("state")}
                  type="text"
                  placeholder="e.g. Karnataka, Delhi"
                  className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${errors.state ? 'border-red-500' : 'border-gray-300 focus:ring-orange-200'}`}
                />
                {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Pincode {asterik}</label>
                <input
                  {...register("pincode")}
                  type="text"
                  placeholder="6-digit pincode"
                  className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${errors.pincode ? 'border-red-500' : 'border-gray-300 focus:ring-orange-200'}`}
                />
                {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode.message}</p>}
              </div>
            </div>

            {/* Landmark (Optional) */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Landmark (Optional)
                <span className="text-gray-400 text-xs ml-2">e.g. Near Metro Station, Opposite Mall</span>
              </label>
              <input
                {...register("landmark")}
                type="text"
                placeholder="Enter a nearby landmark for easier delivery"
                className="w-full p-3 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Address Label */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Save Address As</label>
              <div className="flex gap-3 flex-wrap">
                {['Home', 'Work', 'Other'].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setValue("label", lbl)}
                    className={`cursor-pointer px-4 py-2 rounded-full text-sm font-bold border transition-colors ${currentLabel === lbl ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer w-full bg-orange-600 text-white font-bold py-4 rounded-xl hover:bg-orange-700 transition-colors flex justify-center items-center gap-2 mt-6 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <FaSave /> Save Delivery Address
                </>
              )}
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
              Your information is secure and will only be used for delivery purposes.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddressForm;