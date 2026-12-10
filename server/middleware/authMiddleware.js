import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// 1. Protect middleware: verifies the user's JWT token
export const protect = async (req, res, next) => {
  try {
    let token;

    // Tokens are sent in the header like: "Bearer eyJhbGci..."
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      // Split by space and take the 2nd item (the actual token string)
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      res.status(401); // 401 = Unauthorized (no token)
      throw new Error('Not authorized, no token provided');
    }

    // Check if token is genuine and not expired using our JWT_SECRET stamp
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user in MongoDB (password is hidden by default) and attach to req.user
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      res.status(401);
      throw new Error('Not authorized, user no longer exists');
    }

    next(); // Ticket is valid! Allow request to reach the route controller
  } catch (error) {
    if (res.statusCode === 200) {
      res.status(401);
    }
    next(error);
  }
};

// 2. Admin middleware: must be placed AFTER protect!
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next(); // User is an admin -> allow!
  } else {
    res.status(403); // 403 = Forbidden (logged in, but lacks admin role)
    next(new Error('Access denied: Admins only'));
  }
};