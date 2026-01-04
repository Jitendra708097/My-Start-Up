import React, { useState, useEffect } from 'react';
import { getProductsByShop, createProduct, updateProduct, deleteProduct } from './productApi';
import ProductForm from './ProductForm';
import ProductList from './ProductList';

const ProductManagement = ({ shopId }) => {
  const [products, setProducts] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
//   console.log("ProductManagement rendered for shopId:", shopId);
  // 1. Fetch Products on Load
  useEffect(() => {
    fetchProducts();
  }, [shopId]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await getProductsByShop(shopId);
      // Assuming response.data.products or response.data is the array
      console.log("Fetched products:", response.data);
      setProducts(response.data.data.products || []); 
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 2. Handle Add/Edit Form Submission
  const handleSave = async (productData) => {
    try {
      if (currentProduct) {
        // Update
        const response = await updateProduct(currentProduct._id, productData);
        setProducts(products.map(p => p._id === currentProduct._id ? response.data : p));
      } else {
        // Create
        const response = await createProduct(productData);
        setProducts([response.data, ...products]);
      }
      // Reset view
      setIsEditing(false);
      setCurrentProduct(null);
      fetchProducts(); // Optional: Refresh from server to ensure sync
    } catch (err) {
      console.error("Error saving product:", err);
      alert("Failed to save product. Check console.");
    }
  };

  // 3. Handle Delete
  const handleDelete = async (productId) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteProduct(productId);
        setProducts(products.filter(p => p._id !== productId));
      } catch (err) {
        console.error("Error deleting:", err);
        alert("Failed to delete product");
      }
    }
  };

  // 4. Toggle Views
  const handleEditClick = (product) => {
    setCurrentProduct(product);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddNewClick = () => {
    setCurrentProduct(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setCurrentProduct(null);
  };

  if (loading) return <div className="p-10 text-center">Loading Inventory...</div>;

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Product Manager</h1>
        {!isEditing && (
          <button 
            onClick={handleAddNewClick}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg shadow transition"
          >
            + Add New Product
          </button>
        )}
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

      {isEditing ? (
        <ProductForm 
          shopId={shopId} 
          existingProduct={currentProduct} 
          onSave={handleSave} 
          onCancel={handleCancel} 
        />
      ) : (
        <ProductList 
          products={products} 
          onEdit={handleEditClick} 
          onDelete={handleDelete} 
        />
      )}
    </div>
  );
};

export default ProductManagement;