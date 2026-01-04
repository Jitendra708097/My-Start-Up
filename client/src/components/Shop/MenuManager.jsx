import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { FaEdit, FaRupeeSign, FaImage } from 'react-icons/fa';
import toast from 'react-hot-toast';

const MenuManager = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  console.log("Products: ", products);

  // Fetch Products
  const shopId = "6930372263c1bf4f64780c01"
  useEffect(() => {
    const fetchProducts = async () => {
        try {
            const response = await api.get(`/shops/${shopId}/menu`); // Endpoint to get shop's products
            setProducts(response.data.data.products || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load menu");
        } finally {
            setLoading(false);
        }
    };
    fetchProducts();
  }, []);

  // Toggle Availability
  const toggleProductStatus = async (productId, currentStatus) => {
     try {
        const newStatus = !currentStatus;
        // Optimistic Update
        setProducts(prev => prev.map(p => p._id === productId ? { ...p, isAvailable: newStatus } : p));
        
        await api.patch(`/products/${productId}/toggle-status`, { isAvailable: newStatus });
        toast.success(newStatus ? "Item marked In Stock" : "Item marked Sold Out");
     } catch (error) {
        toast.error("Update failed");
        // Revert on error could be added here
     }
  };

  if(loading) return <div className="text-center p-10">Loading Menu...</div>

  return (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">My Menu ({products.length} Items)</h2>
            {/* Add Product Button could go here */}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
                <div key={product._id} className={`bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col ${!product.isAvailable ? 'opacity-75 bg-gray-50' : ''}`}>
                    
                    {/* Image Area */}
                    <div className="h-40 w-full bg-gray-200 relative">
                        {product.image ? (
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <FaImage size={30} />
                            </div>
                        )}
                        {!product.isAvailable && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                <span className="bg-red-600 text-white px-3 py-1 text-sm font-bold rounded">SOLD OUT</span>
                            </div>
                        )}
                    </div>

                    {/* Content */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-gray-800 text-lg">{product.name}</h3>
                            <p className="text-gray-500 text-sm line-clamp-2 mt-1">{product.description}</p>
                        </div>
                        
                        <div className="mt-4 flex items-center justify-between">
                            <div className="font-bold text-lg flex items-center text-gray-700">
                                <FaRupeeSign size={14} /> {product.price}
                            </div>
                            
                            {/* Toggle Switch */}
                            <button 
                                onClick={() => toggleProductStatus(product._id, product.isAvailable)}
                                className={`cursor-pointer relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                    product.isAvailable ? 'bg-green-500' : 'bg-gray-300'
                                }`}
                            >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    product.isAvailable ? 'translate-x-6' : 'translate-x-1'
                                }`} />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};

export default MenuManager;