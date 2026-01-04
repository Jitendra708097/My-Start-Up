import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { deleteAccount, logout } from '../redux/slices/authSlice';
import AddressManager from '../components/Address/AddressManager'; 
import { 
  FaUser, 
  FaMapMarkerAlt, 
  FaShoppingBag, 
  FaSignOutAlt, 
  FaTrash, 
  FaCamera,
  FaArrowLeft 
} from 'react-icons/fa';
import logger from '../utils/logger';


const Profile = () => {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // State to manage the active sidebar tab
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'address'

  // --- Actions ---
  const handleLogout =  () => {
    if (!confirm('Are you sure you want to logout?')) return;
    dispatch(logout());
    navigate('/login');
  };

  // handle to delete existong user account.
  const handleDelete =  () => {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) return;
    try {
      const result = dispatch(deleteAccount());
      if (deleteAccount.fulfilled.match(result)) {
        alert('Account deleted successfully');
        navigate('/');
      } else {
        alert(result.payload?.message || 'Failed to delete account');
      }
    } catch (err) {
      alert(err.message || 'Error deleting account');
    }
  };

  logger.info("user information",user);

  // --- Sub-Components for Content Area ---
  
  const PersonalInfo = () => (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <FaUser className="text-orange-600" /> Personal Information
      </h2>
      
      <div className="grid gap-6">
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
            Full Name
          </label>
          <div className="p-3 bg-gray-50 rounded-lg text-gray-800 font-medium border border-gray-200">
            {user?.name || 'User Name'}
          </div>
        </div>
        
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
            Email Address
          </label>
          <div className="p-3 bg-gray-50 rounded-lg text-gray-800 font-medium border border-gray-200">
            {user?.email || 'user@example.com'}
          </div>
        </div>

        <div className="pt-4">
           <button className="text-sm text-orange-600 font-semibold hover:underline cursor-pointer">
             Change Password?
           </button>
        </div>
      </div>
    </div>
  );

  // --- Render Content Switcher ---
  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return <PersonalInfo />;
      case 'address':
        // Using the component from the previous step
        return <AddressManager />;
      default:
        return <PersonalInfo />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Mobile Back Button */}
        <button
          onClick={() => navigate('/')}
          className="md:hidden flex items-center gap-2 text-gray-600 hover:text-orange-600 mb-4 transition"
        >
          <FaArrowLeft /> Back to Home
        </button>

        <div className="flex flex-col md:flex-row gap-6">
          
          {/* ================= SIDEBAR ================= */}
          <aside className="w-full md:w-80 shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-4">
              
              {/* User Profile Header (In Sidebar) */}
              <div className="p-6 bg-linear-to-b from-orange-50 to-white text-center border-b border-gray-100">
                <div className="relative w-24 h-24 mx-auto mb-3">

                 {user?.photo ? (
                    <div className="w-full h-full rounded-full overflow-hidden shadow-md">
                     <img 
                      src={user.photo} 
                      alt={user?.name || 'User'} 
                      className="w-full h-full object-cover"
                     />
                    </div>
                   ) : (
                    <div className="w-full h-full rounded-full bg-orange-600 text-white flex items-center justify-center text-3xl font-bold shadow-md">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  <button className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-sm border border-gray-200 text-gray-600 hover:text-orange-600 cursor-pointer">
                    <FaCamera size={12} />
                  </button>
                </div>
                <h3 className="font-bold text-gray-800 text-lg">{user?.name || 'User'}</h3>
                <p className="text-gray-500 text-sm">{user?.email}</p>
              </div>

              {/* Navigation Menu */}
              <nav className="p-4 space-y-1">
                <SidebarItem 
                  icon={<FaUser />} 
                  label="Profile Information" 
                  isActive={activeTab === 'profile'} 
                  onClick={() => setActiveTab('profile')} 
                />
                
                <SidebarItem 
                  icon={<FaMapMarkerAlt />} 
                  label="Saved Addresses" 
                  isActive={activeTab === 'address'} 
                  onClick={() => setActiveTab('address')} 
                />
                
                <SidebarItem 
                  icon={<FaShoppingBag />} 
                  label="My Orders" 
                  onClick={() => navigate('/my-orders')} // Navigates away
                />
              </nav>

              {/* Danger Zone */}
              <div className="p-4 border-t border-gray-100 space-y-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors cursor-pointer"
                >
                  <FaSignOutAlt /> Logout
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                >
                  <FaTrash /> Delete Account
                </button>
              </div>

            </div>
          </aside>

          {/* ================= MAIN CONTENT ================= */}
          <main className="flex-1 min-h-[500px]">
            {renderContent()}
          </main>
          
        </div>
      </div>
    </div>
  );
};

// Helper Component for Sidebar Items
const SidebarItem = ({ icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all cursor-pointer ${
      isActive 
        ? 'bg-orange-600 text-white shadow-md shadow-orange-200' 
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`}
  >
    <span className={isActive ? 'text-white' : 'text-gray-400'}>{icon}</span>
    {label}
  </button>
);

export default Profile;