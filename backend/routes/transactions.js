const express = require('express');
const { db } = require('../config/database');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const { validatePagination } = require('../middleware/validation');

const router = express.Router();

// Get transaction history with detailed information
router.get('/', authenticateToken, validatePagination, async (req, res) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { type, status, startDate, endDate } = req.query;
    const userId = req.userId;
    
    let query = `
      SELECT t.*, 
             CASE 
               WHEN t.related_bet_id IS NOT NULL THEN 
                 (SELECT CONCAT(e.event_name, ' - ', o.outcome_name) 
                  FROM bets b 
                  JOIN events e ON b.event_id = e.id 
                  JOIN odds o ON b.odds_id = o.id 
                  WHERE b.id = t.related_bet_id)
               ELSE NULL 
             END as bet_details
      FROM transactions t
      WHERE t.user_id = ?
    `;
    
    const params = [userId];
    
    // Filter by transaction type
    if (type && ['deposit', 'withdrawal', 'bet_place', 'bet_win', 'bet_refund'].includes(type)) {
      query += ' AND t.transaction_type = ?';
      params.push(type);
    }
    
    // Filter by status
    if (status && ['pending', 'completed', 'failed', 'cancelled'].includes(status)) {
      query += ' AND t.status = ?';
      params.push(status);
    }
    
    // Filter by date range
    if (startDate) {
      query += ' AND DATE(t.created_at) >= ?';
      params.push(startDate);
    }
    
    if (endDate) {
      query += ' AND DATE(t.created_at) <= ?';
      params.push(endDate);
    }
    
    query += ' ORDER BY t.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    
    const transactions = await db.query(query, params);
    
    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM transactions WHERE user_id = ?';
    const countParams = [userId];
    
    if (type && ['deposit', 'withdrawal', 'bet_place', 'bet_win', 'bet_refund'].includes(type)) {
      countQuery += ' AND transaction_type = ?';
      countParams.push(type);
    }
    
    if (status && ['pending', 'completed', 'failed', 'cancelled'].includes(status)) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }
    
    if (startDate) {
      countQuery += ' AND DATE(created_at) >= ?';
      countParams.push(startDate);
    }
    
    if (endDate) {
      countQuery += ' AND DATE(created_at) <= ?';
      countParams.push(endDate);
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

// Get transaction statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;
    const { period = '30' } = req.query; // days
    
    const query = `
      SELECT 
        transaction_type,
        COUNT(*) as count,
        SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END) as total_credit,
        SUM(CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END) as total_debit,
        AVG(ABS(amount)) as average_amount
      FROM transactions 
      WHERE user_id = ? 
        AND status = 'completed'
        AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY transaction_type
    `;
    
    const stats = await db.query(query, [userId, parseInt(period)]);
    
    // Get balance history for the period
    const balanceHistoryQuery = `
      SELECT 
        DATE(created_at) as date,
        MAX(balance_after) as end_of_day_balance,
        MIN(balance_after) as min_balance,
        MAX(balance_after) as max_balance
      FROM transactions 
      WHERE user_id = ? 
        AND status = 'completed'
        AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `;
    
    const balanceHistory = await db.query(balanceHistoryQuery, [userId, parseInt(period)]);
    
    // Calculate totals
    const totals = stats.reduce((acc, stat) => {
      acc.totalTransactions += parseInt(stat.count);
      acc.totalCredit += parseFloat(stat.total_credit);
      acc.totalDebit += parseFloat(stat.total_debit);
      return acc;
    }, {
      totalTransactions: 0,
      totalCredit: 0,
      totalDebit: 0
    });
    
    totals.netChange = totals.totalCredit - totals.totalDebit;
    
    res.json({
      stats: {
        period: parseInt(period),
        byType: stats,
        totals,
        balanceHistory
      }
    });
    
  } catch (error) {
    console.error('Get transaction stats error:', error);
    res.status(500).json({ message: 'Failed to get transaction statistics' });
  }
});

// Get transaction details
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const transactionId = req.params.id;
    const userId = req.userId;
    
    const query = `
      SELECT t.*,
             CASE 
               WHEN t.related_bet_id IS NOT NULL THEN 
                 JSON_OBJECT(
                   'bet_id', b.id,
                   'event_name', e.event_name,
                   'event_date', e.event_date,
                   'outcome_selected', b.outcome_selected,
                   'bet_amount', b.bet_amount,
                   'odds_at_bet', b.odds_at_bet,
                   'bet_status', b.status
                 )
               ELSE NULL 
             END as bet_details
      FROM transactions t
      LEFT JOIN bets b ON t.related_bet_id = b.id
      LEFT JOIN events e ON b.event_id = e.id
      WHERE t.id = ? AND t.user_id = ?
    `;
    
    const transactions = await db.query(query, [transactionId, userId]);
    
    if (transactions.length === 0) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    const transaction = transactions[0];
    
    // Parse bet_details JSON if it exists
    if (transaction.bet_details) {
      try {
        transaction.bet_details = JSON.parse(transaction.bet_details);
      } catch (error) {
        console.error('Error parsing bet details JSON:', error);
        transaction.bet_details = null;
      }
    }
    
    res.json({ transaction });
    
  } catch (error) {
    console.error('Get transaction details error:', error);
    res.status(500).json({ message: 'Failed to get transaction details' });
  }
});

// Export transactions (CSV format)
router.get('/export/csv', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;
    const { startDate, endDate, type } = req.query;
    
    let query = `
      SELECT 
        t.id,
        t.transaction_type,
        t.amount,
        t.balance_after,
        t.description,
        t.reference_id,
        t.status,
        t.created_at,
        t.processed_at
      FROM transactions t
      WHERE t.user_id = ?
    `;
    
    const params = [userId];
    
    if (type && ['deposit', 'withdrawal', 'bet_place', 'bet_win', 'bet_refund'].includes(type)) {
      query += ' AND t.transaction_type = ?';
      params.push(type);
    }
    
    if (startDate) {
      query += ' AND DATE(t.created_at) >= ?';
      params.push(startDate);
    }
    
    if (endDate) {
      query += ' AND DATE(t.created_at) <= ?';
      params.push(endDate);
    }
    
    query += ' ORDER BY t.created_at DESC';
    
    const transactions = await db.query(query, params);
    
    // Generate CSV content
    const csvHeader = 'ID,Type,Amount,Balance After,Description,Reference,Status,Created At,Processed At\n';
    const csvRows = transactions.map(t => {
      return [
        t.id,
        t.transaction_type,
        t.amount,
        t.balance_after,
        `"${(t.description || '').replace(/"/g, '""')}"`,
        t.reference_id || '',
        t.status,
        new Date(t.created_at).toISOString(),
        t.processed_at ? new Date(t.processed_at).toISOString() : ''
      ].join(',');
    }).join('\n');
    
    const csvContent = csvHeader + csvRows;
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="transactions.csv"');
    res.send(csvContent);
    
  } catch (error) {
    console.error('Export transactions error:', error);
    res.status(500).json({ message: 'Failed to export transactions' });
  }
});

// Get monthly summary
router.get('/summary/monthly', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;
    const { year = new Date().getFullYear() } = req.query;
    
    const query = `
      SELECT 
        MONTH(created_at) as month,
        YEAR(created_at) as year,
        transaction_type,
        COUNT(*) as count,
        SUM(amount) as total_amount
      FROM transactions 
      WHERE user_id = ? 
        AND YEAR(created_at) = ?
        AND status = 'completed'
      GROUP BY YEAR(created_at), MONTH(created_at), transaction_type
      ORDER BY month, transaction_type
    `;
    
    const monthlySummary = await db.query(query, [userId, year]);
    
    // Organize data by month
    const summaryByMonth = {};
    
    for (let month = 1; month <= 12; month++) {
      summaryByMonth[month] = {
        month,
        deposit: { count: 0, amount: 0 },
        withdrawal: { count: 0, amount: 0 },
        bet_place: { count: 0, amount: 0 },
        bet_win: { count: 0, amount: 0 },
        bet_refund: { count: 0, amount: 0 }
      };
    }
    
    monthlySummary.forEach(row => {
      const month = row.month;
      const type = row.transaction_type;
      
      if (summaryByMonth[month] && summaryByMonth[month][type]) {
        summaryByMonth[month][type] = {
          count: parseInt(row.count),
          amount: parseFloat(row.total_amount)
        };
      }
    });
    
    res.json({
      year: parseInt(year),
      monthlySummary: Object.values(summaryByMonth)
    });
    
  } catch (error) {
    console.error('Get monthly summary error:', error);
    res.status(500).json({ message: 'Failed to get monthly summary' });
  }
});

module.exports = router;