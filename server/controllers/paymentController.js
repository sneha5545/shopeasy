import crypto from 'crypto';
import Razorpay from 'razorpay';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { calculateCouponDiscount } from './couponController.js';
import { sendOrderConfirmationEmail } from '../utils/sendEmail.js';

const getRazorpayInstance = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay keys are not configured in server .env');
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// @desc    Step 1: Create a Razorpay order on server from user's cart
// @route   POST /api/payment/create-order
// @access  Private
export const createRazorpayOrder = async (req, res, next) => {
  try {
    const { couponCode } = req.body;

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty');
    }

    const validItems = cart.items.filter((item) => item.product !== null);
    if (validItems.length === 0) {
      res.status(400);
      throw new Error('No available products in cart');
    }

    for (const item of validItems) {
      if (item.product.stock < item.quantity) {
        res.status(400);
        throw new Error(`Sorry, "${item.product.name}" does not have enough stock left`);
      }
    }

    const itemsPrice = validItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    let discountPrice = 0;
    if (couponCode && couponCode.trim() !== '') {
      const couponResult = await calculateCouponDiscount(couponCode, itemsPrice);
      discountPrice = couponResult.discountPrice;
    }

    const shippingPrice = itemsPrice >= 499 ? 0 : 49;
    const totalPrice = Math.max(1, itemsPrice + shippingPrice - discountPrice);

    const razorpay = getRazorpayInstance();
    const rzpOrder = await razorpay.orders.create({
      amount: totalPrice * 100,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    });

    res.status(200).json({
      success: true,
      razorpayOrder: rzpOrder,
      totalPrice,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Step 2: Verify Razorpay signature & save paid order
// @route   POST /api/payment/verify
// @access  Private
export const verifyRazorpayPayment = async (req, res, next) => {
  const deductedItems = [];

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      shippingAddress,
      couponCode,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      res.status(400);
      throw new Error('Missing Razorpay payment details');
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      res.status(400);
      throw new Error('Payment verification failed: Invalid signature');
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Cart is empty');
    }

    const validItems = cart.items.filter((item) => item.product !== null);
    const previewItemsPrice = validItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    let discountPrice = 0;
    if (couponCode && couponCode.trim() !== '') {
      const couponResult = await calculateCouponDiscount(
        couponCode,
        previewItemsPrice
      );
      discountPrice = couponResult.discountPrice;
    }

    const orderItems = [];
    let itemsPrice = 0;

    for (const item of validItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { returnDocument: 'after' }
      );

      if (!updatedProduct) {
        for (const deducted of deductedItems) {
          await Product.findByIdAndUpdate(deducted.productId, {
            $inc: { stock: deducted.quantity },
          });
        }
        res.status(400);
        throw new Error(
          `Sorry, "${item.product.name}" ran out of stock during payment`
        );
      }

      deductedItems.push({ productId: item.product._id, quantity: item.quantity });
      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.images?.[0]?.url || '',
        price: updatedProduct.price,
        quantity: item.quantity,
      });
      itemsPrice += updatedProduct.price * item.quantity;
    }

    const shippingPrice = itemsPrice >= 499 ? 0 : 49;
    const totalPrice = Math.max(0, itemsPrice + shippingPrice - discountPrice);

    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod: 'Razorpay',
      paymentInfo: {
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      },
      isPaid: true,
      paidAt: Date.now(),
      itemsPrice,
      shippingPrice,
      discountPrice,
      totalPrice,
    });

    cart.items = [];
    await cart.save();

    try {
      await sendOrderConfirmationEmail(order, req.user);
    } catch (emailErr) {
      console.error('Order confirmation email failed:', emailErr.message);
    }

    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};