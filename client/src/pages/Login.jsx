
import { FaGoogle } from 'react-icons/fa';

const Login = () => {
  const handleGoogleLogin = () => {
    // Redirects browser to Backend Passport Route
    window.location.href = "http://localhost:5000/api/auth/google";
    // dispatch(loginByGoogle());
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
        <div className="p-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Welcome!</h2>
              <p className="text-gray-500 mb-6">Order from your neighborhood.</p>
              <button 
                onClick={handleGoogleLogin}
                className="cursor-pointer w-full flex items-center justify-center gap-3 border py-3 rounded-xl font-bold hover:bg-gray-50 transition"
              >
                <FaGoogle className="text-red-500" /> Continue with Google
              </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;