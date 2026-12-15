import User from '../models/User.js';
import Product from '../models/Product.js';

// @desc    Get logged-in user's wishlisted products
// @route   GET /api/wishlist
// @access  Private
export const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'category', select: 'name slug' },
    });

    const products = (user.wishlist || []).filter((p) => p !== null);

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle a product in or out of user's wishlist
// @route   POST /api/wishlist/:productId
// @access  Private
export const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => id.toString() === productId);

    const updateQuery = exists
      ? { $pull: { wishlist: productId } }
      : { $addToSet: { wishlist: productId } };

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updateQuery, {
      returnDocument: 'after',
    });

    res.status(200).json({
      success: true,
      wishlisted: !exists,
      wishlistIds: updatedUser.wishlist,
    });
  } catch (error) {
    next(error);
  }
};