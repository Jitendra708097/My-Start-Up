import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router';
import { useDispatch } from 'react-redux';
import { setAuthUser } from '../redux/slices/authSlice';
import axiosClient from '../api/axios';

const AuthSuccess = () => {
  const [params] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get('token');
    if (token) {
      // Store token in localStorage for axios to use
      localStorage.setItem('token', token);
      
      // Fetch User Profile with this token
      axiosClient.get('/user/me', { 
        headers: { Authorization: `Bearer ${token}` } 
      })
        .then(({ data }) => {
          // Dispatch to Redux to mark as authenticated
          dispatch(setAuthUser({ user: data.data, token }));
          navigate('/');
        })
        .catch((error) => {
          console.error('Failed to fetch user profile:', error);
          navigate('/login');
        });
    } else {
      console.warn('No token found in redirect');
      navigate('/login');
    }
  }, []); // Empty deps - run only once when component mounts

  return (
    <div className="h-screen flex items-center justify-center font-bold">
      <div className="text-center">
        <div className="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-600">Authenticating with Google...</p>
      </div>
    </div>
  );
};

export default AuthSuccess;