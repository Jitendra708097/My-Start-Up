const { body, param, query, validationResult } = require('express-validator');

// Middleware to check for validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg,
        value: err.value
      }))
    });
  }
  next();
};

// VALIDATORS for different endpoints

const validateCreateOrder = [
  body('shopId')
    .trim()
    .isMongoId()
    .withMessage('Invalid shop ID format'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('Must have at least 1 item'),
  body('items.*.product')
    .trim()
    .isMongoId()
    .withMessage('Invalid product ID'),
  body('items.*.quantity')
    .isInt({ min: 1, max: 50 })
    .withMessage('Quantity must be 1-50'),
  body('deliveryLocation')
    .notEmpty()
    .withMessage('Delivery location required'),
  body('deliveryLocation.address')
    .trim()
    .isString()
    .notEmpty()
    .withMessage('Address is required'),
  body('deliveryLocation.coordinates')
    .isArray({ min: 2, max: 2 })
    .withMessage('Valid coordinates required [lng, lat]'),
  handleValidationErrors
];

const validateVerifyPayment = [
  body('orderId')
    .trim()
    .isMongoId()
    .withMessage('Invalid order ID'),
  body('rzpPaymentId')
    .trim()
    .notEmpty()
    .withMessage('Razorpay payment ID required'),
  body('rzpOrderId')
    .trim()
    .notEmpty()
    .withMessage('Razorpay order ID required'),
  body('rzpSignature')
    .trim()
    .notEmpty()
    .withMessage('Razorpay signature required'),
  handleValidationErrors
];

const validateNearbyShops = [
  query('lat')
    .trim()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Valid latitude required (-90 to 90)'),
  query('lng')
    .trim()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Valid longitude required (-180 to 180)'),
  query('radius')
    .optional()
    .isInt({ min: 1000, max: 25000 })
    .withMessage('Radius: 1km to 25km'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be >= 1'),
  query('limit')
    .optional()
    .isInt({ min: 5, max: 50 })
    .withMessage('Limit: 5-50 items'),
  handleValidationErrors
];

const validateStaffLogin = [
  body('staffId')
    .trim()
    .matches(/^(SK|DR)_\d{5}$/)
    .withMessage('Invalid staff ID format (e.g., SK_00001)'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  handleValidationErrors
];

const validateAddToCart = [
  body('shopId')
    .trim()
    .isMongoId()
    .withMessage('Invalid shop ID'),
  body('product')
    .trim()
    .isMongoId()
    .withMessage('Invalid product ID'),
  body('quantity')
    .isInt({ min: 1, max: 50 })
    .withMessage('Quantity must be 1-50'),
  handleValidationErrors
];

const validateProductId = [
  param('id')
    .trim()
    .isMongoId()
    .withMessage('Invalid product ID'),
  handleValidationErrors
];

module.exports = {
  validateCreateOrder,
  validateVerifyPayment,
  validateNearbyShops,
  validateStaffLogin,
  validateAddToCart,
  validateProductId,
  handleValidationErrors
};
