import mongoose from 'mongoose';

// Blueprint (Schema) for every product sold on ShopEasy
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please enter product name'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please enter product description'],
    },
    brand: {
      type: String,
      required: [true, 'Please enter brand name'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Please enter product price'],
      min: [0, 'Price cannot be negative'],
    },
    // Relationship: links each product to one Category document
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please select a product category'],
    },
    // A product can have multiple photos (stored on Cloudinary)
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        public_id: {
          type: String,
          default: '',
        },
      },
    ],
    stock: {
      type: Number,
      required: [true, 'Please enter stock quantity'],
      min: [0, 'Stock cannot be negative'], // Prevents negative inventory
      default: 0,
    },
    rating: {
      type: Number,
      default: 0, // Average star rating (e.g., 4.5)
    },
    numReviews: {
      type: Number,
      default: 0, // Total number of customer reviews
    },
    // Relationship: tracks which Admin user created this product
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

const Product = mongoose.model('Product', productSchema);

export default Product;