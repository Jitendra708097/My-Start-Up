import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FaStore, FaBoxOpen, FaClipboardList, FaChartLine } from 'react-icons/fa';
import api from '../api/axios';
import toast from 'react-hot-toast';
import OrderManager from '../components/Shop/OrderManager'; // Sub-component
import MenuManager from '../components/Shop/MenuManager';   // Sub-component
import AnalyticsPanel from '../components/Shop/AnalyticalPanel'; // Sub-component

const ShopDashboard = () => {
  const { user } = useSelector(state => state.auth);
  const [activeTab, setActiveTab] = useState('orders');
  const [isShopOpen, setIsShopOpen] = useState(false); // Default closed
  const [shopDetails, setShopDetails] = useState(null);

  const shopId = '692938a405d76660ef5add08'; // Example shop ID

  // Fetch Shop Details (for Open/Close status)
  useEffect(() => {
    const fetchShopDetails = async () => {
      try {
        const { data } = await api.get('/shops/me'); // Adjust endpoint as needed
        setShopDetails(data.shop);
        setIsShopOpen(data.shop.isOpen);
      } catch (error) {
        console.error("Failed to fetch shop status", error);
      }
    };
    if (user) fetchShopDetails();
  }, [user]);

  // Toggle Shop Open/Close
  const toggleShopStatus = async () => {
    try {
      const newStatus = !isShopOpen;
      // Optimistic update
      setIsShopOpen(newStatus);
      
      await api.patch('/shops/status', { isOpen: newStatus });
      toast.success(newStatus ? "Shop is now OPEN 🟢" : "Shop is now CLOSED 🔴");
    } catch (error) {
      setIsShopOpen(!isShopOpen); // Revert on error
      toast.error("Failed to update status");
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "orders":
        return <OrderManager />;
      case "menu":
        return <MenuManager />;
      case "analytics":
        return <AnalyticsPanel shopId={shopId} />;
      default:
        return <OrderManager />;
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Top Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
             <div className="bg-green-100 p-2 rounded-lg text-green-700">
               <FaStore size={24} />
             </div>
             <div>
               <h1 className="text-xl font-bold text-gray-800">{shopDetails?.name || "My Shop"}</h1>
               <p className="text-xs text-gray-500">Dashboard</p>
             </div>
          </div>

          {/* Shop Open/Close Toggle */}
          <div className="flex items-center gap-3">
            <span className={`text-sm font-bold ${isShopOpen ? 'text-green-600' : 'text-red-500'}`}>
              {isShopOpen ? 'OPEN FOR ORDERS' : 'CURRENTLY CLOSED'}
            </span>
            <button 
              onClick={toggleShopStatus}
              className={`cursor-pointer relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none ${
                isShopOpen ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                isShopOpen ? 'translate-x-7' : 'translate-x-1'
              }`} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 flex gap-8 mt-2 overflow-scroll">
          <TabButton 
            active={activeTab === 'orders'} 
            onClick={() => setActiveTab('orders')} 
            icon={<FaBoxOpen />} 
            label="Live Orders" 
          />
          <TabButton 
            active={activeTab === 'menu'} 
            onClick={() => setActiveTab('menu')} 
            icon={<FaClipboardList />} 
            label="Menu Management" 
          />
          <TabButton 
            active={activeTab === 'analytics'} 
            onClick={() => setActiveTab('analytics')} 
            icon={<FaChartLine />} 
            label="Analytics" 
          />
        </div>
      </div>

      {/* Here I rendered different components in render component */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </div>
    </div>
  );
};

// Helper Component for Tabs
const TabButton = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`cursor-pointer flex items-center gap-2 pb-3 px-1 border-b-2 transition-all ${
      active 
      ? 'border-green-600 text-green-700 font-bold' 
      : 'border-transparent text-gray-500 hover:text-gray-700'
    }`}
  >
    {icon} {label}
  </button>
);

export default ShopDashboard;