/**
 * Input validators for form validation
 * Used across checkout, cart, and order pages
 */

export const validators = {
  email: (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return {
      isValid: regex.test(email),
      message: !email ? 'Email is required' : !regex.test(email) ? 'Invalid email format' : ''
    };
  },

  phone: (phone) => {
    const regex = /^[0-9]{10}$/;
    return {
      isValid: regex.test(phone),
      message: !phone ? 'Phone is required' : !regex.test(phone) ? 'Phone must be 10 digits' : ''
    };
  },

  name: (name) => {
    const isValid = name && name.trim().length >= 2;
    return {
      isValid,
      message: !name ? 'Name is required' : !isValid ? 'Name must be at least 2 characters' : ''
    };
  },

  address: (address) => {
    const isValid = address && address.trim().length >= 5;
    return {
      isValid,
      message: !address ? 'Address is required' : !isValid ? 'Address must be at least 5 characters' : ''
    };
  },

  coordinates: (lat, lng) => {
    const latValid = lat >= -90 && lat <= 90;
    const lngValid = lng >= -180 && lng <= 180;
    return {
      isValid: latValid && lngValid,
      message: !latValid || !lngValid ? 'Invalid location coordinates' : ''
    };
  },

  quantity: (qty) => {
    const num = parseInt(qty);
    const isValid = !isNaN(num) && num > 0 && num <= 50;
    return {
      isValid,
      message: !qty ? 'Quantity is required' : !isValid ? 'Quantity must be between 1 and 50' : ''
    };
  },

  password: (password) => {
    const isValid = password && password.length >= 6;
    return {
      isValid,
      message: !password ? 'Password is required' : !isValid ? 'Password must be at least 6 characters' : ''
    };
  },

  zipCode: (zipCode) => {
    const regex = /^[0-9]{6}$/;
    return {
      isValid: regex.test(zipCode),
      message: !zipCode ? 'Zip code is required' : !regex.test(zipCode) ? 'Zip code must be 6 digits' : ''
    };
  }
};

// validate order data
export const validateOrder = (orderData) => {
  const errors = {};

  // Validate shop ID
  if (!orderData.shopId) errors.shopId = 'Shop ID is required';

  // Validate items
  if (!orderData.items || orderData.items.length === 0) {
    errors.items = 'At least one item is required';
  } else {
    orderData.items.forEach((item, idx) => {
      if (!item.productId) errors[`item_${idx}_productId`] = 'Product ID is required';
      const qtyValidation = validators.quantity(item.quantity);
      if (!qtyValidation.isValid) errors[`item_${idx}_quantity`] = qtyValidation.message;
    });
  }

  // Validate delivery location
  if (!orderData.deliveryLocation) {
    errors.deliveryLocation = 'Delivery location is required';
  } else {
    const coordValidation = validators.coordinates(
      orderData.deliveryLocation.lat,
      orderData.deliveryLocation.lng
    );
    if (!coordValidation.isValid) errors.coordinates = coordValidation.message;
  }

  // Validate special instructions (optional, max 500 chars)
  if (orderData.specialInstructions && orderData.specialInstructions.length > 500) {
    errors.specialInstructions = 'Instructions must be less than 500 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// validate payment data
export const validatePayment = (paymentData) => {
  const errors = {};

  if (!paymentData.razorpayOrderId) errors.razorpayOrderId = 'Order ID is required';
  if (!paymentData.razorpayPaymentId) errors.razorpayPaymentId = 'Payment ID is required';
  if (!paymentData.razorpaySignature) errors.razorpaySignature = 'Signature is required';

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// validate checkout form data 
export const validateCheckout = (checkoutData) => {
  const errors = {};

  const nameValidation = validators.name(checkoutData.fullName);
  if (!nameValidation.isValid) errors.fullName = nameValidation.message;

  const phoneValidation = validators.phone(checkoutData.phone);
  if (!phoneValidation.isValid) errors.phone = phoneValidation.message;

  const emailValidation = validators.email(checkoutData.email);
  if (!emailValidation.isValid) errors.email = emailValidation.message;

  const addressValidation = validators.address(checkoutData.address);
  if (!addressValidation.isValid) errors.address = addressValidation.message;

  const zipValidation = validators.zipCode(checkoutData.zipCode);
  if (!zipValidation.isValid) errors.zipCode = zipValidation.message;

  if (!checkoutData.city || checkoutData.city.trim().length < 2) {
    errors.city = 'City is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
