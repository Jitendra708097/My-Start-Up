import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import axiosClient from '../api/axios';

const Inventory = () => {
  const { user } = useSelector(state => state.auth);
  const [products, setProducts] = useState([]);

  useEffect( async() => {
    if (user?.shopId) {
      const response = await axiosClient.get(`/shops/${user.shopId}/menu`);
      setProducts(response.data.data);
    }
  }, [user]);

  const toggleStock = async (productId) => {
    try {

      // const response = await axiosClient(`/products/${productId}/toggle-status`);
      // setProducts(response)
      // Need a backend route: PATCH /api/products/:id/toggle
      // We'll mock the UI update for now
      // await api.patch(`/products/${productId}/toggle`); 
      
      setProducts(prev => prev.map(p => 
        p._id === productId ? { ...p, isAvailable: !p.isAvailable } : p
      ));
      toast.success("Stock Updated");
    } catch (err) {
      toast.error("Failed");
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Inventory Management</h1>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        {products.map(p => (
          <div key={p._id} className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-gray-200 rounded"></div>
               <div>
                  <h3 className="font-bold">{p.name}</h3>
                  <p className="text-sm text-gray-500">₹{p.price}</p>
               </div>
            </div>
            
            <label className="flex items-center cursor-pointer">
              <div className="relative">
                <input 
                  type="checkbox" 
                  className="sr-only" 
                  checked={p.isAvailable}
                  onChange={() => toggleStock(p._id)}
                />
                <div className={`block w-14 h-8 rounded-full transition ${p.isAvailable ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform ${p.isAvailable ? 'translate-x-6' : ''}`}></div>
              </div>
              <span className="ml-3 text-sm font-bold text-gray-700">
                {p.isAvailable ? 'In Stock' : 'Sold Out'}
              </span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Inventory;