const cloudinary = require('../config/cloudinary');
const Product = require('../models/Product');
const bufferToStream = require('../utils/bufferToStream');

// Helper to parse JSON fields coming from FormData (e.g., components array)
const parseJSONField = (field) => {
    try {
        return typeof field === 'string' ? JSON.parse(field) : field;
    } catch (e) {
        return [];
    }
};

// ==========================================
// CREATE PRODUCT
// Handles: Image upload, Complex fields (components), Validation
// ==========================================
const createProduct = async (req, res) => {
    try {
        // 1. Destructure all possible fields from your Schema
        const { 
            shopId, name, description, price, category, 
            productType, stock, minQuantity, maxOrderQuantity, 
            prepTime, isVeg, isVegan, spiceLevel,
            components, tags, nutritionalInfo
        } = req.body;

        // 2. Base Product Object
        const productData = {
            shopId,
            name,
            description,
            price: Number(price),
            category,
            productType: productType || 'simple',
            isVeg: isVeg === 'true' || isVeg === true,
            isVegan: isVegan === 'true' || isVegan === true,
            spiceLevel: spiceLevel || 'not-applicable',
            prepTime: Number(prepTime) || 20,
            stock: stock ? Number(stock) : 10,
            // Parse Tags (Handle string vs array)
            tags: typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : tags,
            // Parse Components (JSON string from FormData)
            components: parseJSONField(components),
            // Parse Nutrition
            nutritionalInfo: parseJSONField(nutritionalInfo)
        };

        // 3. Handle Image Upload (Cloudinary)
        if (req.file) {
            const fileBuffer = req.file.buffer;
            const fileStream = bufferToStream(fileBuffer);
            
            const uploadOptions = {
                folder: 'aPniDukaan/products',
                resource_type: 'auto',
            };

            const result = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
                    if (error) return reject(error);
                    resolve(result);
                }); 
                fileStream.pipe(uploadStream);
            });
            productData.image = result.secure_url;
        } else if (req.body.image) {
            productData.image = req.body.image;
        }

        if (!productData.image) {
            return res.status(400).json({ message: 'Product image is required' });
        }

        // 4. Save to Database
        const newProduct = new Product(productData);
        await newProduct.save();

        res.status(201).json({ 
            success: true, 
            message: 'Product created successfully', 
            data: newProduct 
        });

    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }   
};

// ==========================================
// UPDATE PRODUCT
// Handles: Full updates including image replacement
// ==========================================
const updateProduct = async (req, res) => {
    const { productId } = req.params;
    
    if (!productId) {
        return res.status(400).json({ message: 'Product ID is required' });
    }
    
    try {
        let updateData = { ...req.body };

        // Handle numeric conversions
        if (updateData.price) updateData.price = Number(updateData.price);
        if (updateData.stock) updateData.stock = Number(updateData.stock);
        if (updateData.prepTime) updateData.prepTime = Number(updateData.prepTime);

        // Handle Boolean conversions
        if (updateData.isVeg !== undefined) updateData.isVeg = updateData.isVeg === 'true' || updateData.isVeg === true;
        if (updateData.isVegan !== undefined) updateData.isVegan = updateData.isVegan === 'true' || updateData.isVegan === true;
        if (updateData.isAvailable !== undefined) updateData.isAvailable = updateData.isAvailable === 'true' || updateData.isAvailable === true;

        // Handle JSON Parsing for arrays/objects
        if (updateData.components) updateData.components = parseJSONField(updateData.components);
        if (updateData.nutritionalInfo) updateData.nutritionalInfo = parseJSONField(updateData.nutritionalInfo);
        
        // Handle tags
        if (updateData.tags && typeof updateData.tags === 'string') {
            updateData.tags = updateData.tags.split(',').map(t => t.trim());
        }

        // Handle Image Upload if new file exists
        if (req.file) {
            const fileBuffer = req.file.buffer;
            const fileStream = bufferToStream(fileBuffer);
            
            const result = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream({
                    folder: 'aPniDukaan/products',
                    resource_type: 'auto',
                }, (error, result) => {
                    if (error) return reject(error);
                    resolve(result);
                }); 
                fileStream.pipe(uploadStream);
            });
            updateData.image = result.secure_url;
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            productId,
            updateData,
            { new: true, runValidators: true }
        );  

        if (!updatedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Product updated successfully', data: updatedProduct });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ==========================================
// DELETE PRODUCT (Soft Delete)
// Logic: Uses 'isDeleted' flag from Schema instead of removing document
// ==========================================
const deleteProduct = async (req, res) => {
    const { productId } = req.params;
    if (!productId) {
        return res.status(400).json({ message: 'Product ID is required' });
    }

    try {
        // Soft Delete: Set isDeleted to true
        const deletedProduct = await Product.findByIdAndUpdate(
            productId,
            { 
                isDeleted: true,
                deletedAt: new Date(),
                isAvailable: false // Also mark as unavailable
            },
            { new: true }
        );

        if (!deletedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Product deleted successfully', product: deletedProduct });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ==========================================
// GET PRODUCTS BY SHOP
// Required for the ProductManagement frontend
// ==========================================
const getProductsByShop = async (req, res) => {
    const { shopId } = req.params;

    try {
        const products = await Product.find({ 
            shopId: shopId,
            isDeleted: false // Don't show soft-deleted items
        }).sort({ createdAt: -1 });

        res.status(200).json({ 
            success: true,
            count: products.length,
            data: products 
        });
    } catch (error) {
        console.error('Error fetching shop products:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ==========================================
// GET SINGLE PRODUCT
// ==========================================
const getProduct = async (req, res) => {
    const { productId } = req.params;
    if (!productId) {
        return res.status(400).json({ message: 'Product ID is required' });
    }
    
    try {
        const product = await Product.findOne({ 
            _id: productId, 
            isDeleted: false 
        });

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ product });
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ==========================================
// GET ALL PRODUCTS (Global / Filtered)
// ==========================================
const getProducts = async (req, res) => {
    try {
        // Basic filters
        const { category, isVeg, type } = req.query;
        let query = { isDeleted: false, isAvailable: true };

        if (category) query.category = category;
        if (isVeg === 'true') query.isVeg = true;
        if (type) query.productType = type;

        const products = await Product.find(query);
        res.status(200).json({ count: products.length, products });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ==========================================
// TOGGLE STATUS
// ==========================================
const toggleProductStatus = async (req, res) => {
    const { productId } = req.params;
    const { isAvailable } = req.body; // Expect boolean

    try {
        const updatedProduct = await Product.findOneAndUpdate(
            { _id: productId, isDeleted: false },
            { isAvailable },
            { new: true }
        );
        if (!updatedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Status updated', product: updatedProduct });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { 
    createProduct, 
    deleteProduct, 
    updateProduct, 
    getProduct, 
    getProducts, 
    getProductsByShop, // Make sure to route this in your route file: router.get('/shop/:shopId', getProductsByShop)
    toggleProductStatus 
};