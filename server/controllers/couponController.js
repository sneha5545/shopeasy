import Coupon from '../models/Coupon.js';

// Shared helper to validate coupon & calculate discount
export const calculateCouponDiscount = async (code, itemsPrice) => {
  const coupon = await Coupon.findOne({
    code: code.toUpperCase().trim(),
    isActive: true,
  });

  if (!coupon) {
    throw new Error('Invalid or inactive coupon code');
  }

  if (new Date() > new Date(coupon.expiryDate)) {
    throw new Error('This coupon has expired');
  }

  if (itemsPrice < coupon.minOrderAmount) {
    throw new Error(
      `Minimum order amount of ₹${coupon.minOrderAmount} required for this coupon`
    );
  }

  const rawDiscount = Math.round((itemsPrice * coupon.discountPercent) / 100);
  const discountPrice = Math.min(rawDiscount, coupon.maxDiscount);

  return {
    code: coupon.code,
    discountPercent: coupon.discountPercent,
    discountPrice,
  };
};

// @desc    Validate & preview coupon discount on Checkout
// @route   POST /api/coupons/apply
// @access  Private
export const applyCoupon = async (req, res, next) => {
  try {
    const { code, itemsPrice } = req.body;
    if (!code || itemsPrice === undefined) {
      res.status(400);
      throw new Error('Coupon code and itemsPrice are required');
    }

    try {
      const result = await calculateCouponDiscount(code, Number(itemsPrice));
      res.status(200).json({ success: true, ...result });
    } catch (err) {
      res.status(400);
      throw err;
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new coupon
// @route   POST /api/coupons
// @access  Private/Admin
export const createCoupon = async (req, res, next) => {
  try {
    const { code, discountPercent, minOrderAmount, maxDiscount, expiryDate } = req.body;

    if (!code || !discountPercent || !expiryDate) {
      res.status(400);
      throw new Error('Code, discountPercent, and expiryDate are required');
    }

    const exists = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (exists) {
      res.status(400);
      throw new Error('Coupon code already exists');
    }

    const coupon = await Coupon.create({
      code,
      discountPercent: Number(discountPercent),
      minOrderAmount: Number(minOrderAmount) || 0,
      maxDiscount: Number(maxDiscount) || 2000,
      expiryDate,
    });

    res.status(201).json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all coupons
// @route   GET /api/coupons
// @access  Private/Admin
export const getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, coupons });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a coupon
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
export const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      res.status(404);
      throw new Error('Coupon not found');
    }
    await coupon.deleteOne();
    res.status(200).json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    next(error);
  }
};