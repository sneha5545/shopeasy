import cloudinary from '../config/cloudinary.js';

// Helper function to stream a memory buffer directly to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'shopeasy/products' }, // Organizes images inside a folder in Cloudinary
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

// @desc    Upload a product image to Cloudinary
// @route   POST /api/upload
// @access  Private/Admin
export const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please select an image file to upload');
    }

    const result = await uploadToCloudinary(req.file.buffer);

    res.status(200).json({
      success: true,
      image: {
        url: result.secure_url, // HTTPS image link
        public_id: result.public_id, // ID used later if we want to delete it
      },
    });
  } catch (error) {
    next(error);
  }
};