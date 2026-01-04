import React, { useState } from 'react';
import { 
  Star, 
  ThumbsUp, 
  CheckCircle, 
  MoreHorizontal, 
  Filter, 
  ChevronDown 
} from 'lucide-react';
import { useEffect } from 'react';
import axiosClient from '../../api/axios';
import logger from '../../utils/logger';

const ReviewsList = () => {
  // Sample reviews data
  const [reviews, setReviews] = useState([]);

  useEffect(()=>{

    const fetchCustomersReview = async() => {
      try {
        const reviews = await axiosClient.get(`/reviews/shop/69400e26ac0e033437607599`);
        logger.success("customers reviews: ",reviews.data.reviews);
        setReviews(reviews.data.reviews);
      } catch (error) {
        logger.error("Reviews Error: ",error.message);
      }
    }

    fetchCustomersReview();

  },[])

  const stats = {
    totalRatings: 89560,
    totalReviews: 3902,
    averageRating: 4.2,
    ratingBreakdown: {
      5: 54086,
      4: 19571,
      3: 6456,
      2: 2935,
      1: 6512
    }
  };

  const [activeFilter, setActiveFilter] = useState('All');

  // Helper: Get Initials for Avatar
  const getInitials = (name) => {
    return name
      ?.split(' ')
      ?.map((n) => n[0])
      ?.join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 bg-gray-50 min-h-screen">
      
      {/* --- Modern Header Section --- */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Customer Reviews</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          {/* Summary Big Number */}
          <div className="md:col-span-4 flex flex-col items-center justify-center text-center md:border-r md:border-gray-100">
            <div className="text-7xl font-extrabold text-slate-900 tracking-tight">
              {stats.averageRating}
            </div>
            
            <div className="flex items-center gap-1 my-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={28}
                  className={`${
                    star <= Math.round(stats.averageRating)
                      ? 'text-amber-400 fill-amber-400' 
                      : 'text-gray-200 fill-gray-100'
                  }`}
                />
              ))}
            </div>
            
            <p className="text-gray-500 font-medium">
              Based on {stats.totalReviews.toLocaleString()} reviews
            </p>
          </div>

          {/* Progress Bars */}
          <div className="md:col-span-8 space-y-4 w-full">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = stats.ratingBreakdown[rating] || 0;
              const percentage = stats.totalRatings > 0 
                ? (count / stats.totalRatings) * 100 
                : 0;

              return (
                <div key={rating} className="flex items-center text-sm group cursor-pointer hover:bg-gray-50 rounded-lg px-2 -mx-2 py-1 transition-colors">
                  <div className="w-12 text-gray-700 font-semibold flex items-center gap-1.5">
                    {rating} <Star size={14} className="text-gray-400 fill-gray-400" />
                  </div>
                  
                  <div className="flex-1 h-2.5 mx-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500 ease-out group-hover:bg-amber-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  
                  <div className="w-10 text-right text-gray-600 font-medium tabular-nums">
                    {Math.round(percentage)}%
                  </div>
                  <div className="w-16 text-right text-gray-400 text-xs tabular-nums hidden sm:block">
                    {count.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* --- Filter & Toolbar --- */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex items-center gap-2 overflow-x-auto w-full pb-2 sm:pb-0 scrollbar-hide">
          {['All', 'Latest', 'Highest Rating', 'Lowest Rating', 'With Photos'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeFilter === filter
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
        
        <button className="flex items-center gap-2 text-gray-600 bg-white px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50 transition-colors">
          <Filter size={16} /> Filter
          <ChevronDown size={16} />
        </button>
      </div>

      {/* --- Reviews List --- */}
      <div className="grid grid-cols-1 gap-6">
        {reviews?.map((review) => (
          <div 
            key={review._id} 
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all hover:shadow-md"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-lg border border-indigo-100">
                  {getInitials(review.name) || 'U'}
                </div>
                
                <div>
                  <h3 className="font-bold text-gray-900">{review.name || 'Unknow'}</h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                    <span>{review.updatedAt}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">
                      <CheckCircle size={12} /> Verified Buyer
                    </span>
                  </div>
                </div>
              </div>
              
              <button className="text-gray-400 hover:text-gray-600">
                <MoreHorizontal size={20} />
              </button>
            </div>

            {/* Stars */}
            <div className="flex items-center gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={16}
                  className={`${
                    star <= review.rating 
                      ? 'text-amber-400 fill-amber-400' 
                      : 'text-gray-200 fill-gray-100'
                  }`}
                />
              ))}
              <span className="ml-2 text-sm font-semibold text-gray-900">
                {review.rating === 5 ? 'Excellent' : 
                 review.rating === 4 ? 'Great' : 
                 review.rating === 3 ? 'Average' : 'Poor'}
              </span>
            </div>
            
            <p className="text-gray-600 leading-relaxed mb-6">
              {review.comment}
            </p>
            
            {/* Review Footer */}
            <div className="flex items-center gap-6 pt-4 border-t border-gray-50">
              <button className="cursor-pointer flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors group">
                <ThumbsUp size={16} className="group-hover:stroke-indigo-600" />
                Helpful
              </button>
              <button className="cursor-pointer text-sm text-gray-500 hover:text-gray-900 transition-colors">
                Comment
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Show More Button */}
      <div className="mt-10 text-center">
        <button className="cursor-pointer px-8 py-3.5 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
          Load More Reviews
        </button>
      </div>
    </div>
  );
};

export default ReviewsList;