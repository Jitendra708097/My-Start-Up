import React, { useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';

const ProductForm = ({ shopId, existingProduct, onSave, onCancel }) => {
  const { register, control, handleSubmit, watch, reset, setValue } = useForm({
    defaultValues: {
      shopId: shopId,
      name: '',
      description: '',
      price: 0,
      image: '',
      category: '',
      productType: 'simple',
      isAvailable: true,
      stock: 10,
      isVeg: true,
      tags: '', // Handling tags as comma-separated string for UI simplicity
      components: [], // For customizable products
    }
  });

  // Dynamic field array for Customizable Components
  const { fields, append, remove } = useFieldArray({
    control,
    name: "components"
  });

  // Watch product type to toggle UI sections
  const productType = watch("productType");

  useEffect(() => {
    if (existingProduct) {
      // Format tags array to string for display
      const formattedProduct = {
        ...existingProduct,
        tags: existingProduct.tags ? existingProduct.tags.join(', ') : ''
      };
      reset(formattedProduct);
    }
  }, [existingProduct, reset]);

  const onSubmit = (data) => {
    // Process data to match Mongoose Schema
    const payload = {
      ...data,
      shopId,
      // Convert tags string back to array
      tags: typeof data.tags === 'string' ? data.tags.split(',').map(t => t.trim()) : data.tags,
      // Ensure numbers are actually numbers
      price: Number(data.price),
      stock: data.productType === 'simple' ? Number(data.stock) : null,
    };

    onSave(payload);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      <h2 className="text-2xl font-bold mb-4">
        {existingProduct ? 'Edit Product' : 'Add New Product'}
      </h2>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        
        {/* Basic Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Product Name</label>
            <input {...register("name", { required: true })} className="w-full border p-2 rounded" />
          </div>
          
          <div>
            <label className="block text-sm font-medium">Category</label>
            <input {...register("category", { required: true })} className="w-full border p-2 rounded" />
          </div>

          <div>
            <label className="block text-sm font-medium">Price (Base)</label>
            <input type="number" step="0.01" {...register("price", { required: true })} className="w-full border p-2 rounded" />
          </div>

          <div>
            <label className="block text-sm font-medium">Image URL</label>
            <input {...register("image", { required: true })} className="w-full border p-2 rounded" placeholder="http://..." />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium">Description</label>
          <textarea {...register("description")} className="w-full border p-2 rounded" rows="3"></textarea>
        </div>

        {/* Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium">Product Type</label>
            <select {...register("productType")} className="w-full border p-2 rounded">
              <option value="simple">Simple Item</option>
              <option value="customizable">Customizable (Plate/Thali)</option>
            </select>
          </div>

          <div>
             <label className="block text-sm font-medium">Dietary</label>
             <div className="flex gap-4 mt-2">
               <label className="flex items-center"><input type="checkbox" {...register("isVeg")} className="mr-2"/> Veg</label>
               <label className="flex items-center"><input type="checkbox" {...register("isVegan")} className="mr-2"/> Vegan</label>
             </div>
          </div>

          <div>
             <label className="block text-sm font-medium">Spice Level</label>
             <select {...register("spiceLevel")} className="w-full border p-2 rounded">
               <option value="not-applicable">Not Applicable</option>
               <option value="mild">Mild</option>
               <option value="medium">Medium</option>
               <option value="spicy">Spicy</option>
             </select>
          </div>
        </div>

        {/* CONDITIONAL: Simple Product Stock */}
        {productType === 'simple' && (
          <div className="bg-gray-50 p-4 rounded border">
            <h3 className="font-semibold mb-2">Inventory Management</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Current Stock</label>
                <input type="number" {...register("stock")} className="w-full border p-2 rounded" />
              </div>
              <div className="flex items-end">
                <label className="flex items-center">
                  <input type="checkbox" {...register("isAvailable")} className="mr-2" /> 
                  Currently Available to Customers
                </label>
              </div>
            </div>
          </div>
        )}

        {/* CONDITIONAL: Customizable Components */}
        {productType === 'customizable' && (
          <div className="bg-blue-50 p-4 rounded border">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-blue-800">Components (Thali Items)</h3>
              <button 
                type="button" 
                onClick={() => append({ name: '', defaultQuantity: 1, minQuantity: 0, maxQuantity: 5, pricePerUnit: 0 })}
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
              >
                + Add Component
              </button>
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="bg-white p-3 mb-3 rounded shadow-sm border border-blue-100">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-2">
                  <input {...register(`components.${index}.name`)} placeholder="Item Name (e.g. Roti)" className="border p-1 rounded" />
                  <select {...register(`components.${index}.quantityUnit`)} className="border p-1 rounded">
                    <option value="piece">Piece</option>
                    <option value="bowl">Bowl</option>
                    <option value="gram">Gram</option>
                  </select>
                  <input type="number" {...register(`components.${index}.defaultQuantity`)} placeholder="Default Qty" className="border p-1 rounded" />
                  <button type="button" onClick={() => remove(index)} className="text-red-500 text-sm underline text-right">Remove</button>
                </div>
                
                {/* Advanced Component Settings */}
                <div className="grid grid-cols-4 gap-2 text-xs text-gray-600">
                   <div>
                     <label>Min Qty</label>
                     <input type="number" {...register(`components.${index}.minQuantity`)} className="w-full border p-1" />
                   </div>
                   <div>
                     <label>Max Qty</label>
                     <input type="number" {...register(`components.${index}.maxQuantity`)} className="w-full border p-1" />
                   </div>
                   <div>
                     <label>Extra Price</label>
                     <input type="number" {...register(`components.${index}.additionalPricePerUnit`)} className="w-full border p-1" />
                   </div>
                   <div className="flex items-center pt-4">
                      <input type="checkbox" {...register(`components.${index}.isRemovable`)} className="mr-1" defaultChecked /> Removable
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium">Tags (comma separated)</label>
          <input {...register("tags")} className="w-full border p-2 rounded" placeholder="Lunch, BestSeller, Spicy" />
        </div>

        <div className="flex justify-end gap-3 mt-4">
          <button type="button" onClick={onCancel} className="px-4 py-2 text-gray-600 hover:text-gray-800">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            {existingProduct ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;