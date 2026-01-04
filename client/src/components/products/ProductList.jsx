import React from 'react';
import { FaEdit, FaTrash, FaLeaf } from 'react-icons/fa';

const ProductList = ({ products, onEdit, onDelete }) => {
  if (!products || products.length === 0) {
    return <div className="text-center p-8 text-gray-500">No products found for this shop.</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <div key={product._id} className={`border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition bg-white ${!product.isAvailable ? 'opacity-75' : ''}`}>
          <div className="h-40 overflow-hidden relative">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            <div className="absolute top-2 right-2 flex gap-1">
               {product.isVeg && <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full flex items-center gap-1"><FaLeaf /> Veg</span>}
               {product.productType === 'customizable' && <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Customizable</span>}
            </div>
          </div>
          
          <div className="p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-lg">{product.name}</h3>
              <span className="font-semibold text-green-700">${product.price}</span>
            </div>
            
            <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
            
            <div className="text-xs text-gray-500 mb-4">
              {product.productType === 'simple' ? (
                 <span className={product.stock < product.lowStockThreshold ? "text-red-500 font-bold" : ""}>
                   Stock: {product.stock}
                 </span>
              ) : (
                <span>Components: {product.components.length} items</span>
              )}
            </div>

            <div className="flex justify-between border-t pt-3">
              <span className={`text-xs px-2 py-1 rounded ${product.isAvailable ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                {product.isAvailable ? 'Active' : 'Unavailable'}
              </span>
              <div className="flex gap-3">
                <button onClick={() => onEdit(product)} className="text-blue-600 hover:text-blue-800">
                  <FaEdit size={18} />
                </button>
                <button onClick={() => onDelete(product._id)} className="text-red-600 hover:text-red-800">
                  <FaTrash size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductList;