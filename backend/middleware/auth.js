const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user still exists and is active
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    if (user.status !== 'active') {
      return res.status(401).json({ message: 'Account is suspended or banned' });
    }
    
    // Check if account is locked
    const isLocked = await user.isAccountLocked();
    if (isLocked) {
      return res.status(423).json({ message: 'Account is temporarily locked due to failed login attempts' });
    }
    
    req.user = user;
    req.userId = user.id;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    
    console.error('Auth middleware error:', error);
    return res.status(500).json({ message: 'Authentication error' });
  }
};

const generateToken = (user) => {
  const payload = {
    userId: user.id,
    username: user.username,
    email: user.email
  };
  
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

const generateRefreshToken = (user) => {
  const payload = {
    userId: user.id,
    type: 'refresh'
  };
  
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type');
    }
    
    return decoded;
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
};

const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);
      
      if (user && user.status === 'active') {
        req.user = user;
        req.userId = user.id;
      }
    } catch (error) {
      // Token is invalid, but we continue without authentication
      console.log('Optional auth failed:', error.message);
    }
  }
  
  next();
};

// Middleware to check if user has sufficient balance
const checkBalance = (minAmount = 0) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const requiredAmount = req.body.amount || minAmount;
    
    if (req.user.balance < requiredAmount) {
      return res.status(400).json({ 
        message: 'Insufficient balance',
        currentBalance: req.user.balance,
        requiredAmount: requiredAmount
      });
    }
    
    next();
  };
};

// Middleware to validate bet placement
const validateBetPlacement = async (req, res, next) => {
  const { eventId, oddsId, betAmount } = req.body;
  
  if (!eventId || !oddsId || !betAmount) {
    return res.status(400).json({ 
      message: 'Event ID, Odds ID, and bet amount are required' 
    });
  }
  
  if (betAmount <= 0) {
    return res.status(400).json({ message: 'Bet amount must be positive' });
  }
  
  if (betAmount < 1) {
    return res.status(400).json({ message: 'Minimum bet amount is €1' });
  }
  
  if (betAmount > 10000) {
    return res.status(400).json({ message: 'Maximum bet amount is €10,000' });
  }
  
  if (req.user.balance < betAmount) {
    return res.status(400).json({ 
      message: 'Insufficient balance',
      currentBalance: req.user.balance,
      requiredAmount: betAmount
    });
  }
  
  next();
};

// Admin role check
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  
  next();
};

module.exports = {
  authenticateToken,
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
  optionalAuth,
  checkBalance,
  validateBetPlacement,
  requireAdmin
};