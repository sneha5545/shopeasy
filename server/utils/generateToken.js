import jwt from 'jsonwebtoken';

// Creates a digitally signed JWT "movie ticket" containing the user's ID
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId }, // Payload: the user's MongoDB ID stored inside the ticket
    process.env.JWT_SECRET, // Secret key used to stamp/sign the ticket
    {
      expiresIn: process.env.JWT_EXPIRE || '7d', // Ticket expires after 7 days
    }
  );
};

export default generateToken;