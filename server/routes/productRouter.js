const express = require('express');
const productRouter = express.Router();
const { createProduct, deleteProduct, updateProduct, getProduct, getProducts, toggleProductStatus } = require('../controllers/productController');
const upload = require('../middleware/upload');

// Public Routes
// createProduct, deleteProduct, updateProduct, getProduct
productRouter.get('/:productId', getProduct);
productRouter.get('/', getProducts);

// Protected Routes
productRouter.post('/', upload.single('image'), createProduct);
productRouter.delete('/:productId', deleteProduct);
productRouter.put('/:productId',  updateProduct);
productRouter.patch('/:productId/toggle-status', toggleProductStatus);

module.exports = productRouter;
// -c --- IGNORE ---
// End of recent edits
