// controllers/categoryController.js
// Public category listing + Admin CRUD for craft categories

const Category = require('../models/Category');
const Product = require('../models/Product');

// GET /api/categories (public)
const getAllCategories = async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ name: 1 }).lean();

    const withCounts = await Promise.all(
      categories.map(async (cat) => {
        const productCount = await Product.countDocuments({
          category: cat.name,
          status: 'active',
        });
        return { ...cat, productCount };
      })
    );

    res.json({ success: true, categories: withCounts });
  } catch (err) {
    console.error('GetAllCategories error:', err);
    res.status(500).json({ success: false, message: 'Error fetching categories.' });
  }
};

// POST /api/categories (admin)
const createCategory = async (req, res) => {
  try {
    const { name, description, icon, regionHighlight, isActive } = req.body;
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const existing = await Category.findOne({ name: { $regex: `^${name.trim()}$`, $options: 'i' } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Category already exists.' });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description || '',
      icon: icon || '🎨',
      regionHighlight: regionHighlight || 'Pan-India',
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({ success: true, message: 'Category created successfully!', category });
  } catch (err) {
    console.error('CreateCategory error:', err);
    res.status(500).json({ success: false, message: 'Error creating category.' });
  }
};

// PUT /api/categories/:id (admin)
const updateCategory = async (req, res) => {
  try {
    const { name, description, icon, regionHighlight, isActive } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    const oldName = category.name;
    if (name) {
      category.name = name.trim();
      category.slug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }
    if (description !== undefined) category.description = description;
    if (icon !== undefined) category.icon = icon;
    if (regionHighlight !== undefined) category.regionHighlight = regionHighlight;
    if (isActive !== undefined) category.isActive = isActive;

    await category.save();

    if (name && oldName !== category.name) {
      await Product.updateMany({ category: oldName }, { category: category.name, categoryId: category._id });
    }

    res.json({ success: true, message: 'Category updated successfully!', category });
  } catch (err) {
    console.error('UpdateCategory error:', err);
    res.status(500).json({ success: false, message: 'Error updating category.' });
  }
};

// DELETE /api/categories/:id (admin)
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (err) {
    console.error('DeleteCategory error:', err);
    res.status(500).json({ success: false, message: 'Error deleting category.' });
  }
};

module.exports = { getAllCategories, createCategory, updateCategory, deleteCategory };
