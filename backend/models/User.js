const { db } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  constructor(data) {
    this.id = data.id;
    this.username = data.username;
    this.email = data.email;
    this.firstName = data.first_name;
    this.lastName = data.last_name;
    this.phone = data.phone;
    this.dateOfBirth = data.date_of_birth;
    this.balance = parseFloat(data.balance) || 0;
    this.status = data.status;
    this.emailVerified = data.email_verified;
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
    this.lastLogin = data.last_login;
  }

  static async create(userData) {
    const { username, email, password, firstName, lastName, phone, dateOfBirth } = userData;
    
    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    const query = `
      INSERT INTO users (username, email, password_hash, first_name, last_name, phone, date_of_birth)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    try {
      const result = await db.query(query, [
        username, email, passwordHash, firstName, lastName, phone || null, dateOfBirth
      ]);
      
      return await User.findById(result.insertId);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        if (error.message.includes('username')) {
          throw new Error('El nombre de usuario ya existe');
        } else if (error.message.includes('email')) {
          throw new Error('El email ya está registrado');
        }
      }
      throw error;
    }
  }

  static async findById(id) {
    const query = 'SELECT * FROM users WHERE id = ?';
    const users = await db.query(query, [id]);
    
    if (users.length === 0) {
      return null;
    }
    
    return new User(users[0]);
  }

  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ?';
    const users = await db.query(query, [email]);
    
    if (users.length === 0) {
      return null;
    }
    
    return new User(users[0]);
  }

  static async findByUsername(username) {
    const query = 'SELECT * FROM users WHERE username = ?';
    const users = await db.query(query, [username]);
    
    if (users.length === 0) {
      return null;
    }
    
    return new User(users[0]);
  }

  static async validatePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  async updateBalance(amount, transactionType = 'manual') {
    const query = `
      UPDATE users 
      SET balance = balance + ?, updated_at = NOW() 
      WHERE id = ?
    `;
    
    await db.query(query, [amount, this.id]);
    
    // Log transaction
    await this.logTransaction(transactionType, amount);
    
    // Update local balance
    this.balance += amount;
    
    return this.balance;
  }

  async logTransaction(type, amount, description = null, referenceId = null) {
    const query = `
      INSERT INTO transactions (user_id, transaction_type, amount, balance_after, description, reference_id, status)
      VALUES (?, ?, ?, ?, ?, ?, 'completed')
    `;
    
    await db.query(query, [
      this.id, 
      type, 
      amount, 
      this.balance + amount,
      description,
      referenceId
    ]);
  }

  async getTransactionHistory(limit = 50, offset = 0) {
    const query = `
      SELECT * FROM transactions 
      WHERE user_id = ? 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `;
    
    return await db.query(query, [this.id, limit, offset]);
  }

  async getBettingHistory(limit = 50, offset = 0) {
    const query = `
      SELECT b.*, e.event_name, e.event_date, t1.name as home_team, t2.name as away_team
      FROM bets b
      JOIN events e ON b.event_id = e.id
      LEFT JOIN teams t1 ON e.home_team_id = t1.id
      LEFT JOIN teams t2 ON e.away_team_id = t2.id
      WHERE b.user_id = ?
      ORDER BY b.placed_at DESC
      LIMIT ? OFFSET ?
    `;
    
    return await db.query(query, [this.id, limit, offset]);
  }

  async updateLastLogin() {
    const query = `
      UPDATE users 
      SET last_login = NOW(), failed_login_attempts = 0, account_locked_until = NULL 
      WHERE id = ?
    `;
    
    await db.query(query, [this.id]);
  }

  async incrementFailedLogin() {
    const query = `
      UPDATE users 
      SET failed_login_attempts = failed_login_attempts + 1,
          account_locked_until = CASE 
            WHEN failed_login_attempts >= 4 THEN DATE_ADD(NOW(), INTERVAL 30 MINUTE)
            ELSE account_locked_until
          END
      WHERE id = ?
    `;
    
    await db.query(query, [this.id]);
  }

  async isAccountLocked() {
    const query = 'SELECT account_locked_until FROM users WHERE id = ?';
    const result = await db.query(query, [this.id]);
    
    if (result.length === 0) return false;
    
    const lockedUntil = result[0].account_locked_until;
    if (!lockedUntil) return false;
    
    return new Date(lockedUntil) > new Date();
  }

  async getNotifications(unreadOnly = false, limit = 50) {
    let query = `
      SELECT * FROM notifications 
      WHERE user_id = ?
    `;
    
    const params = [this.id];
    
    if (unreadOnly) {
      query += ' AND is_read = FALSE';
    }
    
    query += ' ORDER BY created_at DESC LIMIT ?';
    params.push(limit);
    
    return await db.query(query, params);
  }

  async markNotificationAsRead(notificationId) {
    const query = `
      UPDATE notifications 
      SET is_read = TRUE 
      WHERE id = ? AND user_id = ?
    `;
    
    await db.query(query, [notificationId, this.id]);
  }

  toJSON() {
    return {
      id: this.id,
      username: this.username,
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      phone: this.phone,
      dateOfBirth: this.dateOfBirth,
      balance: this.balance,
      status: this.status,
      emailVerified: this.emailVerified,
      createdAt: this.createdAt,
      lastLogin: this.lastLogin
    };
  }
}

module.exports = User;