import { Category } from '../models/Category.js';
import { Skill } from '../models/Skill.js';

const DEFAULT_CATEGORIES = [
  'Web Development',
  'Data Science & AI',
  'Mobile App Development',
  'UI/UX Design',
  'Cloud & DevOps',
  'Algorithms & Data Structures',
  'Cybersecurity',
  'Database Systems',
];

// Get all categories with skill counts
export const getCategories = async (req, res, next) => {
  try {
    let categories = await Category.find().sort({ name: 1 });

    // Auto-populate default academic domains if collection is empty
    if (categories.length === 0) {
      await Category.insertMany(DEFAULT_CATEGORIES.map((name) => ({ name })));
      categories = await Category.find().sort({ name: 1 });
    }
    
    // Add skill count to each category
    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const count = await Skill.countDocuments({ category: cat._id, isRemoved: false });
        return {
          ...cat.toObject(),
          skillCount: count,
        };
      })
    );

    res.status(200).json(categoriesWithCount);
  } catch (error) {
    next(error);
  }
};

// Create a new category (admin)
export const createCategory = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const existing = await Category.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } });
    if (existing) {
      return res.status(400).json({ message: 'A category with this name already exists.' });
    }

    const category = await Category.create({ name: name.trim() });
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
};

// Update category (admin)
export const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    category.name = name.trim();
    await category.save();

    res.status(200).json(category);
  } catch (error) {
    next(error);
  }
};

// Delete category (admin)
export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const inUse = await Skill.countDocuments({ category: id, isRemoved: false });
    if (inUse > 0) {
      return res.status(400).json({
        message: `Cannot delete category: it is currently used by ${inUse} active skills.`,
      });
    }

    const category = await Category.findByIdAndDelete(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    res.status(200).json({ message: 'Category successfully deleted.' });
  } catch (error) {
    next(error);
  }
};
