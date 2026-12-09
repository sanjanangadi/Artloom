// controllers/productController.js
// CRUD for products + search/filter/sort + local/Cloudinary image support

const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Artisan = require('../models/Artisan');
const { isCloudinaryConfigured, uploadImageBuffer } = require('../config/cloudinary');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

function saveBufferLocally(file) {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const ext = path.extname(file.originalname || '.jpg') || '.jpg';
  const safeName = `craft-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, safeName), file.buffer);
  return `/uploads/${safeName}`;
}

async function resolveUploadedImages(files) {
  const images = [];
  if (!files || files.length === 0) return images;

  for (const file of files) {
    if (isCloudinaryConfigured()) {
      const result = await uploadImageBuffer(file.buffer, 'artloom/products');
      if (result?.url) images.push(result.url);
    } else {
      images.push(saveBufferLocally(file));
    }
  }
  return images;
}

// GET /api/products (public)
const getAllProducts = async (req, res) => {
  try {
    const { search, category, location, sort, page = 1, limit = 12, featured } = req.query;

    const query = { status: 'active' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) {
      query.category = { $regex: `^${category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' };
    }
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    if (featured === 'true') {
      query.featured = true;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'rating') sortOption = { averageRating: -1, createdAt: -1 };
    if (sort === 'newest') sortOption = { createdAt: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('artisanId', 'name location craftType profileImage role')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(query),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        limit: limitNum,
      },
    });
  } catch (err) {
    console.error('GetAllProducts error:', err);
    res.status(500).json({ success: false, message: 'Error fetching products.' });
  }
};

// GET /api/products/:id (public)
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'artisanId',
      'name email phone location craftType bio profileImage artisanStatus role'
    );

    if (!product || product.status !== 'active') {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({ success: true, product });
  } catch (err) {
    console.error('GetProductById error:', err);
    res.status(500).json({ success: false, message: 'Error fetching product.' });
  }
};

// POST /api/products (artisan, approved only)
const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, location, imageUrl } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({ success: false, message: 'Name, description, price, and category are required.' });
    }

    let images = await resolveUploadedImages(req.files);
    if (images.length === 0 && imageUrl && imageUrl.trim()) {
      images = [imageUrl.trim()];
    }
    if (images.length === 0) {
      images = ['/images/craft-placeholder.svg'];
    }

    const [categoryDoc, artisanDoc] = await Promise.all([
      Category.findOne({ name: { $regex: `^${category.trim()}$`, $options: 'i' } }),
      Artisan.findOne({ userId: req.user.id }),
    ]);

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category: categoryDoc ? categoryDoc.name : category.trim(),
      categoryId: categoryDoc?._id || null,
      images,
      artisanId: req.user.id,
      artisanProfileId: artisanDoc?._id || null,
      location: (location || 'India').trim(),
      stock: stock !== undefined ? Number(stock) : 10,
      status: 'active',
    });

    await product.populate('artisanId', 'name location craftType');

    res.status(201).json({ success: true, message: 'Product created successfully!', product });
  } catch (err) {
    console.error('CreateProduct error:', err);
    res.status(500).json({ success: false, message: err.message || 'Error creating product.' });
  }
};

// PUT /api/products/:id (artisan owner or admin)
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    if (['artisan_unverified', 'artisan_verified'].includes(req.user.role) && product.artisanId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only update your own products.' });
    }

    const { name, description, price, category, stock, featured, location, imageUrl, status } = req.body;

    let images = product.images;
    const uploaded = await resolveUploadedImages(req.files);
    if (uploaded.length > 0) {
      images = uploaded;
    } else if (imageUrl && imageUrl.trim()) {
      images = [imageUrl.trim()];
    }

    const updates = { images };
    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description.trim();
    if (price !== undefined) updates.price = Number(price);
    if (stock !== undefined) updates.stock = Number(stock);
    if (location !== undefined) updates.location = location.trim();
    if (featured !== undefined && req.user.role === 'admin') updates.featured = featured;
    if (status !== undefined) updates.status = status;

    if (category !== undefined) {
      const categoryDoc = await Category.findOne({ name: { $regex: `^${category.trim()}$`, $options: 'i' } });
      updates.category = categoryDoc ? categoryDoc.name : category.trim();
      updates.categoryId = categoryDoc?._id || null;
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('artisanId', 'name location craftType');

    res.json({ success: true, message: 'Product updated successfully!', product: updated });
  } catch (err) {
    console.error('UpdateProduct error:', err);
    res.status(500).json({ success: false, message: err.message || 'Error updating product.' });
  }
};

// DELETE /api/products/:id (artisan owner or admin)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    if (['artisan_unverified', 'artisan_verified'].includes(req.user.role) && product.artisanId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own products.' });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (err) {
    console.error('DeleteProduct error:', err);
    res.status(500).json({ success: false, message: 'Error deleting product.' });
  }
};

// GET /api/products/artisan/my-products (artisan only)
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ artisanId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err) {
    console.error('GetMyProducts error:', err);
    res.status(500).json({ success: false, message: 'Error fetching your products.' });
  }
};

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct, getMyProducts };
