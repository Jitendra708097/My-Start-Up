import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { School, LogIn, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { loginByStaff } from '../redux/slices/authSlice'; 
import axiosClient from '../api/axios';

// Schemas for different forms
const loginSchema = z.object({
  email: z.string()
    .min(1, 'Enter your email')
    .email('Invalid email format'),
  password: z.string()
    .min(1, 'Enter your password')
    .min(6, 'Password must be at least 6 characters, lowercase, uppercase, number and special characters'),
});

const forgotPasswordSchema = z.object({
  email: z.string()
    .min(1, 'Enter your email')
    .email('Invalid email format'),
});

const StaffLoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [viewState, setViewState] = useState('login');
  const [apiMessage, setApiMessage] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dispatch = useDispatch();
  const { isAuthenticate, user, loading, error } = useSelector(state => state.auth);
  const navigate = useNavigate();

  console.log("user: ",user);

  useEffect(() => {
    if (isAuthenticate && user.role === 'shopkeeper') {
      navigate('/shop/dashboard');
    } else if (isAuthenticate && user.role === 'admin') {
      navigate('/admin/dashboard');
    } else if (isAuthenticate && user.role === 'driver') {
      navigate('/driver/dashboard');
    } else  {
      navigate('/staff-login');
    } 
  }, [isAuthenticate, user, navigate]);


  // Form hooks for different sections
  const loginForm = useForm({ resolver: zodResolver(loginSchema) });
  const forgotPasswordForm = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  // Clear API messages when changing views
  useEffect(() => {
    setApiMessage({ type: '', message: '' });
  }, [viewState]);


  // Handlers for form submissions 
  const onLoginSubmit = async (data) => {
    console.log("Login data submitted: ", data);
    dispatch(loginByStaff(data));
  }

  const onForgotPasswordSubmit = async (data) => {
    setIsSubmitting(true);
    setApiMessage({ type: '', message: '' });
    
    try {
      const response = await axiosClient.post('/auth/forgot-password', data);
      console.log("Response: ", response.data);
      setViewState('linkSent');
      forgotPasswordForm.reset();
      setApiMessage({ 
        type: 'success', 
        message: response.data?.message || 'Password reset link sent successfully!' 
      });
    } catch (error) {
      console.error("Forgot password error:", error);
      setApiMessage({ 
        type: 'error', 
        message: error.response?.data?.message || 'Failed to send reset link. Please try again.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div
      className="flex items-center justify-center min-h-screen bg-gray-100"
    >
      <div className="flex w-full max-w-4xl h-screen md:h-auto md:max-h-[700px] bg-white/90 rounded-lg shadow-2xl backdrop-blur-lg overflow-hidden border border-gray-200/50">

        {/* Form Panel */}
        <div className="w-full md:w-1/2 p-6 sm:p-10 flex flex-col justify-center relative">
          <div className="text-center mb-8">
            <Link to="/" className="inline-block md:hidden">
              <div
                className="p-3 bg-primary-100 rounded-full"
              >
                <School size={48} className="text-primary-600" />
              </div>
            </Link>
            <h2 className="mt-6 text-3xl font-extrabold bg-clip-text text-transparent bg-linear-to-r bg-pink-400">
              Welcome to aPniDukaan
            </h2>
          </div>

          {/* API Message Display */}
            {apiMessage.message && (
              <div
                className={`p-3 rounded-lg mb-4 text-center ${
                  apiMessage.type === 'error' 
                    ? 'bg-red-100 text-red-700 border border-red-300' 
                    : 'bg-green-100 text-green-700 border border-green-300'
                }`}
              >
                {apiMessage.message}
              </div>
            )}

            {viewState === 'login' && (
              <form
                key="loginForm"
                onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                className="space-y-6"
              >
                {/* Email Input */}
                <div className="space-y-1">
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      {...loginForm.register('email')}
                      className={`block w-full pl-10 pr-4 py-3 border rounded-lg outline-none transition-all duration-300
                        ${loginForm.formState.errors.email ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white/50'}
                        focus:ring-2 focus:ring-primary-500/30
                        text-gray-900`}
                      placeholder="Enter your email"
                    />
                  </div>
                  {loginForm.formState.errors.email && (
                    <p
                      className="text-xs text-red-500 ml-1"
                    >
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password Input */}
                <div className="space-y-1">
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      {...loginForm.register('password')}
                      className={`block w-full pl-10 pr-12 py-3 border rounded-lg outline-none transition-all duration-300
                        ${loginForm.formState.errors.password ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white/50'}
                        focus:ring-2 focus:ring-primary-500/30
                        text-gray-900`}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {loginForm.formState.errors.password && (
                    <p
                      className="text-xs text-red-500 ml-1"
                    >
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                {/* forget password link */}
                <div className="text-right text-sm">
                  <button
                    type="button"
                    onClick={() => setViewState('forgotPassword')}
                    className="cursor-pointer text-primary-600 hover:text-primary-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500/50 rounded-md p-1"
                  >
                    Forgot Password?
                  </button>
                </div>
                {/* Sign in Button */}
                <div>
                  <button
                    type="submit"
                    className={`cursor-pointer w-full flex justify-center items-center py-3 px-4 rounded-lg bg-blue-500 text-gray-100 font-medium transition-all duration-300 shadow-lg hover:shadow-primary-500/25 ${
                      loading ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                    disabled={loading}
                  >
                    <span className="flex items-center gap-2">
                      {loading ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Signing In...
                        </>
                      ) : (
                        <>
                          <LogIn className="h-5 w-5" />
                          Sign in
                        </>
                      )}
                    </span>
                  </button>
                  {error?.error && (
                    <p
                      className="text-xs text-red-500 mt-3 text-center"
                    >
                      {error?.error}
                    </p>
                  )}
                </div>
              </form>
            )}

            {viewState === 'forgotPassword' && (
              <div
                key="forgotPasswordForm"
                className="space-y-6"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">Reset Your Password</h3>
                <p className="text-gray-600 text-center mb-6">
                  Enter your email address and we'll send you a link to reset your password.
                </p>
                <form onSubmit={forgotPasswordForm.handleSubmit(onForgotPasswordSubmit)} className="space-y-6">
                  <div className="space-y-1">
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="email"
                        {...forgotPasswordForm.register('email')}
                        className={`block w-full pl-10 pr-4 py-3 border rounded-lg outline-none transition-all duration-300
                          ${forgotPasswordForm.formState.errors.email ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white/50'}
                          focus:ring-2 focus:ring-primary-500/30
                          text-gray-900`}
                        placeholder="Enter your email"
                      />
                    </div>
                    {forgotPasswordForm.formState.errors.email && (
                      <p
                        className="text-xs text-red-500 ml-1"
                      >
                        {forgotPasswordForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>

                    {/* Send Reset Link Button */}
                    <button
                      type="submit"
                      className={`cursor-pointer w-full flex justify-center items-center py-3 px-4 rounded-lg text-gray-100 font-medium transition-all duration-300 shadow-lg bg-blue-600
                                 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                      disabled={isSubmitting}
                    >
                      <span className="flex items-center gap-2">
                        {isSubmitting ? (
                          <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Sending Link...
                          </>
                        ) : (
                          <>
                            <Mail className="h-5 w-5" />
                            Send Reset Link
                          </>
                        )}
                      </span>
                    </button>
                  </div>
                  <div className="text-center text-sm">

                    {/* Back to login button  */}
                    <button
                      type="button"
                      onClick={() => setViewState('login')}
                      className="cursor-pointer hover:text-blue-500 transition-colors duration-200 rounded-md p-1"
                    >
                      Back to Login
                    </button>
                  </div>
                </form>
              </div>
            )}

            {viewState === 'linkSent' && (
              <div
                key="linkSentMessage"
                className="space-y-6 text-center p-4 rounded-lg bg-blue-50 border border-blue-200 text-blue-800"
              >
                <div className="flex justify-center mb-4">
                  <Mail size={64} className="text-blue-500" />
                </div>
                <h3 className="text-2xl font-bold">Password Reset Link Sent!</h3>
                <p className="px-4">
                  We've sent a password reset link to your email address. Please check your inbox (and spam folder) to continue.
                </p>
                <button
                  onClick={() => setViewState('login')}
                  className="cursor-pointer mt-6 w-full flex justify-center items-center py-3 px-4 rounded-lg text-gray-100 font-medium transition-all duration-300 shadow-lg hover:shadow-primary-500/25"
                >
                  <LogIn className="h-5 w-5 mr-2" /> Back to Login
                </button>
              </div>
            )}
        </div>
      </div>

      
    </div>
  );
};

export default StaffLoginPage;