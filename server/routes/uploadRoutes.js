import express from 'express';
import multer from 'multer';
import { uploadImage } from '../controllers/uploadController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Store uploaded file briefly in RAM (no temporary files saved to disk)
const storage = multer.memoryStorage();

// Only allow image files (jpg, png, webp, etc.) up to 5MB
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
});

// POST /api/upload (field name must be "image")
router.post('/', protect, adminOnly, upload.single('image'), uploadImage);

export default router;