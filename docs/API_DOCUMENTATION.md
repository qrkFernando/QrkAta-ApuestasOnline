# API Documentation - SportsBet Pro

## Base URL
```
Development: http://localhost:5000/api
Production: https://api.sportsbet-pro.com/api
```

## Authentication
La API utiliza JWT (JSON Web Tokens) para autenticación. Incluir el token en el header de autorización:

```
Authorization: Bearer <token>
```

## Error Responses
Todas las respuestas de error siguen el formato estándar:

```json
{
  "message": "Error description",
  "errors": [
    {
      "field": "field_name",
      "message": "Specific field error"
    }
  ]
}
```

## Status Codes
- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Unprocessable Entity
- `423` - Locked (Account locked)
- `429` - Too Many Requests
- `500` - Internal Server Error

---

# Authentication Endpoints

## Register User
```http
POST /auth/register
```

### Request Body
```json
{
  "username": "string (3-30 chars, alphanumeric + underscore)",
  "email": "string (valid email)",
  "password": "string (min 8 chars, 1 upper, 1 lower, 1 number, 1 special)",
  "firstName": "string (2-50 chars)",
  "lastName": "string (2-50 chars)", 
  "phone": "string (optional, 10-15 digits)",
  "dateOfBirth": "string (YYYY-MM-DD, must be 18+)"
}
```

### Response
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "balance": 0.00,
    "status": "active",
    "emailVerified": false,
    "createdAt": "2024-01-01T10:00:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

## Login User
```http
POST /auth/login
```

### Request Body
```json
{
  "email": "string",
  "password": "string"
}
```

### Response
```json
{
  "message": "Login successful",
  "user": { /* User object */ },
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

## Refresh Token
```http
POST /auth/refresh
```

### Request Body
```json
{
  "refreshToken": "string"
}
```

### Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": { /* User object */ }
}
```

## Logout
```http
POST /auth/logout
```
Requires: `Authorization` header

### Response
```json
{
  "message": "Logout successful"
}
```

---

# User Management Endpoints

## Get User Profile
```http
GET /users/profile
```
Requires: `Authorization` header

### Response
```json
{
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+1234567890",
    "dateOfBirth": "1990-01-01",
    "balance": 150.75,
    "status": "active",
    "emailVerified": true,
    "createdAt": "2024-01-01T10:00:00Z",
    "lastLogin": "2024-01-15T14:30:00Z"
  }
}
```

## Update Profile
```http
PUT /users/profile
```
Requires: `Authorization` header

### Request Body
```json
{
  "firstName": "string (optional)",
  "lastName": "string (optional)",
  "phone": "string (optional)"
}
```

### Response
```json
{
  "message": "Profile updated successfully",
  "user": { /* Updated user object */ }
}
```

## Get Balance
```http
GET /users/balance
```
Requires: `Authorization` header

### Response
```json
{
  "balance": 150.75,
  "lastUpdated": "2024-01-15T14:30:00Z"
}
```

## Deposit Funds
```http
POST /users/deposit
```
Requires: `Authorization` header

### Request Body
```json
{
  "type": "deposit",
  "amount": 100.00
}
```

### Response
```json
{
  "message": "Deposit successful",
  "amount": 100.00,
  "newBalance": 250.75,
  "reference": "DEP_1642248600_1"
}
```

## Withdraw Funds  
```http
POST /users/withdraw
```
Requires: `Authorization` header

### Request Body
```json
{
  "type": "withdrawal",
  "amount": 50.00
}
```

### Response
```json
{
  "message": "Withdrawal request submitted",
  "amount": 50.00,
  "newBalance": 200.75,
  "reference": "WD_1642248600_1",
  "note": "Withdrawal will be processed within 1-3 business days"
}
```

## Get Transactions
```http
GET /users/transactions?page=1&limit=20&type=deposit&startDate=2024-01-01&endDate=2024-01-31
```
Requires: `Authorization` header

### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `type` (optional): Filter by type (`deposit`, `withdrawal`, `bet_place`, `bet_win`, `bet_refund`)
- `startDate` (optional): Start date (YYYY-MM-DD)
- `endDate` (optional): End date (YYYY-MM-DD)

### Response
```json
{
  "transactions": [
    {
      "id": 1,
      "transaction_type": "deposit",
      "amount": 100.00,
      "balance_after": 250.75,
      "description": "Simulated deposit",
      "reference_id": "DEP_1642248600_1",
      "status": "completed",
      "created_at": "2024-01-15T10:00:00Z",
      "processed_at": "2024-01-15T10:00:01Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

## Get Betting History
```http
GET /users/bets?page=1&limit=20&status=pending
```
Requires: `Authorization` header

### Query Parameters
- `page` (optional): Page number
- `limit` (optional): Items per page
- `status` (optional): Filter by status (`pending`, `won`, `lost`, `cancelled`, `refunded`)

### Response
```json
{
  "bets": [
    {
      "id": 1,
      "eventId": 123,
      "betAmount": 25.00,
      "potentialPayout": 62.50,
      "oddsAtBet": 2.50,
      "betType": "Match Result",
      "outcomeSelected": "Home Win",
      "status": "pending",
      "placedAt": "2024-01-15T14:30:00Z",
      "event_name": "Real Madrid vs Barcelona",
      "event_date": "2024-01-20T20:00:00Z",
      "home_team": "Real Madrid",
      "away_team": "Barcelona"
    }
  ],
  "pagination": { /* Pagination object */ }
}
```

---

# Sports & Events Endpoints

## Get Sports
```http
GET /sports
```

### Response
```json
{
  "sports": [
    {
      "id": 1,
      "name": "Football",
      "code": "FOOT",
      "description": "Association Football (Soccer)",
      "is_active": true,
      "event_count": 25
    }
  ]
}
```

## Get Sport Events
```http
GET /sports/{sportId}/events?page=1&limit=20&status=scheduled&upcoming=true
```

### Query Parameters
- `page` (optional): Page number
- `limit` (optional): Items per page
- `status` (optional): Filter by status (`scheduled`, `live`, `finished`)
- `upcoming` (optional): Show only upcoming events (`true`/`false`)

### Response
```json
{
  "events": [
    {
      "id": 123,
      "sport_id": 1,
      "event_name": "Real Madrid vs Barcelona",
      "event_date": "2024-01-20T20:00:00Z",
      "venue": "Santiago Bernabeu",
      "status": "scheduled",
      "sport_name": "Football",
      "home_team": "Real Madrid",
      "away_team": "Barcelona",
      "bet_count": 150,
      "odds_count": 12,
      "total_wagered": 25000.00
    }
  ],
  "pagination": { /* Pagination object */ }
}
```

## Get Event Details
```http
GET /sports/events/{eventId}
```

### Response
```json
{
  "event": {
    "id": 123,
    "sport_id": 1,
    "event_name": "Real Madrid vs Barcelona",
    "event_date": "2024-01-20T20:00:00Z",
    "venue": "Santiago Bernabeu",
    "status": "scheduled",
    "sport_name": "Football",
    "home_team": "Real Madrid",
    "away_team": "Barcelona",
    "bettingStats": {
      "totalBets": 150,
      "totalWagered": 25000.00,
      "averageBet": 166.67,
      "uniqueBettors": 89
    }
  },
  "odds": [
    {
      "id": 1,
      "name": "Match Result",
      "code": "1X2",
      "description": "Home Win, Draw, Away Win",
      "odds": [
        {
          "id": 101,
          "outcomeName": "Home Win",
          "oddsValue": 2.10,
          "isActive": true
        },
        {
          "id": 102,
          "outcomeName": "Draw", 
          "oddsValue": 3.20,
          "isActive": true
        },
        {
          "id": 103,
          "outcomeName": "Away Win",
          "oddsValue": 3.80,
          "isActive": true
        }
      ]
    }
  ]
}
```

## Get Live Events
```http
GET /sports/live/events
```

### Response
```json
{
  "liveEvents": [
    {
      "id": 124,
      "event_name": "Manchester United vs Arsenal",
      "status": "live",
      "home_score": 1,
      "away_score": 0,
      "sport_name": "Football",
      "home_team": "Manchester United",
      "away_team": "Arsenal",
      "bet_count": 89
    }
  ]
}
```

## Search Events
```http
GET /sports/search/events?q=barcelona&sport=FOOT&date=2024-01-20&page=1
```

### Query Parameters
- `q`: Search query (min 2 characters)
- `sport` (optional): Sport code filter
- `date` (optional): Date filter (YYYY-MM-DD)
- `page` (optional): Page number
- `limit` (optional): Items per page

### Response
```json
{
  "events": [ /* Array of events */ ],
  "pagination": { /* Pagination object */ }
}
```

---

# Betting Endpoints

## Place Bet
```http
POST /betting/place
```
Requires: `Authorization` header

### Request Body
```json
{
  "eventId": 123,
  "oddsId": 101,
  "betAmount": 25.00,
  "betType": "Match Result",
  "outcomeSelected": "Home Win"
}
```

### Response
```json
{
  "message": "Bet placed successfully",
  "bet": {
    "id": 456,
    "userId": 1,
    "eventId": 123,
    "oddsId": 101,
    "betAmount": 25.00,
    "potentialPayout": 52.50,
    "oddsAtBet": 2.10,
    "betType": "Match Result",
    "outcomeSelected": "Home Win",
    "status": "pending",
    "placedAt": "2024-01-15T14:30:00Z"
  },
  "event": {
    "id": 123,
    "name": "Real Madrid vs Barcelona",
    "date": "2024-01-20T20:00:00Z",
    "sport": "Football"
  },
  "odds": {
    "id": 101,
    "value": 2.10,
    "outcome": "Home Win",
    "betType": "Match Result"
  }
}
```

## Get Bet Details
```http
GET /betting/{betId}
```
Requires: `Authorization` header

### Response
```json
{
  "bet": { /* Complete bet object with event details */ }
}
```

## Cancel Bet
```http
PUT /betting/{betId}/cancel
```
Requires: `Authorization` header

### Response
```json
{
  "message": "Bet cancelled successfully",
  "bet": { /* Updated bet object */ }
}
```

## Get User Betting Stats
```http
GET /betting/user/stats
```
Requires: `Authorization` header

### Response
```json
{
  "stats": {
    "totalBets": 45,
    "betsWon": 18,
    "betsLost": 20,
    "betsPending": 7,
    "totalWinnings": 1250.75,
    "totalWagered": 1800.00,
    "averageBetAmount": 40.00,
    "winRate": 47.37,
    "profitLoss": -549.25
  }
}
```

## Get Popular Events
```http
GET /betting/popular/events?limit=10
```

### Response
```json
{
  "popularEvents": [ /* Array of most bet on events */ ]
}
```

---

# Transaction Endpoints

## Get Transaction Details
```http
GET /transactions/{transactionId}
```
Requires: `Authorization` header

### Response
```json
{
  "transaction": {
    "id": 1,
    "transaction_type": "bet_win",
    "amount": 52.50,
    "balance_after": 203.25,
    "description": "Winning payout for bet ID: 456",
    "status": "completed",
    "created_at": "2024-01-20T22:00:00Z",
    "bet_details": {
      "bet_id": 456,
      "event_name": "Real Madrid vs Barcelona",
      "outcome_selected": "Home Win",
      "bet_amount": 25.00,
      "odds_at_bet": 2.10
    }
  }
}
```

## Get Transaction Statistics
```http
GET /transactions/stats?period=30
```
Requires: `Authorization` header

### Query Parameters
- `period` (optional): Days to analyze (default: 30)

### Response
```json
{
  "stats": {
    "period": 30,
    "byType": [
      {
        "transaction_type": "deposit",
        "count": 5,
        "total_credit": 500.00,
        "total_debit": 0,
        "average_amount": 100.00
      }
    ],
    "totals": {
      "totalTransactions": 25,
      "totalCredit": 750.00,
      "totalDebit": 300.00,
      "netChange": 450.00
    },
    "balanceHistory": [
      {
        "date": "2024-01-15",
        "end_of_day_balance": 203.25
      }
    ]
  }
}
```

---

# WebSocket Events (Socket.IO)

## Client → Server Events

### Join Event Room
```javascript
socket.emit('join_event', eventId);
```

### Place Bet Notification
```javascript
socket.emit('bet_placed', {
  eventId: 123,
  betAmount: 25.00,
  outcomeSelected: "Home Win"
});
```

### Request Updates
```javascript
socket.emit('request_odds_update', eventId);
socket.emit('request_balance_update');
```

## Server → Client Events

### Odds Update
```javascript
socket.on('odds_update', (data) => {
  // data = { eventId, odds: [], timestamp }
});
```

### Bet Result
```javascript
socket.on('bet_result', (data) => {
  // data = { betId, status, payoutAmount, message, timestamp }
});
```

### Balance Change
```javascript
socket.on('balance_change', (data) => {
  // data = { newBalance, change, reason, timestamp }
});
```

### Live Event Update
```javascript
socket.on('live_event_update', (data) => {
  // data = { event: {}, timestamp }
});
```

---

# Rate Limits

- **Authentication**: 5 requests per minute per IP
- **General API**: 100 requests per 15 minutes per user
- **Betting**: 10 bets per minute per user
- **WebSocket**: 50 messages per minute per connection

---

# SDK Examples

## JavaScript/Node.js
```javascript
const axios = require('axios');

class SportsBetAPI {
  constructor(baseURL, token) {
    this.api = axios.create({
      baseURL,
      headers: { Authorization: `Bearer ${token}` }
    });
  }
  
  async placeBet(eventId, oddsId, amount, betType, outcome) {
    const response = await this.api.post('/betting/place', {
      eventId, oddsId, betAmount: amount, betType, outcomeSelected: outcome
    });
    return response.data;
  }
}
```

## Python
```python
import requests

class SportsBetAPI:
    def __init__(self, base_url, token):
        self.base_url = base_url
        self.headers = {'Authorization': f'Bearer {token}'}
    
    def place_bet(self, event_id, odds_id, amount, bet_type, outcome):
        data = {
            'eventId': event_id,
            'oddsId': odds_id,
            'betAmount': amount,
            'betType': bet_type,
            'outcomeSelected': outcome
        }
        response = requests.post(f'{self.base_url}/betting/place', 
                               json=data, headers=self.headers)
        return response.json()
```

Esta documentación proporciona una referencia completa para integrar con la API de SportsBet Pro.