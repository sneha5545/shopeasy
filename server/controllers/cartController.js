import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

// Helper: fetches user's cart with product details & calculates subtotal on the server
const buildCartResponse = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate(
    'items.product',
    'name price images stock brand'
  );

  if (!cart) {
    return { items: [], totalItems: 0, subtotal: 0 };
  }

  // Filter out any product that an Admin might have deleted from the store
  const validItems = cart.items.filter((item) => item.product !== null);

  let totalItems = 0;
  let subtotal = 0;

  validItems.forEach((item) => {
    totalItems += item.quantity;
    subtotal += item.product.price * item.quantity;
  });

  return {
    items: validItems,
    totalItems,
    subtotal,
  };
};

// @desc    Get logged-in user's cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res, next) => {
  try {
    const cartData = await buildCartResponse(req.user._id);

    res.status(200).json({
      success: true,
      ...cartData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a product to cart (or increase quantity if already in cart)
// @route   POST /api/cart
// @access  Private
export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Number(quantity);

    if (!productId || !Number.isInteger(qty) || qty < 1) {
      res.status(400);
      throw new Error('Please provide a valid productId and quantity (at least 1)');
    }

    // 1. Check product exists and has enough stock
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (product.stock < 1) {
      res.status(400);
      throw new Error('Sorry, this product is currently out of stock');
    }

    // 2. Find existing cart or create a new empty one for this user
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    // 3. Check if product is already in the cart
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + qty;
      if (newQuantity > product.stock) {
        res.status(400);
        throw new Error(`Only ${product.stock} unit(s) available in stock`);
      }
      existingItem.quantity = newQuantity;
    } else {
      if (qty > product.stock) {
        res.status(400);
        throw new Error(`Only ${product.stock} unit(s) available in stock`);
      }
      cart.items.push({ product: productId, quantity: qty });
    }

    await cart.save();

    const cartData = await buildCartResponse(req.user._id);

    res.status(200).json({
      success: true,
      ...cartData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update quantity of one product in cart
// @route   PUT /api/cart/:productId
// @access  Private
export const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const qty = Number(req.body.quantity);

    if (!Number.isInteger(qty) || qty < 1) {
      res.status(400);
      throw new Error('Quantity must be at least 1');
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (qty > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} unit(s) available in stock`);
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) {
      res.status(404);
      throw new Error('Product not found in your cart');
    }

    item.quantity = qty;
    await cart.save();

    const cartData = await buildCartResponse(req.user._id);

    res.status(200).json({
      success: true,
      ...cartData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a product from cart
// @route   DELETE /api/cart/:productId
// @access  Private
export const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );
    await cart.save();

    const cartData = await buildCartResponse(req.user._id);

    res.status(200).json({
      success: true,
      ...cartData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear all items from cart
// @route   DELETE /api/cart
// @access  Private
export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }

    res.status(200).json({
      success: true,
      items: [],
      totalItems: 0,
      subtotal: 0,
    });
  } catch (error) {
    next(error);
  }
};