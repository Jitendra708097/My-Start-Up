import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { FaRupeeSign, FaShoppingBag, FaClock } from 'react-icons/fa';

const AnalyticsPanel = ({shopId}) => {
  const [filter, setFilter] = useState('today'); // 'today', 'week', 'month'
  const [stats, setStats] = useState({
      totalRevenue: 0,
      totalOrders: 0,
      avgOrderValue: 0
  });
  const [loading, setLoading] = useState(false);
 

  // Since we removed charts, we calculate these stats on the client 
  // or fetch a summary from backend. Here is a backend fetch simulation.
  useEffect(() => {
    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            // Ideally backend has endpoint: /orders/analytics?period=today
            // For now, we simulate fetching all orders and filtering locally or assuming endpoint exists
            const { data } = await api.get(`/orders/analytics/summary/${shopId}`);
            
            // If backend returns raw list, calculate here. 
            // If backend returns calculated stats, use them.
            // Assuming backend returns { revenue, count, avg }
            setStats({
                totalRevenue: data.totalRevenue || 0,
                totalOrders: data.totalOrders || 0,
                avgOrderValue: data.avgOrderValue || 0
            });

        } catch (error) {
            console.error("Analytics fetch error", error);
        } finally {
            setLoading(false);
        }
    };

    fetchAnalytics();
  }, [filter]);

  return (
    <div className="space-y-6">
        
        {/* Filter Controls */}
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
            <h2 className="font-bold text-gray-700">Performance Summary</h2>
            <div className="flex bg-gray-100 rounded-lg p-1 overflow-scroll">
                {['today', 'week', 'month'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`cursor-pointer px-4 py-1 rounded-md text-sm font-medium transition-all capitalize ${
                            filter === f ? 'bg-white shadow text-green-600' : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {f}
                    </button>
                ))}
            </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard 
                title="Total Revenue" 
                value={`₹${stats.totalRevenue}`} 
                icon={<FaRupeeSign />} 
                color="green" 
                loading={loading}
            />
            <StatCard 
                title="Total Orders" 
                value={stats.totalOrders} 
                icon={<FaShoppingBag />} 
                color="blue" 
                loading={loading}
            />
            <StatCard 
                title="Avg. Order Value" 
                value={`₹${Math.round(stats.avgOrderValue)}`} 
                icon={<FaClock />} 
                color="purple" 
                loading={loading}
            />
        </div>

        {/* Additional List: Recent Completed Orders (Optional) */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-bold text-gray-700 mb-4">Detailed Breakdown</h3>
            <p className="text-gray-500 text-sm">Select a filter above to view performance metrics for that period.</p>
        </div>
    </div>
  );
};

// Helper Card
const StatCard = ({ title, value, icon, color, loading }) => {
    const colors = {
        green: "bg-green-100 text-green-600",
        blue: "bg-blue-100 text-blue-600",
        purple: "bg-purple-100 text-purple-600",
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl ${colors[color]}`}>
                {icon}
            </div>
            <div>
                <p className="text-gray-500 text-sm font-medium">{title}</p>
                {loading ? (
                    <div className="h-6 w-20 bg-gray-200 animate-pulse rounded mt-1"></div>
                ) : (
                    <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
                )}
            </div>
        </div>
    );
};

export default AnalyticsPanel;