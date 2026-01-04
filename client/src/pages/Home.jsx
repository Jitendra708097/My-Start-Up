import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FaMapMarkerAlt, FaStar } from 'react-icons/fa';
import toast from 'react-hot-toast';
import axiosClient from '../api/axios';
import logger from '../utils/logger';
import { getCurrentLocation, clearLocationCache } from '../utils/geoLocation';
import Footer from '../components/Footer/Footer';

const Home = () => {
  const [shops, setShops] = useState([]);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [geoError, setGeoError] = useState(null);

  useEffect(() => {
    requestUserLocation();
  }, []);

  const requestUserLocation = async () => {
    try {
      // Use cached location if available (5 min cache)
      const location = await getCurrentLocation(10000);
      setLocation({ lat: location.lat, lng: location.lng });
      await fetchShops(location.lat, location.lng);
    } catch (error) {
      logger.warn('Location access failed', error.message);
      setGeoError('Unable to access location. Please check permissions or refresh the page.');
      setLoading(false);
    }
  };

  const fetchShops = async (lat, lng) => {
    try {
      const { data } = await axiosClient.get(`/shops?lat=${lat}&lng=${lng}`);
      setShops(data.data || []);
    } catch (error) {
      logger.error('Failed to fetch shops', error.message);
      toast.error('Failed to load nearby shops');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    clearLocationCache();
    setLoading(true);
    setGeoError(null);
    requestUserLocation();
  };

  return (
    <div className="pb-20">
      {/* Location Bar */}
      <div className="bg-white p-4 shadow-sm mb-6">
        <div className="max-w-6xl mx-auto flex items-center gap-2 text-primary font-bold">
          <FaMapMarkerAlt />
          <span>{location ? "Showing shops near you" : "Locating..."}</span>
        </div>
      </div>

      {/* Shop Grid */}
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Nearby Shops</h2>
        
        {loading && <p>Loading shops...</p>}

         {/* Retry button  */}
        {geoError && (
          <div className="bg-yellow-50 border-l-4 border-yellow-300 p-3 mb-4 rounded">
            <div className="flex items-center justify-between gap-4">
              <div className="text-sm text-yellow-800">{geoError}</div>
              <div className="flex gap-2">
                <button onClick={handleRetry} className="cursor-pointer text-sm text-primary font-semibold">Retry</button>
              </div>
            </div>
          </div>
        )}
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {shops.map((shop) => (
            <Link to={`/shop/${shop._id}`} key={shop._id} className="card overflow-hidden hover:shadow-lg transition relative">
              <div className="h-36 bg-gray-100 w-full relative">
                {shop.image ? (
                  <img src={shop.image} alt={shop.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
                <div className="absolute top-3 left-3 badge flex items-center gap-2 text-xs">
                  {shop.rating || '4.5'} <FaStar size={10} className="ml-1" />
                </div>
                <div className="absolute top-3 right-3 bg-black/40 text-white text-xs px-2 py-1 rounded">{shop.distance || '2.5 km'}</div>
                {!shop.isOpen && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">Closed</span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg text-gray-800 truncate mb-1">{shop.name}</h3>
                <p className="text-sm muted mb-2">{shop.tags}</p>
                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-400">{shop.address || 'Nearby'}</div>
                  <button className={`btn-primary text-sm px-3 py-1 rounded-lg ${!shop.isOpen ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    {shop.isOpen ? 'Open' : 'Closed'}
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
        
        {!loading && shops.length === 0 && (
          <div className="text-center py-10 text-gray-500">No shops found in your area.</div>
        )}
      </div>

      <div className="mt-35">
        <Footer />
      </div>

    </div>
  );
};

export default Home;