const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateToken, generateRefreshToken, verifyRefreshToken } = require('../middleware/auth');
const { validateRegistration, validateLogin } = require('../middleware/validation');
const { db } = require('../config/database');

const router = express.Router();

// Register new user
router.post('/register', validateRegistration, async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, phone, dateOfBirth } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ message: 'Un usuario con este email ya existe' });
    }
    
    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      return res.status(409).json({ message: 'El nombre de usuario ya está ocupado' });
    }
    
    // Create new user
    const user = await User.create({
      username,
      email,
      password,
      firstName,
      lastName,
      phone,
      dateOfBirth
    });
    
    // Generate tokens
    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user);
    
    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      user: user.toJSON(),
      token,
      refreshToken
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.message.includes('already exists')) {
      return res.status(409).json({ message: error.message });
    }
    
    res.status(500).json({ 
      message: 'Registration failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Login user
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // Check if account is locked
    const isLocked = await user.isAccountLocked();
    if (isLocked) {
      return res.status(423).json({ 
        message: 'Account is temporarily locked due to failed login attempts. Please try again later.' 
      });
    }
    
    // Check if user is active
    if (user.status !== 'active') {
      return res.status(401).json({ message: 'Account is suspended or banned' });
    }
    
    // Get user's password hash
    const userQuery = await db.query('SELECT password_hash FROM users WHERE id = ?', [user.id]);
    const passwordHash = userQuery[0].password_hash;
    
    // Validate password
    const isValidPassword = await User.validatePassword(password, passwordHash);
    
    if (!isValidPassword) {
      // Increment failed login attempts
      await user.incrementFailedLogin();
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // Update last login and reset failed attempts
    await user.updateLastLogin();
    
    // Generate tokens
    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user);
    
    res.json({
      message: 'Login successful',
      user: user.toJSON(),
      token,
      refreshToken
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      message: 'Login failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Refresh token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token required' });
    }
    
    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);
    
    // Get user
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    if (user.status !== 'active') {
      return res.status(401).json({ message: 'Account is suspended or banned' });
    }
    
    // Generate new tokens
    const newToken = generateToken(user);
    const newRefreshToken = generateRefreshToken(user);
    
    res.json({
      token: newToken,
      refreshToken: newRefreshToken,
      user: user.toJSON()
    });
    
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({ message: 'Invalid refresh token' });
  }
});

// Logout (invalidate tokens - in a real app, you'd maintain a blacklist)
router.post('/logout', async (req, res) => {
  try {
    // In a production app, you would:
    // 1. Add the token to a blacklist/revoked tokens list
    // 2. Store it in Redis with TTL equal to token expiration
    // 3. Check blacklist in auth middleware
    
    res.json({ message: 'Logout successful' });
    
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Logout failed' });
  }
});

// Forgot password (simplified - in real app, send email with reset link)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    const user = await User.findByEmail(email);
    if (!user) {
      // Don't reveal if user exists or not
      return res.json({ message: 'If the email exists, a password reset link will be sent.' });
    }
    
    // In a real application, you would:
    // 1. Generate a secure random token
    // 2. Store it with expiration time
    // 3. Send email with reset link
    // 4. Allow user to reset password with the token
    
    console.log(`Password reset requested for user: ${user.email}`);
    
    res.json({ message: 'If the email exists, a password reset link will be sent.' });
    
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Password reset request failed' });
  }
});

// Verify email (simplified)
router.get('/verify-email/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    // In a real application, you would:
    // 1. Verify the token
    // 2. Find user by verification token
    // 3. Mark email as verified
    // 4. Invalidate the verification token
    
    res.json({ message: 'Email verification endpoint - implementation needed' });
    
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ message: 'Email verification failed' });
  }
});

module.exports = router;
