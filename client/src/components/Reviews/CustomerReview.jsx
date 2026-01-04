import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Star, X, Send, Camera, Loader2, UploadCloud } from 'lucide-react';
import axiosClient from '../../api/axios';
import { useSelector } from 'react-redux';

const CustomerReview = ({shopId, orderId, productId, userId}) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const {user} = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

  // Dynamic Rating Labels
  const ratingLabels = {
    1: "Terrible",
    2: "Poor",
    3: "Average",
    4: "Good",
    5: "Excellent!"
  };

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { 
        alert('Image size should be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => setImagePreview(null);

  const onSubmit = async (data) => {
    if (rating === 0) return;

    setIsSubmitting(true);
    try {
      // Create payload matching your API needs
      const name = user.name;
      const payload = { ...data, rating,orderId , userId, shopId, productId, image: imagePreview, name };
      await axiosClient.post('/reviews/add', payload);
      
      setSubmitted(true);
      reset();
      setRating(0);
      setImagePreview(null);
      
      setTimeout(() => setSubmitted(false), 5000);
    } catch (error) {
      console.error("Submission failed", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center bg-white rounded-2xl shadow-sm border border-green-100 animate-in fade-in zoom-in duration-300">
        <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <Send size={32} />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Review Submitted!</h3>
        <p className="text-gray-500">Thank you for sharing your experience. Your review helps others make better choices.</p>
        <button 
          onClick={() => setSubmitted(false)}
          className="cursor-pointer mt-6 px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
        >
          Write Another
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        
        {/* Header */}
        <div className="bg-gray-50 px-8 py-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Write a Review</h2>
          <p className="text-sm text-gray-500 mt-1">
            How was your experience with this product?
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-8">
          
          {/* 1. Rating Section */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">
              Overall Rating
            </label>
            <div className="flex items-center gap-4">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 transition-transform hover:scale-110 focus:outline-none"
                  >
                    <Star
                      size={32}
                      className={`${
                        star <= (hoverRating || rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-gray-100 text-gray-200'
                      } transition-colors duration-200`}
                    />
                  </button>
                ))}
              </div>
              <span className={`text-sm font-medium px-3 py-1 rounded-full transition-all duration-300 ${
                (hoverRating || rating) > 0 ? 'bg-amber-50 text-amber-700 opacity-100' : 'opacity-0'
              }`}>
                {ratingLabels[hoverRating || rating]}
              </span>
            </div>
            {rating === 0 && isSubmitting && (
              <p className="text-red-500 text-xs mt-1">Please select a rating</p>
            )}
          </div>

          {/* 2. Comment Section */}
          <div className="space-y-3">
            <label htmlFor="comment" className="block text-sm font-semibold text-gray-700">
              Your Review
            </label>
            <div className="relative">
              <textarea
                id="comment"
                rows="5"
                {...register('comment', { 
                  required: 'Please tell us what you liked or disliked',
                  minLength: { value: 10, message: 'Review must be at least 10 characters long' }
                })}
                className={`w-full p-4 text-gray-900 bg-gray-50 border rounded-xl outline-none transition-all resize-none focus:bg-white focus:ring-2 ${
                  errors.comment 
                    ? 'border-red-300 focus:ring-red-100' 
                    : 'border-gray-200 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
                placeholder="What did you like or dislike? How was the quality?"
              />
              <div className="absolute bottom-3 right-3 text-xs text-gray-400 pointer-events-none">
                min 10 chars
              </div>
            </div>
            {errors.comment && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <X size={12} /> {errors.comment.message}
              </p>
            )}
          </div>

          {/* 3. Photo Upload */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">
              Add a Photo <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            
            {imagePreview ? (
              <div className="relative inline-block mt-2 group">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-32 h-32 object-cover rounded-xl border border-gray-200 shadow-sm"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 bg-white text-gray-500 border border-gray-200 rounded-full p-1.5 shadow-sm hover:text-red-500 hover:border-red-100 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 hover:border-indigo-300 transition-all group">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <div className="p-3 bg-gray-100 rounded-full text-gray-400 mb-2 group-hover:text-indigo-500 group-hover:bg-indigo-50 transition-colors">
                    <UploadCloud size={24} />
                  </div>
                  <p className="text-sm text-gray-500">
                    <span className="font-semibold text-indigo-600">Click to upload</span> or drag and drop
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer w-full py-4 px-6 bg-gray-900 hover:bg-black text-white text-base font-semibold rounded-xl shadow-sm transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Publishing...
              </>
            ) : (
              'Submit Review'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CustomerReview;