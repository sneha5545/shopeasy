import express from 'express';
import {
  createCategory,
  getCategories,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public: anyone can view categories
router.get('/', getCategories);

// Admin only: must pass BOTH protect (logged in) AND adminOnly (role === 'admin')
router.post('/', protect, adminOnly, createCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

export default router;