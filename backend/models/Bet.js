const { db } = require('../config/database');

class Bet {
  constructor(data) {
    this.id = data.id;
    this.userId = data.user_id;
    this.eventId = data.event_id;
    this.oddsId = data.odds_id;
    this.betAmount = parseFloat(data.bet_amount);
    this.potentialPayout = parseFloat(data.potential_payout);
    this.oddsAtBet = parseFloat(data.odds_at_bet);
    this.betType = data.bet_type;
    this.outcomeSelected = data.outcome_selected;
    this.status = data.status;
    this.placedAt = data.placed_at;
    this.settledAt = data.settled_at;
    this.payoutAmount = parseFloat(data.payout_amount) || 0;
  }

  static async create(betData) {
    const { 
      userId, 
      eventId, 
      oddsId, 
      betAmount, 
      potentialPayout, 
      oddsAtBet, 
      betType, 
      outcomeSelected 
    } = betData;
    
    // Start transaction to ensure data consistency
    const queries = [
      // Insert bet
      {
        sql: `
          INSERT INTO bets (user_id, event_id, odds_id, bet_amount, potential_payout, 
                           odds_at_bet, bet_type, outcome_selected, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
        `,
        params: [userId, eventId, oddsId, betAmount, potentialPayout, oddsAtBet, betType, outcomeSelected]
      },
      // Update user balance
      {
        sql: `UPDATE users SET balance = balance - ? WHERE id = ?`,
        params: [betAmount, userId]
      },
      // Log transaction
      {
        sql: `
          INSERT INTO transactions (user_id, transaction_type, amount, balance_after, description, status)
          SELECT ?, 'bet_place', ?, balance, CONCAT('Bet placed on event ID: ', ?), 'completed'
          FROM users WHERE id = ?
        `,
        params: [userId, -betAmount, eventId, userId]
      }
    ];
    
    try {
      const results = await db.transaction(queries);
      const betId = results[0].insertId;
      
      return await Bet.findById(betId);
    } catch (error) {
      throw new Error(`Failed to place bet: ${error.message}`);
    }
  }

  static async findById(id) {
    const query = `
      SELECT b.*, e.event_name, e.event_date, e.status as event_status,
             t1.name as home_team, t2.name as away_team,
             o.outcome_name, o.odds_value
      FROM bets b
      JOIN events e ON b.event_id = e.id
      JOIN odds o ON b.odds_id = o.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      WHERE b.id = ?
    `;
    
    const bets = await db.query(query, [id]);
    
    if (bets.length === 0) {
      return null;
    }
    
    return new Bet(bets[0]);
  }

  static async findByUser(userId, limit = 50, offset = 0) {
    const query = `
      SELECT b.*, e.event_name, e.event_date, e.status as event_status,
             t1.name as home_team, t2.name as away_team,
             o.outcome_name, o.odds_value
      FROM bets b
      JOIN events e ON b.event_id = e.id
      JOIN odds o ON b.odds_id = o.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      WHERE b.user_id = ?
      ORDER BY b.placed_at DESC
      LIMIT ? OFFSET ?
    `;
    
    const bets = await db.query(query, [userId, limit, offset]);
    return bets.map(bet => new Bet(bet));
  }

  static async findByEvent(eventId) {
    const query = `
      SELECT b.*, u.username
      FROM bets b
      JOIN users u ON b.user_id = u.id
      WHERE b.event_id = ?
      ORDER BY b.placed_at DESC
    `;
    
    const bets = await db.query(query, [eventId]);
    return bets.map(bet => new Bet(bet));
  }

  static async settleBetsForEvent(eventId, result) {
    // Get all pending bets for this event
    const betsToSettle = await db.query(
      'SELECT * FROM bets WHERE event_id = ? AND status = "pending"',
      [eventId]
    );
    
    const settlePromises = betsToSettle.map(async (betData) => {
      const bet = new Bet(betData);
      return await bet.settle(result);
    });
    
    return await Promise.all(settlePromises);
  }

  async settle(eventResult) {
    let newStatus = 'lost';
    let payoutAmount = 0;
    
    // Determine if bet won based on outcome and event result
    if (this.isWinningBet(eventResult)) {
      newStatus = 'won';
      payoutAmount = this.potentialPayout;
    }
    
    // Update bet status and payout
    const updateBetQuery = `
      UPDATE bets 
      SET status = ?, settled_at = NOW(), payout_amount = ?
      WHERE id = ?
    `;
    
    const queries = [
      {
        sql: updateBetQuery,
        params: [newStatus, payoutAmount, this.id]
      }
    ];
    
    // If bet won, update user balance and log transaction
    if (newStatus === 'won' && payoutAmount > 0) {
      queries.push(
        {
          sql: 'UPDATE users SET balance = balance + ? WHERE id = ?',
          params: [payoutAmount, this.userId]
        },
        {
          sql: `
            INSERT INTO transactions (user_id, transaction_type, amount, balance_after, 
                                    description, related_bet_id, status)
            SELECT ?, 'bet_win', ?, balance + ?, 
                   CONCAT('Winning payout for bet ID: ', ?), ?, 'completed'
            FROM users WHERE id = ?
          `,
          params: [this.userId, payoutAmount, payoutAmount, this.id, this.id, this.userId]
        }
      );
    }
    
    try {
      await db.transaction(queries);
      
      // Update local properties
      this.status = newStatus;
      this.payoutAmount = payoutAmount;
      this.settledAt = new Date();
      
      // Create notification for user
      await this.createSettlementNotification();
      
      return this;
    } catch (error) {
      throw new Error(`Failed to settle bet: ${error.message}`);
    }
  }

  isWinningBet(eventResult) {
    // Simplified winning logic - in real application, this would be more complex
    // based on different bet types and outcomes
    
    const outcomeMap = {
      'home_win': ['Home Win', '1', 'Home'],
      'away_win': ['Away Win', '2', 'Away'],
      'draw': ['Draw', 'X', 'Draw']
    };
    
    const winningOutcomes = outcomeMap[eventResult] || [];
    
    return winningOutcomes.some(outcome => 
      this.outcomeSelected.toLowerCase().includes(outcome.toLowerCase())
    );
  }

  async createSettlementNotification() {
    const title = this.status === 'won' ? 'Bet Won!' : 'Bet Lost';
    const message = this.status === 'won' 
      ? `Congratulations! Your bet won €${this.payoutAmount.toFixed(2)}`
      : `Your bet on ${this.outcomeSelected} did not win`;
    
    const query = `
      INSERT INTO notifications (user_id, title, message, type, related_bet_id)
      VALUES (?, ?, ?, 'bet_result', ?)
    `;
    
    await db.query(query, [this.userId, title, message, this.id]);
  }

  async cancel(reason = 'User cancelled') {
    if (this.status !== 'pending') {
      throw new Error('Can only cancel pending bets');
    }
    
    const queries = [
      // Update bet status
      {
        sql: 'UPDATE bets SET status = "cancelled", settled_at = NOW() WHERE id = ?',
        params: [this.id]
      },
      // Refund user balance
      {
        sql: 'UPDATE users SET balance = balance + ? WHERE id = ?',
        params: [this.betAmount, this.userId]
      },
      // Log refund transaction
      {
        sql: `
          INSERT INTO transactions (user_id, transaction_type, amount, balance_after, 
                                  description, related_bet_id, status)
          SELECT ?, 'bet_refund', ?, balance + ?, ?, ?, 'completed'
          FROM users WHERE id = ?
        `,
        params: [this.userId, this.betAmount, this.betAmount, reason, this.id, this.userId]
      }
    ];
    
    try {
      await db.transaction(queries);
      
      this.status = 'cancelled';
      this.settledAt = new Date();
      
      return this;
    } catch (error) {
      throw new Error(`Failed to cancel bet: ${error.message}`);
    }
  }

  static async getUserBetStats(userId) {
    const query = `
      SELECT 
        COUNT(*) as total_bets,
        COUNT(CASE WHEN status = 'won' THEN 1 END) as bets_won,
        COUNT(CASE WHEN status = 'lost' THEN 1 END) as bets_lost,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as bets_pending,
        COALESCE(SUM(CASE WHEN status = 'won' THEN payout_amount ELSE 0 END), 0) as total_winnings,
        COALESCE(SUM(bet_amount), 0) as total_wagered,
        COALESCE(AVG(bet_amount), 0) as avg_bet_amount
      FROM bets 
      WHERE user_id = ?
    `;
    
    const stats = await db.query(query, [userId]);
    return stats[0];
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      eventId: this.eventId,
      oddsId: this.oddsId,
      betAmount: this.betAmount,
      potentialPayout: this.potentialPayout,
      oddsAtBet: this.oddsAtBet,
      betType: this.betType,
      outcomeSelected: this.outcomeSelected,
      status: this.status,
      placedAt: this.placedAt,
      settledAt: this.settledAt,
      payoutAmount: this.payoutAmount
    };
  }
}

module.exports = Bet;