import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { calculateCouponDiscount } from './couponController.js';
import { sendOrderConfirmationEmail } from '../utils/sendEmail.js';

// @desc    Place a new order from the user's cart
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res, next) => {
  const deductedItems = [];

  try {
    const { shippingAddress, paymentMethod = 'COD', couponCode } = req.body;

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.addressLine ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.postalCode
    ) {
      res.status(400);
      throw new Error('Please fill in all shipping address fields');
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty');
    }

    const validItems = cart.items.filter((item) => item.product !== null);
    if (validItems.length === 0) {
      res.status(400);
      throw new Error('Your cart has no available products');
    }

    const previewItemsPrice = validItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    let discountPrice = 0;
    if (couponCode && couponCode.trim() !== '') {
      try {
        const couponResult = await calculateCouponDiscount(
          couponCode,
          previewItemsPrice
        );
        discountPrice = couponResult.discountPrice;
      } catch (err) {
        res.status(400);
        throw err;
      }
    }

    const orderItems = [];
    let itemsPrice = 0;

    for (const item of validItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product._id,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity },
        },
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
          `Sorry, "${item.product.name}" does not have enough stock left`
        );
      }

      deductedItems.push({
        productId: item.product._id,
        quantity: item.quantity,
      });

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
      paymentMethod,
      itemsPrice,
      shippingPrice,
      discountPrice,
      totalPrice,
    });

    cart.items = [];
    await cart.save();

    // Fail-soft email: order succeeds even if email server has a temporary issue
    try {
      await sendOrderConfirmationEmail(order, req.user);
    } catch (emailErr) {
      console.error('Order confirmation email failed:', emailErr.message);
    }

    res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's own order history
// @route   GET /api/orders/my
// @access  Private
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const isOwner = order.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders across the store
// @route   GET /api/orders
// @access  Private/Admin
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    const totalRevenue = orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalPrice, 0);

    res.status(200).json({
      success: true,
      count: orders.length,
      totalRevenue,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    const allowedStatuses = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowedStatuses.includes(orderStatus)) {
      res.status(400);
      throw new Error('Invalid order status');
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (order.orderStatus === 'Cancelled') {
      res.status(400);
      throw new Error('Cancelled orders cannot be updated');
    }

    if (orderStatus === 'Cancelled') {
      for (const item of order.orderItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        });
      }
    }

    order.orderStatus = orderStatus;
    if (orderStatus === 'Delivered') {
      order.deliveredAt = Date.now();
      if (order.paymentMethod === 'COD' && !order.isPaid) {
        order.isPaid = true;
        order.paidAt = Date.now();
      }
    }

    const updatedOrder = await order.save();
    res.status(200).json({ success: true, order: updatedOrder });
  } catch (error) {
    next(error);
  }
};