const express = require('express');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const { validateTransaction, validatePagination } = require('../middleware/validation');
const { db } = require('../config/database');

const router = express.Router();

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    // Refresh user data from database to get latest balance
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({
      user: user.toJSON()
    });
    
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to get user profile' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body;
    const userId = req.userId;
    
    // Validate input
    const errors = [];
    
    if (firstName && (firstName.length < 2 || firstName.length > 50)) {
      errors.push({ field: 'firstName', message: 'First name must be between 2 and 50 characters' });
    }
    
    if (lastName && (lastName.length < 2 || lastName.length > 50)) {
      errors.push({ field: 'lastName', message: 'Last name must be between 2 and 50 characters' });
    }
    
    if (phone && !/^\+?[\d\s\-\(\)]{10,20}$/.test(phone)) {
      errors.push({ field: 'phone', message: 'Please provide a valid phone number' });
    }
    
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation error', errors });
    }
    
    // Update user profile
    const updateFields = [];
    const updateValues = [];
    
    if (firstName) {
      updateFields.push('first_name = ?');
      updateValues.push(firstName);
    }
    
    if (lastName) {
      updateFields.push('last_name = ?');
      updateValues.push(lastName);
    }
    
    if (phone) {
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }
    
    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }
    
    updateFields.push('updated_at = NOW()');
    updateValues.push(userId);
    
    const query = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;
    await User.db.query(query, updateValues);
    
    // Get updated user data
    const updatedUser = await User.findById(userId);
    
    res.json({
      message: 'Profile updated successfully',
      user: updatedUser.toJSON()
    });
    
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// Get user balance
router.get('/balance', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    res.json({
      balance: user.balance,
      lastUpdated: user.updatedAt
    });
    
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ message: 'Failed to get balance' });
  }
});

// Deposit funds (simulated)
router.post('/deposit', authenticateToken, validateTransaction, async (req, res) => {
  try {
    const { amount } = req.body;
    const user = req.user;
    
    if (req.body.type !== 'deposit') {
      return res.status(400).json({ message: 'Invalid transaction type for deposit' });
    }
    
    const depositAmount = parseFloat(amount);
    
    // Simulate payment processing (in real app, integrate with payment gateway)
    const paymentReference = `DEP_${Date.now()}_${user.id}`;
    
    // Update balance and log transaction
    await user.updateBalance(depositAmount, 'deposit');
    await user.logTransaction('deposit', depositAmount, 'Simulated deposit', paymentReference);
    
    // Get updated user data
    const updatedUser = await User.findById(user.id);
    
    res.json({
      message: 'Deposit successful',
      amount: depositAmount,
      newBalance: updatedUser.balance,
      reference: paymentReference
    });
    
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({ message: 'Deposit failed' });
  }
});

// Withdraw funds (simulated)
router.post('/withdraw', authenticateToken, validateTransaction, async (req, res) => {
  try {
    const { amount } = req.body;
    const user = req.user;
    
    if (req.body.type !== 'withdrawal') {
      return res.status(400).json({ message: 'Invalid transaction type for withdrawal' });
    }
    
    const withdrawAmount = parseFloat(amount);
    
    // Check if user has sufficient balance
    if (user.balance < withdrawAmount) {
      return res.status(400).json({
        message: 'Insufficient balance',
        currentBalance: user.balance,
        requestedAmount: withdrawAmount
      });
    }
    
    // Minimum withdrawal amount
    if (withdrawAmount < 10) {
      return res.status(400).json({ message: 'Minimum withdrawal amount is €10' });
    }
    
    // Simulate withdrawal processing
    const withdrawalReference = `WD_${Date.now()}_${user.id}`;
    
    // Update balance and log transaction
    await user.updateBalance(-withdrawAmount, 'withdrawal');
    await user.logTransaction('withdrawal', -withdrawAmount, 'Simulated withdrawal', withdrawalReference);
    
    // Get updated user data
    const updatedUser = await User.findById(user.id);
    
    res.json({
      message: 'Withdrawal request submitted',
      amount: withdrawAmount,
      newBalance: updatedUser.balance,
      reference: withdrawalReference,
      note: 'Withdrawal will be processed within 1-3 business days'
    });
    
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({ message: 'Withdrawal failed' });
  }
});

// Get transaction history
router.get('/transactions', authenticateToken, validatePagination, async (req, res) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { type } = req.query;
    
    let query = `
      SELECT * FROM transactions 
      WHERE user_id = ?
    `;
    
    const params = [req.userId];
    
    if (type && ['deposit', 'withdrawal', 'bet_place', 'bet_win', 'bet_refund'].includes(type)) {
      query += ' AND transaction_type = ?';
      params.push(type);
    }
    
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    
    const transactions = await db.query(query, params);
    
    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM transactions WHERE user_id = ?';
    const countParams = [req.userId];
    
    if (type && ['deposit', 'withdrawal', 'bet_place', 'bet_win', 'bet_refund'].includes(type)) {
      countQuery += ' AND transaction_type = ?';
      countParams.push(type);
    }
    
    const countResult = await db.query(countQuery, countParams);
    const total = countResult[0].total;
    
    res.json({
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: offset + limit < total,
        hasPrevPage: page > 1
      }
    });
    
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Failed to get transaction history' });
  }
});

// Get betting history
router.get('/bets', authenticateToken, validatePagination, async (req, res) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { status } = req.query;
    
    let query = `
      SELECT b.*, e.event_name, e.event_date, e.status as event_status,
             t1.name as home_team, t2.name as away_team,
             o.outcome_name, o.odds_value
      FROM bets b
      JOIN events e ON b.event_id = e.id
      JOIN odds o ON b.odds_id = o.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      WHERE b.user_id = ?
    `;
    
    const params = [req.userId];
    
    if (status && ['pending', 'won', 'lost', 'cancelled', 'refunded'].includes(status)) {
      query += ' AND b.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY b.placed_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    
    const bets = await db.query(query, params);
    
    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM bets WHERE user_id = ?';
    const countParams = [req.userId];
    
    if (status && ['pending', 'won', 'lost', 'cancelled', 'refunded'].includes(status)) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }
    
    const countResult = await db.query(countQuery, countParams);
    const total = countResult[0].total;
    
    res.json({
      bets,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: offset + limit < total,
        hasPrevPage: page > 1
      }
    });
    
  } catch (error) {
    console.error('Get betting history error:', error);
    res.status(500).json({ message: 'Failed to get betting history' });
  }
});

// Get user notifications
router.get('/notifications', authenticateToken, validatePagination, async (req, res) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { unread } = req.query;
    
    const user = req.user;
    const unreadOnly = unread === 'true';
    
    const notifications = await user.getNotifications(unreadOnly, limit);
    
    res.json({
      notifications,
      pagination: {
        page,
        limit,
        hasNextPage: notifications.length === limit,
        hasPrevPage: page > 1
      }
    });
    
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Failed to get notifications' });
  }
});

// Mark notification as read
router.put('/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const notificationId = req.params.id;
    const user = req.user;
    
    await user.markNotificationAsRead(notificationId);
    
    res.json({ message: 'Notification marked as read' });
    
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ message: 'Failed to mark notification as read' });
  }
});

module.exports = router;