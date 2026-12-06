import mongoose from 'mongoose';

// Sub-schema for a single item inside the shopping cart
const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
      default: 1,
    },
  },
  { _id: false } // No separate ID needed for each sub-item row
);

// Blueprint (Schema) for a user's entire shopping cart
const cartSchema = new mongoose.Schema(
  {
    // Each user gets ONE cart (unique: true)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

const Cart = mongoose.model('Cart', cartSchema);

export default Cart;