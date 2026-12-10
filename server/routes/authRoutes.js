import express from 'express';
import { registerUser, loginUser, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes (anyone can call these)
router.post('/register', registerUser);
router.post('/login', loginUser);

// Private route (protect runs FIRST -> checks JWT -> then runs getMe)
router.get('/me', protect, getMe);

export default router;