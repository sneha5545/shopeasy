import mongoose from 'mongoose';

// Blueprint (Schema) for product categories (e.g., Mobiles, Fashion, Shoes)
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please enter a category name'],
      unique: true, // Prevent duplicate categories like two "Mobiles"
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      unique: true,
      lowercase: true, // Always store URL-friendly lowercase text
      trim: true,
    },
    image: {
      type: String,
      default: '', // Optional category thumbnail URL
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

const Category = mongoose.model('Category', categorySchema);

export default Category;