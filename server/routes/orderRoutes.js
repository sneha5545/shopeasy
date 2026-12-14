import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Every order route requires login
router.use(protect);

// Customer routes
router.post('/', createOrder);
router.get('/my', getMyOrders); // IMPORTANT: Must stay ABOVE '/:id'!
router.get('/:id', getOrderById);

// Admin-only routes
router.get('/', adminOnly, getAllOrders);
router.put('/:id/status', adminOnly, updateOrderStatus);

export default router;