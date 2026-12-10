import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Blueprint (Schema) for every user account in ShopEasy
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please enter your name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please enter your email'],
      unique: true, // No two accounts can share the same email
      lowercase: true, // Automatically converts "Sneha@Gmail.com" -> "sneha@gmail.com"
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Please enter a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never send password back automatically in database queries
    },
    role: {
      type: String,
      enum: ['user', 'admin'], // Only these two values are allowed
      default: 'user', // Every new signup starts as a normal customer
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt dates
  }
);

// Automatically hash the password BEFORE saving the user to MongoDB
userSchema.pre('save', async function () {
  // Only hash if the password was newly created or changed
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10); // Generate random salt (10 rounds = strong & fast)
  this.password = await bcrypt.hash(this.password, salt);
});

// Helper method to verify login password against the stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create and export the 'User' model (MongoDB will store it in a 'users' collection)
const User = mongoose.model('User', userSchema);

export default User;