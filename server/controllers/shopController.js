const Shop = require('../models/Shop');
const Product = require('../models/Product');
const bufferToStream = require('../utils/bufferToStream');
const cloudinary = require('../config/cloudinary');

//  Get Shops Near Coordinates
const getNearbyShops = async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) return res.status(400).json({ message: "Location required" });

  try {
    const shops = await Shop.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: 50000 // 5km Radius
        }
      }
    });
    res.json({ success: true, data: shops });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Shop Details by Slug (SEO-friendly)
const getShopBySlug = async (req, res) => {
  try {
    const shop = await Shop.findOne({ slug: req.params.slug });
    if (!shop) return res.status(404).json({ message: "Shop not found" });
    res.json({ success: true, data: shop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Menu of a Shop
const getShopMenu = async (req, res) => {
  try {
    // Support both ID and slug for backward compatibility
    let shop;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      // MongoDB ObjectId pattern - query by ID
      shop = await Shop.findById(req.params.id);
      // console.log("Shop found by ID: ", shop);
    } else {
      // Query by slug (SEO-friendly)
      shop = await Shop.findOne({ slug: req.params.id });
    }
    
    if (!shop) return res.status(404).json({ message: "Shop not found" });
    
    const products = await Product.find({ shopId: shop._id, isAvailable: true });
    // console.log("Products found: ", products);
    res.json({ success: true, data: { products, shop, isOpen: shop.isOpen } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// create shop controller function
const createShop = async (req, res) => {
  try {
    const { name, address, phone, lat, lng, image, tags } = req.body;
    // const shopImage = req.file;
    const shopImage = image;
    // console.log("Received shop image: ", shopImage);
    // Upload image to Cloudinary
    const fileBuffer = shopImage.buffer;
    const fileStream = bufferToStream(fileBuffer);
    const uploadOptions = {
      folder: 'aPniDukaan/shops', // Optional: Folder in Cloudinary
      resource_type: shopImage.mimetype.startsWith('video/') ? 'video' : 'auto', // Auto-detect or specify
    };
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
        if (error) return reject(error);
        resolve(result);
      });
      fileStream.pipe(uploadStream);
      // shopImage: result.secure_url;
    });
    
    
    const newShop = new Shop({ name, address, phone, tags,  location: {
        type: "Point",
        coordinates: [parseFloat(lng), parseFloat(lat)]
      },
      image: result.secure_url });
      
    await newShop.save();
    res.status(201).json({ success: true, data: newShop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } 
};

// update shop controller function
const updateShop = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, phone, lat, lng, tags, image } = req.body;  
    const updatedShop = await Shop.findByIdAndUpdate(id, {
      name,
      address,
      phone,
      tags,
      image,
      location: {
        type: "Point",
        coordinates: [parseFloat(lng), parseFloat(lat)]
      }
    }, { new: true });
    if (!updatedShop) return res.status(404).json({ message: "Shop not found" });
    res.json({ success: true, data: updatedShop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete shop
const deleteShop = async (req, res) => {
  try {
    const { id } = req.params;
    // Also delete all products associated with this shop
    await Product.deleteMany({ shopId: id });
    const deletedShop = await Shop.findByIdAndDelete(id);
    if (!deletedShop) return res.status(404).json({ message: "Shop not found" });
    res.json({ success: true, message: "Shop deleted successfully", data: deletedShop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// fetch all shops
const fetchAllShops = async (req,res) => {
  try {
    const shops = await Shop.find({});
    // console.log("All shops: ", shops);
    res.json({ success: true, shops: shops });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Toggle Shop Open/Close Status
const toggleShopStatus = async (req, res) => {
  try {
    const { isOpen } = req.body;
    const shopId = '6930372263c1bf4f64780c01' // Assuming shopId is stored in user object after authentication
    const updatedShop = await Shop.findByIdAndUpdate(shopId, { isOpen }, { new: true });
    if (!updatedShop) return res.status(404).json({ message: "Shop not found" });
    res.json({ success: true, data: updatedShop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } 
};

module.exports = { getNearbyShops, getShopMenu, createShop, updateShop, deleteShop, getShopBySlug, fetchAllShops, toggleShopStatus };