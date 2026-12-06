// Runs when a user requests a URL route that does not exist
export const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  res.status(404);
  next(error); // Forward this error to errorHandler below
};

// Central error handler: Express recognizes it by its 4 parameters (err, req, res, next)
export const errorHandler = (err, req, res, next) => {
  // If status is still 200 (OK), change it to 500 (Internal Server Error)
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';

  // Handle invalid MongoDB ObjectId cleanly (e.g., /api/products/123-fake-id)
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Resource not found';
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Show detailed error location ONLY during development; hide in production for security
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};